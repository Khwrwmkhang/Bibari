import { Link } from "react-router-dom";
import { Instagram, Twitter, Facebook } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-50 border-t">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="text-2xl font-serif font-bold text-rose-600">
              Bibari
            </Link>
            <p className="mt-4 text-sm text-gray-500">
              Aesthetic and modern accessories for girls who love to shine.
            </p>
            <div className="mt-6 flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-rose-600">
                <Instagram size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-rose-600">
                <Twitter size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-rose-600">
                <Facebook size={20} />
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase">Shop</h3>
            <ul className="mt-4 space-y-4">
              <li>
                <Link to="/shop" className="text-sm text-gray-500 hover:text-rose-600">All Products</Link>
              </li>
              <li>
                <Link to="/shop?category=scrunchies" className="text-sm text-gray-500 hover:text-rose-600">Scrunchies</Link>
              </li>
              <li>
                <Link to="/shop?category=hair-clips" className="text-sm text-gray-500 hover:text-rose-600">Hair Clips</Link>
              </li>
              <li>
                <Link to="/shop?category=headbands" className="text-sm text-gray-500 hover:text-rose-600">Headbands</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase">Support</h3>
            <ul className="mt-4 space-y-4">
              <li>
                <Link to="/contact" className="text-sm text-gray-500 hover:text-rose-600">Contact Us</Link>
              </li>
              <li>
                <Link to="/shipping-policy" className="text-sm text-gray-500 hover:text-rose-600">Shipping & Delivery</Link>
              </li>
              <li>
                <Link to="/refund-policy" className="text-sm text-gray-500 hover:text-rose-600">Cancellation & Refund</Link>
              </li>
              <li>
                <Link to="/terms" className="text-sm text-gray-500 hover:text-rose-600">Terms & Conditions</Link>
              </li>
              <li>
                <Link to="/privacy" className="text-sm text-gray-500 hover:text-rose-600">Privacy Policy</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase">Newsletter</h3>
            <p className="mt-4 text-sm text-gray-500">
              Subscribe to get special offers, free giveaways, and once-in-a-lifetime deals.
            </p>
            <form className="mt-4 sm:flex sm:max-w-md">
              <label htmlFor="email-address" className="sr-only">Email address</label>
              <input type="email" name="email-address" id="email-address" required className="appearance-none min-w-0 w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-4 text-base text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-rose-500 focus:border-rose-500 focus:placeholder-gray-400" placeholder="Enter your email" />
              <div className="mt-3 rounded-md sm:mt-0 sm:ml-3 sm:flex-shrink-0">
                <button type="submit" className="w-full bg-rose-600 border border-transparent rounded-md shadow-sm py-2 px-4 flex items-center justify-center text-base font-medium text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500">
                  Subscribe
                </button>
              </div>
            </form>
          </div>
        </div>
        <div className="mt-12 border-t border-gray-200 pt-8">
          <p className="text-base text-gray-400 xl:text-center">
            &copy; {new Date().getFullYear()} Bibari. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
