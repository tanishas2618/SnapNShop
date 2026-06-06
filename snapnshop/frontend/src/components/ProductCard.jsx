import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Eye } from 'lucide-react';
import { useCart } from '../context/CartContext';

const PLACEHOLDER = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iIzIyMiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmaWxsPSIjNDQ0IiBmb250LXNpemU9IjQ4IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIj7wn5SLPC90ZXh0Pjwvc3ZnPg==';

const CATEGORY_COLORS = {
  clothing: 'bg-purple-500/20 text-purple-400',
  electronics: 'bg-blue-500/20 text-blue-400',
  accessories: 'bg-yellow-500/20 text-yellow-400',
  footwear: 'bg-green-500/20 text-green-400',
  home: 'bg-cyan-500/20 text-cyan-400',
  beauty: 'bg-pink-500/20 text-pink-400',
  other: 'bg-gray-500/20 text-gray-400',
};

export default function ProductCard({ product }) {
  const { addToCart, cartLoading } = useCart();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await addToCart(product._id);
  };

  const img = product.images?.[0] || PLACEHOLDER;

  return (
    <div className="card group hover:border-orange-500/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-500/10">
      {/* Image */}
      <div className="relative overflow-hidden aspect-square bg-[#222]">
        <img
          src={img}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={e => { e.target.src = PLACEHOLDER; }}
        />
        {/* Overlay actions */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
          <Link to={`/product/${product._id}`}
            className="bg-white/20 backdrop-blur-sm text-white p-3 rounded-xl hover:bg-orange-500 transition-colors">
            <Eye size={18} />
          </Link>
          <button onClick={handleAddToCart}
            className="bg-orange-500 text-white p-3 rounded-xl hover:bg-orange-600 transition-colors">
            <ShoppingCart size={18} />
          </button>
        </div>

        {/* Category badge */}
        <div className="absolute top-3 left-3">
          <span className={`badge text-xs capitalize ${CATEGORY_COLORS[product.category] || CATEGORY_COLORS.other}`}>
            {product.category}
          </span>
        </div>

        {/* Stock warning */}
        {product.stock <= 5 && product.stock > 0 && (
          <div className="absolute top-3 right-3">
            <span className="badge bg-red-500/20 text-red-400 text-xs">Only {product.stock} left</span>
          </div>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
            <span className="text-gray-400 font-medium">Out of Stock</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <Link to={`/product/${product._id}`}>
          <h3 className="font-medium text-white text-sm line-clamp-2 mb-1 hover:text-orange-400 transition-colors">
            {product.name}
          </h3>
        </Link>
        <p className="text-xs text-gray-500 mb-3">by {product.sellerName || product.seller?.shopName}</p>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-orange-400 font-bold text-lg">₹{product.price.toLocaleString()}</span>
          </div>
          {product.ratings?.count > 0 && (
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Star size={12} className="text-yellow-400 fill-yellow-400" />
              <span>{product.ratings.average.toFixed(1)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
