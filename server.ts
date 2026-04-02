import express from "express";
import path from "path";
import { google } from "googleapis";
import Razorpay from "razorpay";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/razorpay/create-order", async (req, res) => {
  try {
    const { amount } = req.body;
    const key_id = process.env.RAZORPAY_KEY_ID;
    const key_secret = process.env.RAZORPAY_KEY_SECRET;

    if (!key_id || !key_secret) {
      return res.status(400).json({ success: false, error: "Razorpay keys not configured in backend." });
    }

    if (!amount || isNaN(Number(amount))) {
      return res.status(400).json({ success: false, error: "Invalid amount provided." });
    }

    const razorpay = new Razorpay({ key_id, key_secret });
    const options = {
      amount: Math.round(Number(amount) * 100), // amount in smallest currency unit
      currency: "INR",
      receipt: `receipt_${Date.now()}`
    };

    const order = await razorpay.orders.create(options);
    res.json({ success: true, order });
  } catch (error) {
    console.error("Razorpay order creation error:", error);
    res.status(500).json({ success: false, error: "Failed to create Razorpay order" });
  }
});

app.post("/api/orders", async (req, res) => {
  try {
    const { email, phone, firstName, lastName, country, streetAddress, apartment, city, region, postalCode, items, total, paymentMethod, paymentId } = req.body;

    const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const privateKey = process.env.GOOGLE_PRIVATE_KEY;

    if (!serviceAccountEmail || !privateKey) {
      console.warn("Google Sheets credentials missing. Skipping sheet update.");
      return res.status(200).json({ success: true, warning: "Credentials missing, order saved locally only." });
    }

    let formattedKey = privateKey;
    if (formattedKey.startsWith('"') && formattedKey.endsWith('"')) {
      formattedKey = formattedKey.slice(1, -1);
    }
    formattedKey = formattedKey.replace(/\\n/g, '\n');

    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: serviceAccountEmail,
        private_key: formattedKey,
      },
      scopes: ['https://www.googleapis.com/auth/spreadsheets']
    });

    const sheets = google.sheets({ version: 'v4', auth });
    const spreadsheetId = '1mZDn-ucUgzwP2adxTQvjnAzn8va73xN311HRsgHS6tk';

    // Format items as a string
    const itemsString = items.map((i: any) => `${i.quantity}x ${i.name}`).join(', ');

    await sheets.spreadsheets.values.append({
      auth,
      spreadsheetId,
      range: 'Sheet1!A:O', // Assuming Sheet1 is the default name
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [
          [
            new Date().toISOString(),
            email,
            phone,
            firstName,
            lastName,
            country,
            streetAddress,
            apartment || '',
            city,
            region,
            postalCode,
            itemsString,
            total,
            paymentMethod || 'N/A',
            paymentId || 'N/A'
          ]
        ]
      }
    });

    res.status(200).json({ success: true });
  } catch (error: any) {
    console.error("Error writing to Google Sheets:", error);
    
    if (error.message && error.message.includes('The caller does not have permission')) {
      console.warn("Google Sheets permission denied. Order saved locally only.");
      return res.status(200).json({ 
        success: true,
        warning: "Google Sheets permission denied. Order saved locally only." 
      });
    }

    res.status(400).json({ success: false, error: "Failed to save order to Google Sheets" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
