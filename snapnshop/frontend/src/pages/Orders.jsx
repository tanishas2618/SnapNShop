import { useState, useEffect } from 'react';
import { Package, CheckCircle, Clock, Truck } from 'lucide-react';
import api from '../utils/api';
import Spinner from '../components/Spinner';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  pending: { label: 'Pending', icon: Clock, color: 'status-pending' },
  paid_escrow: { label: 'Paid (Escrow)', icon: Package, color: 'status-paid_escrow' },
  delivered: { label: 'Delivered', icon: Truck, color: 'status-delivered' },
  completed: { label: 'Completed', icon: CheckCircle, color: 'status-completed' },
  cancelled: { label: 'Cancelled', icon: Package, color: 'status-cancelled' },
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(null);

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/orders/my');
      setOrders(data.orders);
    } catch (err) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleConfirmDelivery = async (orderId) => {
    setConfirming(orderId);
    try {
      const { data } = await api.put(`/orders/${orderId}/confirm-delivery`);
      toast.success(data.message);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to confirm delivery');
    } finally {
      setConfirming(null);
    }
  };

  const handleCancel = async (orderId) => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await api.put(`/orders/${orderId}/cancel`, { reason: 'Cancelled by buyer' });
      toast.success('Order cancelled');
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center pt-16"><Spinner size="lg" /></div>;

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-20 pb-12">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="font-display text-3xl font-bold text-white mb-8">My Orders</h1>

        {orders.length === 0 ? (
          <div className="text-center py-20">
            <Package size={64} className="mx-auto text-gray-700 mb-4" />
            <h2 className="text-xl font-medium text-gray-400">No orders yet</h2>
            <p className="text-gray-600 mt-2">Your orders will appear here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => {
              const status = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
              const StatusIcon = status.icon;
              return (
                <div key={order._id} className="card p-5 animate-fade-in">
                  {/* Order header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="text-xs text-gray-600 font-mono mb-1">#{order.transactionId || order._id.slice(-8).toUpperCase()}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`badge ${status.color} flex items-center gap-1.5`}>
                        <StatusIcon size={12} /> {status.label}
                      </span>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="space-y-3 mb-4 border-t border-b border-[#2a2a2a] py-4">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg bg-[#222] overflow-hidden shrink-0">
                          {item.productImage && (
                            <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-white text-sm">{item.productName}</p>
                          <p className="text-gray-500 text-xs">Qty: {item.quantity} × ₹{item.price.toLocaleString()}</p>
                        </div>
                        <p className="text-orange-400 font-medium text-sm">₹{(item.price * item.quantity).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>

                  {/* Delivery slot */}
                  {order.deliverySlot?.date && (
                    <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                      <Clock size={13} />
                      <span>Delivery: {order.deliverySlot.date} | {order.deliverySlot.timeSlot}</span>
                    </div>
                  )}

                  {/* Total + Actions */}
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs text-gray-500">Total: </span>
                      <span className="text-orange-400 font-bold">₹{order.totalAmount.toLocaleString()}</span>
                      {order.escrowHeld && (
                        <span className="ml-2 text-xs text-blue-400">(in escrow)</span>
                      )}
                    </div>

                    <div className="flex gap-2">
                      {order.status === 'delivered' && (
                        <button
                          onClick={() => handleConfirmDelivery(order._id)}
                          disabled={confirming === order._id}
                          className="btn-primary text-xs px-3 py-2 flex items-center gap-1.5"
                        >
                          {confirming === order._id ? <Spinner size="sm" /> : <><CheckCircle size={13} /> Confirm Delivery</>}
                        </button>
                      )}
                      {['pending', 'paid_escrow'].includes(order.status) && (
                        <button onClick={() => handleCancel(order._id)}
                          className="text-xs text-red-500 hover:text-red-400 border border-red-500/30 hover:border-red-500 px-3 py-1.5 rounded-lg transition-colors">
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>

                  {order.status === 'paid_escrow' && (
                    <div className="mt-3 bg-blue-500/10 border border-blue-500/20 rounded-xl p-3">
                      <p className="text-blue-400 text-xs">🔐 Payment is safely held in escrow. Seller will be paid after you confirm delivery.</p>
                    </div>
                  )}
                  {order.status === 'completed' && (
                    <div className="mt-3 bg-green-500/10 border border-green-500/20 rounded-xl p-3">
                      <p className="text-green-400 text-xs">✅ Order completed! Payment released to seller on {new Date(order.escrowReleasedAt).toLocaleDateString()}.</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
