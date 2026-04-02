import React from "react";
import { Link } from "react-router-dom";
import { Product } from "../lib/store";

const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  return (
    <Link to={`/product/${product.id}`} className="group relative block overflow-hidden rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow">
      <div className="aspect-square w-full overflow-hidden bg-gray-200 lg:aspect-auto group-hover:opacity-75 lg:h-80">
        <img
          src={product.image || "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&q=80&w=400"}
          alt={product.name}
          className="h-full w-full object-cover object-center lg:h-full lg:w-full"
          referrerPolicy="no-referrer"
        />
      </div>
      <div className="p-4 flex justify-between">
        <div>
          <h3 className="text-sm text-gray-700 font-medium">
            {product.name}
          </h3>
          <p className="mt-1 text-sm text-gray-500">{product.category}</p>
        </div>
        <p className="text-sm font-medium text-gray-900">₹{product.price.toFixed(2)}</p>
      </div>
    </Link>
  );
};

export default ProductCard;
