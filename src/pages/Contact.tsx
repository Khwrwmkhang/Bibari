import React from 'react';

export default function Contact() {
  return (
    <div className="bg-white min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-8">Contact Us</h1>
        
        <div className="prose prose-rose max-w-none text-gray-600">
          <p className="text-lg mb-8">
            We'd love to hear from you! Whether you have a question about an order, our products, or anything else, our team is ready to answer all your questions.
          </p>

          <div className="bg-gray-50 rounded-lg p-8 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Get in Touch</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-gray-900">Email</h3>
                <p>support@bibari.com</p>
              </div>
              
              <div>
                <h3 className="font-medium text-gray-900">Phone</h3>
                <p>+91 9101828362</p>
                <p className="text-sm text-gray-500">Monday to Friday, 9am - 6pm IST</p>
              </div>
              
              <div>
                <h3 className="font-medium text-gray-900">Physical Address</h3>
                <p>Bibari Accessories</p>
                <p>VIP, Jogipara</p>
                <p>Guwahati, Assam 781015</p>
                <p>India</p>
              </div>
            </div>
          </div>

          <h2 className="text-xl font-bold text-gray-900 mb-4">Send us a Message</h2>
          <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
              <input type="text" id="name" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-rose-500 focus:ring-rose-500 sm:text-sm px-4 py-2 border" />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
              <input type="email" id="email" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-rose-500 focus:ring-rose-500 sm:text-sm px-4 py-2 border" />
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700">Message</label>
              <textarea id="message" rows={4} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-rose-500 focus:ring-rose-500 sm:text-sm px-4 py-2 border"></textarea>
            </div>
            <button type="submit" className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-rose-600 hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500">
              Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
