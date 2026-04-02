import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { collection, onSnapshot, doc } from "firebase/firestore";
import { db } from "./firebase";
import { useProductStore, Product, useSettingsStore } from "./lib/store";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";
import Contact from "./pages/Contact";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import RefundPolicy from "./pages/RefundPolicy";
import ShippingPolicy from "./pages/ShippingPolicy";

export default function App() {
  const { setProducts } = useProductStore();
  const { setHeroImage } = useSettingsStore();

  useEffect(() => {
    const unsubscribeProducts = onSnapshot(collection(db, "products"), async (snapshot) => {
      const productsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Product[];
      
      if (snapshot.empty) {
        // Seed initial products if database is empty
        const { useProductStore } = await import("./lib/store");
        const initialProducts = useProductStore.getState().products;
        if (initialProducts.length > 0 && initialProducts[0].id === "1") {
          const { addDoc } = await import("firebase/firestore");
          for (const product of initialProducts) {
            try {
              const { id, ...productData } = product;
              await addDoc(collection(db, "products"), productData);
            } catch (e) {
              console.error("Error seeding products", e);
            }
          }
        }
      } else {
        setProducts(productsData);
      }
    }, (error) => {
      console.error("Error fetching products:", error);
    });

    const unsubscribeSettings = onSnapshot(doc(db, "settings", "store"), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.heroImage) {
          setHeroImage(data.heroImage);
        }
      }
    }, (error) => {
      console.error("Error fetching settings:", error);
    });

    return () => {
      unsubscribeProducts();
      unsubscribeSettings();
    };
  }, [setProducts, setHeroImage]);

  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/login" element={<Auth />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/refund-policy" element={<RefundPolicy />} />
            <Route path="/shipping-policy" element={<ShippingPolicy />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}
