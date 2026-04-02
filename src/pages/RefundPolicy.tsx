import React from 'react';

export default function RefundPolicy() {
  return (
    <div className="bg-white min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-8">Cancellation & Refund Policy</h1>
        
        <div className="prose prose-rose max-w-none text-gray-600 space-y-6">
          <p>Last updated: April 1, 2026</p>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">1. Cancellation Policy</h2>
          <p>
            You can cancel your order within 24 hours of placing it, provided it has not already been dispatched. To cancel an order, please contact our customer support team at support@bibari.com with your order number.
          </p>
          <p>
            If the order has already been shipped, it cannot be cancelled. You will need to receive the package and initiate a return process.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">2. Return Policy</h2>
          <p>
            We accept returns within 7 days of delivery. To be eligible for a return, your item must be unused, in the same condition that you received it, and in its original packaging.
          </p>
          <p>
            Certain items cannot be returned for hygiene reasons, including earrings and hair accessories that have been worn.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">3. Refund Process</h2>
          <p>
            Once your return is received and inspected, we will send you an email to notify you that we have received your returned item. We will also notify you of the approval or rejection of your refund.
          </p>
          <p>
            If approved, your refund will be processed, and a credit will automatically be applied to your original method of payment within 5-7 business days.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">4. Damaged or Defective Items</h2>
          <p>
            If you receive a damaged or defective item, please contact us immediately at support@bibari.com with photos of the product and packaging. We will arrange for a replacement or a full refund, including shipping costs.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">5. Non-Refundable Items</h2>
          <p>
            Gift cards and sale items are non-refundable. Only regular priced items may be refunded.
          </p>
        </div>
      </div>
    </div>
  );
}
