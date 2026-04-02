import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import { Product, useProductStore } from "../lib/store";
import { Filter, Search } from "lucide-react";

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get("category");
  const { products: allProducts } = useProductStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    setLoading(true);
    // Simulate network delay
    setTimeout(() => {
      let fetchedProducts = [...allProducts];

      // Apply category filter
      if (categoryParam && categoryParam !== "all") {
        fetchedProducts = fetchedProducts.filter(p => p.category.toLowerCase() === categoryParam.toLowerCase());
      }

      // Apply search filter
      if (searchTerm) {
        fetchedProducts = fetchedProducts.filter(p => 
          p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
          p.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      // Apply sorting
      if (sortBy === "price-asc") {
        fetchedProducts.sort((a, b) => a.price - b.price);
      } else if (sortBy === "price-desc") {
        fetchedProducts.sort((a, b) => b.price - a.price);
      }

      setProducts(fetchedProducts);
      setLoading(false);
    }, 300);
  }, [categoryParam, searchTerm, sortBy, allProducts]);

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <h1 className="text-3xl font-serif font-bold text-gray-900">
            {categoryParam ? categoryParam.charAt(0).toUpperCase() + categoryParam.slice(1) : "All Products"}
          </h1>
          
          <div className="mt-4 md:mt-0 flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-rose-500 focus:border-rose-500 w-full sm:w-64"
              />
              <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
            </div>
            
            <div className="flex items-center space-x-2">
              <Filter className="text-gray-400" size={20} />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-300 rounded-md py-2 pl-3 pr-10 focus:ring-rose-500 focus:border-rose-500"
              >
                <option value="newest">Newest Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar Filters */}
          <div className="w-full md:w-64 flex-shrink-0">
            <h3 className="font-medium text-gray-900 mb-4">Categories</h3>
            <ul className="space-y-3">
              <li>
                <button 
                  onClick={() => setSearchParams({})}
                  className={`text-sm ${!categoryParam ? 'text-rose-600 font-medium' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  All Accessories
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setSearchParams({ category: 'scrunchies' })}
                  className={`text-sm ${categoryParam === 'scrunchies' ? 'text-rose-600 font-medium' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  Scrunchies
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setSearchParams({ category: 'hair-clips' })}
                  className={`text-sm ${categoryParam === 'hair-clips' ? 'text-rose-600 font-medium' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  Hair Clips
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setSearchParams({ category: 'headbands' })}
                  className={`text-sm ${categoryParam === 'headbands' ? 'text-rose-600 font-medium' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  Headbands
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setSearchParams({ category: 'bows' })}
                  className={`text-sm ${categoryParam === 'bows' ? 'text-rose-600 font-medium' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  Bows
                </button>
              </li>
            </ul>
          </div>

          {/* Product Grid */}
          <div className="flex-1">
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-10 gap-x-6 xl:gap-x-8">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No products found matching your criteria.</p>
                <button 
                  onClick={() => { setSearchTerm(""); setSearchParams({}); }}
                  className="mt-4 text-rose-600 hover:text-rose-500 font-medium"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
