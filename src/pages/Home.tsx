import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useProductStore, useSettingsStore } from "../lib/store";

export default function Home() {
  const { products } = useProductStore();
  const { heroImage } = useSettingsStore();
  
  // Get the 3 most recently added products
  const recentProducts = [...products].reverse().slice(0, 3);

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="bg-rose-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20 lg:py-24">
          <div className="lg:grid lg:grid-cols-2 lg:gap-12 lg:items-center">
            <div className="sm:text-center lg:text-left">
              <h1 className="text-4xl tracking-tight font-serif font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
                <span className="block xl:inline">Aesthetic accessories</span>{" "}
                <span className="block text-rose-600 xl:inline">for every girl</span>
              </h1>
              <p className="mt-3 text-base text-gray-500 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                Discover our curated collection of delicate scrunchies, elegant hair accessories, and charming pieces designed to elevate your everyday look.
              </p>
              <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
                <div className="rounded-md shadow">
                  <Link
                    to="/shop"
                    className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-rose-600 hover:bg-rose-700 md:py-4 md:text-lg md:px-10"
                  >
                    Shop Now
                  </Link>
                </div>
                <div className="mt-3 sm:mt-0 sm:ml-3">
                  <Link
                    to="/shop?category=new"
                    className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-rose-700 bg-rose-100 hover:bg-rose-200 md:py-4 md:text-lg md:px-10"
                  >
                    New Arrivals
                  </Link>
                </div>
              </div>
            </div>
            <div className="mt-10 lg:mt-0">
              <img
                className="w-full h-auto object-cover object-center rounded-lg shadow-xl aspect-square sm:aspect-[4/3] lg:aspect-square"
                src={heroImage}
                alt="Girl wearing scrunchie"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Featured Categories / Recent Products */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="sm:flex sm:items-baseline sm:justify-between">
          <h2 className="text-2xl font-serif font-extrabold tracking-tight text-gray-900">New Arrivals</h2>
          <Link to="/shop" className="hidden sm:block text-sm font-semibold text-rose-600 hover:text-rose-500">
            Browse all products <span aria-hidden="true"> &rarr;</span>
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-y-6 sm:grid-cols-2 sm:grid-rows-2 sm:gap-x-6 lg:gap-8">
          {recentProducts.map((product, index) => (
            <div 
              key={product.id} 
              className={`group rounded-lg overflow-hidden relative ${
                index === 0 
                  ? "aspect-square sm:row-span-2" 
                  : "aspect-[2/1] sm:aspect-auto sm:h-full"
              }`}
            >
              <img
                src={product.image || "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&q=80&w=800"}
                alt={product.name}
                className="absolute inset-0 w-full h-full object-center object-cover group-hover:opacity-75"
                referrerPolicy="no-referrer"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent to-black opacity-50" />
              <div className="absolute inset-0 p-6 flex items-end">
                <div>
                  <h3 className="font-semibold text-white">
                    <Link to={`/product/${product.id}`}>
                      <span className="absolute inset-0" />
                      {product.name}
                    </Link>
                  </h3>
                  <p aria-hidden="true" className="mt-1 text-sm text-white">
                    ₹{product.price.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
