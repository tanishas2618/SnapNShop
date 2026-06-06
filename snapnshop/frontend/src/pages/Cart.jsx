import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, Minus, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const PLACEHOLDER = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iIzIyMiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmaWxsPSIjNDQ0IiBmb250LXNpemU9IjQ4IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIj7wn5SLPC90ZXh0Pjwvc3ZnPg==';

export default function Cart() {
  const { cart, cartTotal, updateQuantity, removeFromCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] pt-24 flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag size={64} className="mx-auto text-gray-700 mb-4" />
          <h2 className="text-xl font-medium text-gray-400 mb-2">Please sign in to view cart</h2>
          <Link to="/login" className="btn-primary inline-flex mt-3">Sign In</Link>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] pt-24 flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <ShoppingBag size={72} className="mx-auto text-gray-700 mb-4" />
          <h2 className="text-2xl font-display font-bold text-gray-400 mb-2">Your cart is empty</h2>
          <p className="text-gray-600 mb-6">Discover amazing products from small businesses</p>
          <Link to="/" className="btn-primary inline-flex items-center gap-2">
            Start Shopping <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  const tax = cartTotal * 0.05;
  const grandTotal = cartTotal + tax;

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-20 pb-12">
      <div className="max-w-5xl mx-auto px-4">
        <h1 className="font-display text-3xl font-bold text-white mb-8">Your Cart</h1>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Cart items */}
          <div className="lg:col-span-2 space-y-3">
            {cart.map(item => (
              <div key={item.product?._id || item.product} className="card p-4 flex items-center gap-4 animate-fade-in">
                <img
                  src={item.image || PLACEHOLDER}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover bg-[#222] shrink-0"
                  onError={e => { e.target.src = PLACEHOLDER; }}
                />
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-medium text-sm line-clamp-2">{item.name}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{item.sellerName}</p>
                  <p className="text-orange-400 font-bold mt-1">₹{item.price.toLocaleString()}</p>
                </div>

                {/* Quantity */}
                <div className="flex items-center gap-2 bg-[#222] border border-[#333] rounded-xl px-2 py-1.5">
                  <button onClick={() => updateQuantity(item.product?._id || item.product, item.quantity - 1)}
                    className="text-gray-400 hover:text-white w-6 h-6 flex items-center justify-center">
                    <Minus size={14} />
                  </button>
                  <span className="text-white text-sm w-6 text-center">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.product?._id || item.product, item.quantity + 1)}
                    className="text-gray-400 hover:text-white w-6 h-6 flex items-center justify-center">
                    <Plus size={14} />
                  </button>
                </div>

                {/* Subtotal */}
                <div className="text-right shrink-0">
                  <p className="text-white font-bold">₹{(item.price * item.quantity).toLocaleString()}</p>
                  <button onClick={() => removeFromCart(item.product?._id || item.product)}
                    className="text-red-500 hover:text-red-400 mt-1">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order summary */}
          <div className="card p-5 h-fit sticky top-20">
            <h2 className="font-display font-bold text-white text-xl mb-5">Order Summary</h2>

            <div className="space-y-3 text-sm border-b border-[#2a2a2a] pb-4 mb-4">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span>₹{cartTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Tax (5%)</span>
                <span>₹{tax.toFixed(0)}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Delivery</span>
                <span className="text-green-400">Free</span>
              </div>
            </div>

            <div className="flex justify-between font-bold text-white text-lg mb-5">
              <span>Total</span>
              <span className="text-orange-400">₹{grandTotal.toFixed(0)}</span>
            </div>

            {/* Escrow notice */}
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 mb-4">
              <p className="text-blue-400 text-xs font-medium">🔐 Secured by Escrow</p>
              <p className="text-blue-300/60 text-xs mt-0.5">Payment released only after you confirm delivery</p>
            </div>

            <button onClick={() => navigate('/checkout')} className="btn-primary w-full flex items-center justify-center gap-2">
              Proceed to Checkout <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
