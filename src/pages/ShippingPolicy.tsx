import React from 'react';

export default function ShippingPolicy() {
  return (
    <div className="bg-white min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-8">Shipping & Delivery Policy</h1>
        
        <div className="prose prose-rose max-w-none text-gray-600 space-y-6">
          <p>Last updated: April 1, 2026</p>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">1. Processing Time</h2>
          <p>
            All orders are processed within 1-2 business days. Orders are not shipped or delivered on weekends or holidays. If we are experiencing a high volume of orders, shipments may be delayed by a few days. Please allow additional days in transit for delivery.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">2. Shipping Rates & Delivery Estimates</h2>
          <p>
            Shipping charges for your order will be calculated and displayed at checkout.
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Standard Delivery: 3-5 business days (₹100)</li>
            <li>Free shipping on orders over ₹999</li>
          </ul>
          <p>
            Delivery delays can occasionally occur due to unforeseen circumstances or courier issues.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">3. Shipment Confirmation & Order Tracking</h2>
          <p>
            You will receive a Shipment Confirmation email once your order has shipped containing your tracking number(s). The tracking number will be active within 24 hours.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">4. Customs, Duties and Taxes</h2>
          <p>
            Bibari is not responsible for any customs and taxes applied to your order. All fees imposed during or after shipping are the responsibility of the customer (tariffs, taxes, etc.). Currently, we only ship within India.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">5. Damages</h2>
          <p>
            Bibari is not liable for any products damaged or lost during shipping. If you received your order damaged, please contact the shipment carrier to file a claim. Please save all packaging materials and damaged goods before filing a claim.
          </p>
        </div>
      </div>
    </div>
  );
}
