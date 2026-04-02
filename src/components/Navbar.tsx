import { Link } from "react-router-dom";
import { ShoppingBag, User, Menu, Search, X } from "lucide-react";
import { useCartStore, useUserStore } from "../lib/store";
import { useState } from "react";

export default function Navbar() {
  const { items } = useCartStore();
  const { user, isAdmin } = useUserStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="bg-white border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="sm:hidden p-2 text-gray-600 hover:text-gray-900"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <Link to="/" className="text-2xl font-serif font-bold text-rose-600 ml-2 sm:ml-0">
              Bibari
            </Link>
          </div>

          <div className="hidden sm:flex space-x-8">
            <Link to="/" className="text-gray-700 hover:text-rose-600 px-3 py-2 text-sm font-medium">
              Home
            </Link>
            <Link to="/shop" className="text-gray-700 hover:text-rose-600 px-3 py-2 text-sm font-medium">
              Shop
            </Link>
            <Link to="/shop?category=scrunchies" className="text-gray-700 hover:text-rose-600 px-3 py-2 text-sm font-medium">
              Scrunchies
            </Link>
            <Link to="/shop?category=hair-clips" className="text-gray-700 hover:text-rose-600 px-3 py-2 text-sm font-medium">
              Hair Clips
            </Link>
            {isAdmin && (
              <Link to="/admin" className="text-rose-600 hover:text-rose-700 px-3 py-2 text-sm font-bold">
                Admin
              </Link>
            )}
          </div>

          <div className="flex items-center space-x-4">
            <Link to="/shop" className="text-gray-600 hover:text-rose-600 p-2">
              <Search size={20} />
            </Link>
            <Link to={user ? "/profile" : "/login"} className="text-gray-600 hover:text-rose-600 p-2">
              <User size={20} />
            </Link>
            <Link to="/cart" className="text-gray-600 hover:text-rose-600 p-2 relative">
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-rose-600 rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="sm:hidden bg-white border-t">
          <div className="px-2 pt-2 pb-3 space-y-1">
            <Link
              to="/"
              className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-rose-600 hover:bg-gray-50"
              onClick={() => setIsMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/shop"
              className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-rose-600 hover:bg-gray-50"
              onClick={() => setIsMenuOpen(false)}
            >
              Shop All
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className="block px-3 py-2 rounded-md text-base font-medium text-rose-600 hover:bg-rose-50"
                onClick={() => setIsMenuOpen(false)}
              >
                Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
