import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCartStore, useUserStore, useOrderStore } from "../lib/store";

export default function Checkout() {
  const { items, total, clearCart } = useCartStore();
  const { user } = useUserStore();
  const { addOrder } = useOrderStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("razorpay");

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const saveOrder = async (orderData: any) => {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderData)
    });

    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.error("Non-JSON response:", text);
      throw new Error(`Server returned an invalid response (${response.status}). Please check the server logs.`);
    }

    if (!response.ok || !data.success) {
      throw new Error(data?.details || data?.error || "Failed to process order");
    }
    
    addOrder({
      userId: user?.uid || "guest",
      items: [...items],
      total: total() + 100,
      status: "Completed",
      createdAt: new Date().toISOString()
    });
    
    clearCart();
    navigate("/profile");
  };

  const handleCheckout = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const orderData: any = {
      email: formData.get("email"),
      phone: formData.get("phone"),
      firstName: formData.get("first-name"),
      lastName: formData.get("last-name"),
      country: formData.get("country"),
      streetAddress: formData.get("street-address"),
      apartment: formData.get("apartment"),
      city: formData.get("city"),
      region: formData.get("region"),
      postalCode: formData.get("postal-code"),
      items: items,
      total: total() + 100
    };

    try {
      if (paymentMethod === "razorpay") {
        const res = await loadRazorpayScript();
        if (!res) {
          throw new Error("Razorpay SDK failed to load. Are you online?");
        }

        const orderRes = await fetch("/api/razorpay/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: orderData.total })
        });
        
        const orderResData = await orderRes.json();
        if (!orderResData.success) {
          throw new Error(orderResData.error || "Failed to initialize payment");
        }

        if (!import.meta.env.VITE_RAZORPAY_KEY_ID) {
          throw new Error("Razorpay Key ID is missing in frontend environment variables.");
        }

        const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: orderResData.order.amount,
          currency: orderResData.order.currency,
          name: "Your Store Name",
          description: "Order Payment",
          order_id: orderResData.order.id,
          handler: async function (response: any) {
            try {
              orderData.paymentId = response.razorpay_payment_id;
              orderData.paymentMethod = "Razorpay";
              await saveOrder(orderData);
            } catch (err: any) {
              console.error("Checkout error:", err);
              setError(err.message || "An error occurred during checkout");
              setLoading(false);
            }
          },
          prefill: {
            name: `${orderData.firstName} ${orderData.lastName}`,
            email: orderData.email,
            contact: orderData.phone
          },
          theme: {
            color: "#e11d48"
          },
          modal: {
            ondismiss: function() {
              setLoading(false);
            }
          }
        };

        const rzp1 = new (window as any).Razorpay(options);
        rzp1.on("payment.failed", function (response: any) {
          setError(response.error.description);
          setLoading(false);
        });
        rzp1.open();
      } else {
        orderData.paymentMethod = "Cash on Delivery";
        await saveOrder(orderData);
      }
    } catch (err: any) {
      console.error("Checkout error:", err);
      setError(err.message || "An error occurred during checkout");
      setLoading(false);
    }
  };

  useEffect(() => {
    if (items.length === 0) {
      navigate("/cart");
    } else if (!user) {
      navigate("/login?redirect=checkout");
    }
  }, [items.length, navigate, user]);

  if (items.length === 0 || !user) {
    return null;
  }

  return (
    <div className="bg-gray-50 min-h-screen pt-12 pb-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-serif font-extrabold tracking-tight text-gray-900">Checkout</h1>
          
          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
              {error}
            </div>
          )}

          <form onSubmit={handleCheckout} className="mt-12">
            <div className="bg-white shadow sm:rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900">Contact information</h3>
                <div className="mt-5 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                  <div className="sm:col-span-3">
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                      Email address
                    </label>
                    <div className="mt-1">
                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        defaultValue={user?.email || ""}
                        required
                        className="shadow-sm focus:ring-rose-500 focus:border-rose-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 border"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                      Phone number
                    </label>
                    <div className="mt-1">
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        defaultValue={user?.phone || ""}
                        required
                        className="shadow-sm focus:ring-rose-500 focus:border-rose-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 border"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 bg-white shadow sm:rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900">Shipping information</h3>
                <div className="mt-5 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                  <div className="sm:col-span-3">
                    <label htmlFor="first-name" className="block text-sm font-medium text-gray-700">
                      First name
                    </label>
                    <div className="mt-1">
                      <input
                        type="text"
                        id="first-name"
                        name="first-name"
                        autoComplete="given-name"
                        defaultValue={user?.firstName || ""}
                        required
                        className="shadow-sm focus:ring-rose-500 focus:border-rose-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 border"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="last-name" className="block text-sm font-medium text-gray-700">
                      Last name
                    </label>
                    <div className="mt-1">
                      <input
                        type="text"
                        id="last-name"
                        name="last-name"
                        autoComplete="family-name"
                        defaultValue={user?.lastName || ""}
                        required
                        className="shadow-sm focus:ring-rose-500 focus:border-rose-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 border"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-6">
                    <label htmlFor="country" className="block text-sm font-medium text-gray-700">
                      Country
                    </label>
                    <div className="mt-1">
                      <select
                        id="country"
                        name="country"
                        autoComplete="country-name"
                        required
                        className="shadow-sm focus:ring-rose-500 focus:border-rose-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 border bg-white"
                      >
                        <option value="India">India</option>
                        <option value="United States">United States</option>
                        <option value="Canada">Canada</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="Australia">Australia</option>
                      </select>
                    </div>
                  </div>

                  <div className="sm:col-span-6">
                    <label htmlFor="street-address" className="block text-sm font-medium text-gray-700">
                      Street address
                    </label>
                    <div className="mt-1">
                      <input
                        type="text"
                        name="street-address"
                        id="street-address"
                        autoComplete="street-address"
                        defaultValue={user?.address || ""}
                        required
                        className="shadow-sm focus:ring-rose-500 focus:border-rose-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 border"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-6">
                    <label htmlFor="apartment" className="block text-sm font-medium text-gray-700">
                      Apartment, suite, etc. <span className="text-gray-400">(optional)</span>
                    </label>
                    <div className="mt-1">
                      <input
                        type="text"
                        name="apartment"
                        id="apartment"
                        className="shadow-sm focus:ring-rose-500 focus:border-rose-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 border"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                      City
                    </label>
                    <div className="mt-1">
                      <input
                        type="text"
                        name="city"
                        id="city"
                        autoComplete="address-level2"
                        required
                        className="shadow-sm focus:ring-rose-500 focus:border-rose-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 border"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="region" className="block text-sm font-medium text-gray-700">
                      State / Province
                    </label>
                    <div className="mt-1">
                      <input
                        type="text"
                        name="region"
                        id="region"
                        autoComplete="address-level1"
                        required
                        className="shadow-sm focus:ring-rose-500 focus:border-rose-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 border"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="postal-code" className="block text-sm font-medium text-gray-700">
                      ZIP / Postal code
                    </label>
                    <div className="mt-1">
                      <input
                        type="text"
                        name="postal-code"
                        id="postal-code"
                        autoComplete="postal-code"
                        required
                        className="shadow-sm focus:ring-rose-500 focus:border-rose-500 block w-full sm:text-sm border-gray-300 rounded-md py-2 px-3 border"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 bg-white shadow sm:rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900">Order Summary</h3>
                <div className="mt-5">
                  <ul role="list" className="divide-y divide-gray-200">
                    {items.map((item) => (
                      <li key={item.id} className="py-4 flex items-center justify-between">
                        <div className="flex items-center">
                          <img src={item.image || "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&q=80&w=100"} alt={item.name} className="w-16 h-16 rounded-md object-cover" referrerPolicy="no-referrer" />
                          <div className="ml-4">
                            <p className="text-sm font-medium text-gray-900">{item.name}</p>
                            <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                          </div>
                        </div>
                        <p className="text-sm font-medium text-gray-900">₹{(item.price * item.quantity).toFixed(2)}</p>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 border-t border-gray-200 pt-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <dt className="text-sm text-gray-600">Subtotal</dt>
                      <dd className="text-sm font-medium text-gray-900">₹{total().toFixed(2)}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-sm text-gray-600">Delivery Charges</dt>
                      <dd className="text-sm font-medium text-gray-900">₹100.00</dd>
                    </div>
                    <div className="border-t border-gray-200 pt-4 flex items-center justify-between">
                      <dt className="text-base font-medium text-gray-900">Order Total</dt>
                      <dd className="text-base font-medium text-gray-900">₹{(total() + 100).toFixed(2)}</dd>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 bg-white shadow sm:rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900">Payment Method</h3>
                <div className="mt-5 space-y-4">
                  <div className="flex items-center">
                    <input
                      id="payment-razorpay"
                      name="payment-method"
                      type="radio"
                      checked={paymentMethod === "razorpay"}
                      onChange={() => setPaymentMethod("razorpay")}
                      className="focus:ring-rose-500 h-4 w-4 text-rose-600 border-gray-300"
                    />
                    <label htmlFor="payment-razorpay" className="ml-3 block text-sm font-medium text-gray-700">
                      Razorpay (Cards, UPI, NetBanking)
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      id="payment-cod"
                      name="payment-method"
                      type="radio"
                      checked={paymentMethod === "cod"}
                      onChange={() => setPaymentMethod("cod")}
                      className="focus:ring-rose-500 h-4 w-4 text-rose-600 border-gray-300"
                    />
                    <label htmlFor="payment-cod" className="ml-3 block text-sm font-medium text-gray-700">
                      Cash on Delivery (COD)
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className={`bg-rose-600 border border-transparent rounded-md shadow-sm py-3 px-6 text-base font-medium text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 ${loading ? 'opacity-75 cursor-not-allowed' : ''}`}
              >
                {loading ? "Processing..." : "Complete Order"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
