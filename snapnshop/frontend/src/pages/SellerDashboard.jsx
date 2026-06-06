import { useState, useEffect } from 'react';
import { Plus, Package, TrendingUp, ShoppingBag, Edit2, Trash2, X, Check, Truck } from 'lucide-react';
import api from '../utils/api';
import Spinner from '../components/Spinner';
import toast from 'react-hot-toast';

const CATEGORIES = ['clothing', 'electronics', 'accessories', 'footwear', 'home', 'beauty', 'other'];
const EMPTY_PRODUCT = { name: '', description: '', price: '', category: 'clothing', stock: '', tags: '', images: [], tryOnImage: '' };

export default function SellerDashboard() {
  const [tab, setTab] = useState('overview');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [revenue, setRevenue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [prodRes, orderRes, revRes] = await Promise.all([
        api.get('/products/seller/my'),
        api.get('/orders/seller'),
        api.get('/orders/seller/revenue')
      ]);
      setProducts(prodRes.data.products);
      setOrders(orderRes.data.orders);
      setRevenue(revRes.data.revenue);
    } catch (err) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  // Handle image upload (convert to base64)
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setProductForm(f => ({ ...f, images: [...f.images, ev.target.result].slice(0, 4) }));
      };
      reader.readAsDataURL(file);
    });
  };

  const handleTryOnUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setProductForm(f => ({ ...f, tryOnImage: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...productForm,
        price: Number(productForm.price),
        stock: Number(productForm.stock),
        tags: typeof productForm.tags === 'string' ? productForm.tags.split(',').map(t => t.trim()).filter(Boolean) : productForm.tags
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        toast.success('Product updated!');
      } else {
        await api.post('/products', payload);
        toast.success('Product added!');
      }
      setShowForm(false);
      setProductForm(EMPTY_PRODUCT);
      setEditingId(null);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product) => {
    setProductForm({
      ...product,
      tags: Array.isArray(product.tags) ? product.tags.join(', ') : product.tags
    });
    setEditingId(product._id);
    setShowForm(true);
    setTab('products');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      fetchAll();
    } catch {
      toast.error('Delete failed');
    }
  };

  const handleMarkDelivered = async (orderId) => {
    try {
      await api.put(`/orders/${orderId}/mark-delivered`);
      toast.success('Order marked as delivered');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center pt-16"><Spinner size="lg" /></div>;

  const pendingOrders = orders.filter(o => o.status === 'paid_escrow').length;

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-20 pb-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-3xl font-bold text-white">Seller Dashboard</h1>
          <button onClick={() => { setShowForm(true); setEditingId(null); setProductForm(EMPTY_PRODUCT); setTab('products'); }}
            className="btn-primary flex items-center gap-2">
            <Plus size={18} /> Add Product
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-[#2a2a2a] pb-1">
          {['overview', 'products', 'orders'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-medium capitalize rounded-t-lg transition-colors ${tab === t ? 'text-orange-400 border-b-2 border-orange-500' : 'text-gray-500 hover:text-gray-300'}`}>
              {t} {t === 'orders' && pendingOrders > 0 && <span className="ml-1 bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-full">{pendingOrders}</span>}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {tab === 'overview' && revenue && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Revenue', value: `₹${revenue.total?.toLocaleString() || 0}`, icon: TrendingUp, color: 'text-green-400' },
                { label: 'In Escrow', value: `₹${revenue.escrowHeld?.toLocaleString() || 0}`, icon: Package, color: 'text-blue-400' },
                { label: 'Wallet Balance', value: `₹${revenue.walletBalance?.toLocaleString() || 0}`, icon: TrendingUp, color: 'text-orange-400' },
                { label: 'Total Orders', value: revenue.orderCount || 0, icon: ShoppingBag, color: 'text-purple-400' },
              ].map(stat => (
                <div key={stat.label} className="card p-5">
                  <stat.icon size={20} className={`${stat.color} mb-3`} />
                  <p className="text-gray-500 text-xs mb-1">{stat.label}</p>
                  <p className={`${stat.color} text-2xl font-bold`}>{stat.value}</p>
                </div>
              ))}
            </div>

            {/* Products summary */}
            <div className="card p-5">
              <h2 className="font-display text-lg font-bold text-white mb-4">Product Overview</h2>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-[#222] rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-white">{products.length}</p>
                  <p className="text-xs text-gray-500 mt-1">Total Products</p>
                </div>
                <div className="bg-[#222] rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-green-400">{products.filter(p => p.stock > 0).length}</p>
                  <p className="text-xs text-gray-500 mt-1">In Stock</p>
                </div>
                <div className="bg-[#222] rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-red-400">{products.filter(p => p.stock === 0).length}</p>
                  <p className="text-xs text-gray-500 mt-1">Out of Stock</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Products Tab */}
        {tab === 'products' && (
          <div className="animate-fade-in">
            {showForm && (
              <div className="card p-6 mb-6 border-orange-500/30">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-display text-xl font-bold text-white">{editingId ? 'Edit Product' : 'Add New Product'}</h2>
                  <button onClick={() => { setShowForm(false); setEditingId(null); setProductForm(EMPTY_PRODUCT); }}>
                    <X size={20} className="text-gray-500 hover:text-white" />
                  </button>
                </div>
                <form onSubmit={handleSaveProduct} className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="text-sm text-gray-400 mb-2 block">Product Name *</label>
                    <input type="text" value={productForm.name} onChange={e => setProductForm(f => ({ ...f, name: e.target.value }))}
                      className="input-field" placeholder="e.g. Vintage Cotton Shirt" required />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Price (₹) *</label>
                    <input type="number" value={productForm.price} onChange={e => setProductForm(f => ({ ...f, price: e.target.value }))}
                      className="input-field" placeholder="499" required min="0" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Stock *</label>
                    <input type="number" value={productForm.stock} onChange={e => setProductForm(f => ({ ...f, stock: e.target.value }))}
                      className="input-field" placeholder="50" required min="0" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Category *</label>
                    <select value={productForm.category} onChange={e => setProductForm(f => ({ ...f, category: e.target.value }))}
                      className="input-field">
                      {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Tags (comma separated)</label>
                    <input type="text" value={productForm.tags} onChange={e => setProductForm(f => ({ ...f, tags: e.target.value }))}
                      className="input-field" placeholder="vintage, cotton, summer" />
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm text-gray-400 mb-2 block">Description *</label>
                    <textarea value={productForm.description} onChange={e => setProductForm(f => ({ ...f, description: e.target.value }))}
                      className="input-field resize-none h-24" placeholder="Describe your product..." required />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Product Images (max 4)</label>
                    <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="input-field text-sm" />
                    <div className="flex gap-2 mt-2 flex-wrap">
                      {productForm.images.map((img, i) => (
                        <div key={i} className="relative">
                          <img src={img} alt="" className="w-16 h-16 rounded-lg object-cover" />
                          <button type="button" onClick={() => setProductForm(f => ({ ...f, images: f.images.filter((_, j) => j !== i) }))}
                            className="absolute -top-1 -right-1 bg-red-500 rounded-full p-0.5"><X size={10} /></button>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Try-On Overlay Image</label>
                    <input type="file" accept="image/*" onChange={handleTryOnUpload} className="input-field text-sm" />
                    {productForm.tryOnImage && (
                      <img src={productForm.tryOnImage} alt="try-on" className="w-16 h-16 rounded-lg object-cover mt-2" />
                    )}
                  </div>
                  <div className="col-span-2 flex gap-3">
                    <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                      {saving ? <Spinner size="sm" /> : <><Check size={16} /> {editingId ? 'Update' : 'Add'} Product</>}
                    </button>
                    <button type="button" onClick={() => { setShowForm(false); setEditingId(null); }} className="btn-ghost">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map(product => (
                <div key={product._id} className="card group overflow-hidden">
                  <div className="aspect-square bg-[#222] relative overflow-hidden">
                    {product.images?.[0] ? (
                      <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">🛍️</div>
                    )}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <button onClick={() => handleEdit(product)} className="bg-blue-500 p-2 rounded-xl text-white hover:bg-blue-600">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(product._id)} className="bg-red-500 p-2 rounded-xl text-white hover:bg-red-600">
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="absolute top-2 right-2">
                      <span className={`badge text-xs ${product.stock > 0 ? 'bg-green-500/30 text-green-400' : 'bg-red-500/30 text-red-400'}`}>
                        {product.stock > 0 ? `${product.stock} left` : 'Out'}
                      </span>
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="text-white text-sm font-medium line-clamp-1">{product.name}</p>
                    <p className="text-orange-400 font-bold mt-1">₹{product.price.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>

            {products.length === 0 && !showForm && (
              <div className="text-center py-16">
                <Package size={64} className="mx-auto text-gray-700 mb-4" />
                <h2 className="text-xl font-medium text-gray-400 mb-2">No products yet</h2>
                <button onClick={() => setShowForm(true)} className="btn-primary mt-3 inline-flex items-center gap-2">
                  <Plus size={16} /> Add Your First Product
                </button>
              </div>
            )}
          </div>
        )}

        {/* Orders Tab */}
        {tab === 'orders' && (
          <div className="space-y-4 animate-fade-in">
            {orders.length === 0 ? (
              <div className="text-center py-20">
                <ShoppingBag size={64} className="mx-auto text-gray-700 mb-4" />
                <h2 className="text-xl font-medium text-gray-400">No orders yet</h2>
              </div>
            ) : (
              orders.map(order => (
                <div key={order._id} className="card p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-xs font-mono text-gray-500">#{order.transactionId || order._id.slice(-8).toUpperCase()}</p>
                      <p className="text-white font-medium mt-0.5">{order.buyerName}</p>
                      <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                    </div>
                    <div className="text-right">
                      <span className={`badge text-xs ${
                        order.status === 'paid_escrow' ? 'status-paid_escrow' :
                        order.status === 'delivered' ? 'status-delivered' :
                        order.status === 'completed' ? 'status-completed' : 'status-pending'
                      }`}>{order.status.replace('_', ' ').toUpperCase()}</span>
                      <p className="text-orange-400 font-bold mt-1">₹{order.totalAmount.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="space-y-1 mb-3">
                    {order.items.filter(i => i.seller?.toString() === order.items[0]?.seller?.toString() || true).map((item, i) => (
                      <div key={i} className="flex justify-between text-xs text-gray-400">
                        <span>{item.productName} × {item.quantity}</span>
                        <span>₹{(item.price * item.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  {order.deliverySlot?.date && (
                    <p className="text-xs text-gray-500 mb-3">📅 {order.deliverySlot.date} | {order.deliverySlot.timeSlot}</p>
                  )}

                  {order.shippingAddress?.city && (
                    <p className="text-xs text-gray-500 mb-3">📍 {order.shippingAddress.city}, {order.shippingAddress.state}</p>
                  )}

                  {order.status === 'paid_escrow' && (
                    <button onClick={() => handleMarkDelivered(order._id)}
                      className="btn-primary text-xs flex items-center gap-1.5 px-3 py-2">
                      <Truck size={14} /> Mark as Delivered
                    </button>
                  )}

                  {order.status === 'completed' && (
                    <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3">
                      <p className="text-green-400 text-xs">✅ Payment released to your wallet!</p>
                    </div>
                  )}

                  {order.status === 'delivered' && (
                    <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-3">
                      <p className="text-purple-400 text-xs">📦 Awaiting buyer confirmation. Payment held in escrow.</p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
