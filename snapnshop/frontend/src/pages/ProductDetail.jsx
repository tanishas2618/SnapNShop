import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShoppingCart, Star, Store, ArrowLeft, Camera, X, ZoomIn } from 'lucide-react';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import Spinner from '../components/Spinner';
import toast from 'react-hot-toast';

const PLACEHOLDER = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iIzIyMiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmaWxsPSIjNDQ0IiBmb250LXNpemU9IjQ4IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIj7wn5SLPC90ZXh0Pjwvc3ZnPg==';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);

  // Virtual try-on state
  const [tryOnOpen, setTryOnOpen] = useState(false);
  const [userPhoto, setUserPhoto] = useState(null);
  const [overlayPos, setOverlayPos] = useState({ x: 50, y: 30, scale: 0.5, opacity: 0.85 });
  const fileRef = useRef();
  const canvasRef = useRef();
  const dragging = useRef(false);
  const dragStart = useRef({});

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.product);
      } catch {
        toast.error('Product not found');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  // Virtual try-on drag logic
  const handleMouseDown = (e) => {
    dragging.current = true;
    dragStart.current = { x: e.clientX - overlayPos.x * 4, y: e.clientY - overlayPos.y * 4 };
  };
  const handleMouseMove = (e) => {
    if (!dragging.current) return;
    setOverlayPos(p => ({
      ...p,
      x: (e.clientX - dragStart.current.x) / 4,
      y: (e.clientY - dragStart.current.y) / 4
    }));
  };
  const handleMouseUp = () => { dragging.current = false; };

  const handleUserPhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setUserPhoto(ev.target.result);
    reader.readAsDataURL(file);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center pt-16"><Spinner size="lg" /></div>;
  if (!product) return null;

  const imgs = product.images?.length ? product.images : [PLACEHOLDER];
  const tryOnImg = product.tryOnImage || imgs[0];

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-20 pb-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Back */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-white mb-6 transition-colors">
          <ArrowLeft size={18} /> Back
        </button>

        <div className="grid md:grid-cols-2 gap-10">
          {/* Images */}
          <div>
            <div className="aspect-square rounded-2xl overflow-hidden bg-[#1a1a1a] border border-[#2a2a2a] mb-3">
              <img src={imgs[activeImg]} alt={product.name}
                className="w-full h-full object-cover"
                onError={e => { e.target.src = PLACEHOLDER; }} />
            </div>
            {imgs.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {imgs.map((img, i) => (
                  <button key={i} onClick={() => setActiveImg(i)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${i === activeImg ? 'border-orange-500' : 'border-[#2a2a2a]'}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="space-y-5">
            <div>
              <span className="badge bg-orange-500/20 text-orange-400 text-xs capitalize mb-2 inline-block">{product.category}</span>
              <h1 className="font-display text-3xl font-bold text-white">{product.name}</h1>
              <div className="flex items-center gap-3 mt-2">
                <Store size={14} className="text-gray-500" />
                <span className="text-gray-500 text-sm">{product.sellerName || product.seller?.shopName}</span>
                {product.ratings?.count > 0 && (
                  <div className="flex items-center gap-1">
                    <Star size={14} className="text-yellow-400 fill-yellow-400" />
                    <span className="text-sm text-gray-400">{product.ratings.average.toFixed(1)} ({product.ratings.count})</span>
                  </div>
                )}
              </div>
            </div>

            <div className="text-4xl font-bold text-orange-400">₹{product.price.toLocaleString()}</div>

            <p className="text-gray-400 leading-relaxed text-sm">{product.description}</p>

            <div className="flex items-center gap-2">
              <span className={`badge text-xs ${product.stock > 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </span>
              {product.tags?.map(t => (
                <span key={t} className="badge bg-[#2a2a2a] text-gray-400 text-xs">#{t}</span>
              ))}
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-400">Quantity:</span>
              <div className="flex items-center gap-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-3 py-2">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} className="text-gray-400 hover:text-white w-6 h-6 flex items-center justify-center">−</button>
                <span className="text-white font-medium w-8 text-center">{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} className="text-gray-400 hover:text-white w-6 h-6 flex items-center justify-center">+</button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button onClick={() => addToCart(product._id, qty)}
                disabled={product.stock === 0}
                className="btn-primary flex items-center gap-2 flex-1">
                <ShoppingCart size={18} /> Add to Cart
              </button>
              <button onClick={() => setTryOnOpen(true)}
                className="btn-outline flex items-center gap-2 px-4">
                <Camera size={18} /> Try On
              </button>
            </div>

            {/* Escrow info */}
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
              <p className="text-blue-400 text-sm font-medium mb-1">🔐 Escrow Protected Payment</p>
              <p className="text-blue-300/70 text-xs">Your payment is held safely until you confirm delivery. Only then does the seller receive funds.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Virtual Try-On Modal */}
      {tryOnOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="card w-full max-w-2xl max-h-[90vh] overflow-auto animate-slide-up">
            <div className="flex items-center justify-between p-5 border-b border-[#2a2a2a]">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Virtual Try-On</h2>
                <p className="text-gray-500 text-sm mt-0.5">Upload your photo and see how this product looks</p>
              </div>
              <button onClick={() => setTryOnOpen(false)} className="text-gray-500 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <div className="p-5">
              {!userPhoto ? (
                <div className="text-center">
                  <div className="border-2 border-dashed border-[#333] rounded-2xl p-12 mb-4 hover:border-orange-500 transition-colors cursor-pointer"
                    onClick={() => fileRef.current.click()}>
                    <Camera size={48} className="mx-auto text-gray-600 mb-3" />
                    <p className="text-gray-400 font-medium">Upload Your Photo</p>
                    <p className="text-gray-600 text-sm mt-1">JPG, PNG up to 10MB</p>
                  </div>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUserPhotoUpload} />
                  <button onClick={() => fileRef.current.click()} className="btn-primary">
                    Choose Photo
                  </button>
                </div>
              ) : (
                <div>
                  {/* Try-On Preview */}
                  <div
                    className="relative rounded-xl overflow-hidden bg-[#111] select-none"
                    style={{ height: '400px', cursor: dragging.current ? 'grabbing' : 'default' }}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                  >
                    {/* User base photo */}
                    <img src={userPhoto} alt="Your photo" className="w-full h-full object-contain" />

                    {/* Product overlay — draggable */}
                    <img
                      src={tryOnImg}
                      alt="Product overlay"
                      style={{
                        position: 'absolute',
                        left: `${overlayPos.x}%`,
                        top: `${overlayPos.y}%`,
                        width: `${overlayPos.scale * 100}%`,
                        opacity: overlayPos.opacity,
                        transform: 'translate(-50%, -50%)',
                        cursor: 'grab',
                        mixBlendMode: 'multiply',
                        filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.5))'
                      }}
                      onMouseDown={handleMouseDown}
                      draggable={false}
                    />
                    <div className="absolute bottom-3 left-3 text-xs text-white/60 bg-black/50 px-2 py-1 rounded-lg">
                      Drag product to reposition
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Size ({Math.round(overlayPos.scale * 100)}%)</label>
                      <input type="range" min="10" max="100" value={overlayPos.scale * 100}
                        onChange={e => setOverlayPos(p => ({ ...p, scale: e.target.value / 100 }))}
                        className="w-full accent-orange-500" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Opacity ({Math.round(overlayPos.opacity * 100)}%)</label>
                      <input type="range" min="20" max="100" value={overlayPos.opacity * 100}
                        onChange={e => setOverlayPos(p => ({ ...p, opacity: e.target.value / 100 }))}
                        className="w-full accent-orange-500" />
                    </div>
                  </div>

                  <div className="flex gap-3 mt-4">
                    <button onClick={() => setUserPhoto(null)} className="btn-ghost flex-1">Change Photo</button>
                    <button onClick={() => { addToCart(product._id); setTryOnOpen(false); }} className="btn-primary flex-1">
                      <ShoppingCart size={16} className="inline mr-2" /> Add to Cart
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
