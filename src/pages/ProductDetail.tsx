import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useCartStore, useProductStore, Product } from "../lib/store";
import { ArrowLeft, ShoppingBag } from "lucide-react";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products } = useProductStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setTimeout(() => {
      const found = products.find(p => p.id === id);
      setProduct(found || null);
      setLoading(false);
    }, 300);
  }, [id, products]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-gray-900">Product not found</h2>
        <button onClick={() => navigate("/shop")} className="mt-4 text-rose-600 hover:underline">
          Return to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center text-sm text-gray-500 hover:text-gray-900 mb-8"
        >
          <ArrowLeft size={16} className="mr-2" /> Back
        </button>

        <div className="lg:grid lg:grid-cols-2 lg:gap-x-8 lg:items-start">
          {/* Image gallery */}
          <div className="flex flex-col-reverse">
            <div className="w-full aspect-square bg-gray-200 rounded-lg overflow-hidden sm:aspect-[3/2]">
              <img
                src={product.image || "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&q=80&w=800"}
                alt={product.name}
                className="w-full h-full object-center object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          {/* Product info */}
          <div className="mt-10 px-4 sm:px-0 sm:mt-16 lg:mt-0">
            <h1 className="text-3xl font-serif font-extrabold tracking-tight text-gray-900">{product.name}</h1>
            
            <div className="mt-3">
              <h2 className="sr-only">Product information</h2>
              <p className="text-3xl text-gray-900">₹{product.price.toFixed(2)}</p>
            </div>

            <div className="mt-6">
              <h3 className="sr-only">Description</h3>
              <div className="text-base text-gray-700 space-y-6">
                <p>{product.description}</p>
              </div>
            </div>

            <div className="mt-6">
              <div className="flex items-center">
                <div className="text-sm text-gray-500">
                  <span className="font-medium text-gray-900">Category:</span> {product.category}
                </div>
              </div>
              <div className="mt-2 flex items-center">
                <div className="text-sm text-gray-500">
                  <span className="font-medium text-gray-900">Availability:</span>{" "}
                  {product.stock > 0 ? (
                    <span className="text-green-600">In Stock ({product.stock})</span>
                  ) : (
                    <span className="text-red-600">Out of Stock</span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-10 flex sm:flex-col1">
              <button
                onClick={() => addItem(product)}
                disabled={product.stock <= 0}
                className={`max-w-xs flex-1 bg-rose-600 border border-transparent rounded-md py-3 px-8 flex items-center justify-center text-base font-medium text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-50 focus:ring-rose-500 sm:w-full ${product.stock <= 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <ShoppingBag className="mr-2" size={20} />
                Add to bag
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
