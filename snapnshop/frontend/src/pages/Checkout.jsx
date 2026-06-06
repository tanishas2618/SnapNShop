import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, MapPin, Clock, CheckCircle } from 'lucide-react';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import Spinner from '../components/Spinner';
import toast from 'react-hot-toast';

const TIME_SLOTS = [
  '9:00 AM - 11:00 AM',
  '11:00 AM - 1:00 PM',
  '1:00 PM - 3:00 PM',
  '3:00 PM - 5:00 PM',
  '5:00 PM - 7:00 PM',
  '7:00 PM - 9:00 PM'
];

// Generate next 5 days
const getAvailableDates = () => {
  const dates = [];
  for (let i = 1; i <= 5; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    dates.push({
      value: d.toISOString().split('T')[0],
      label: d.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })
    });
  }
  return dates;
};

export default function Checkout() {
  const { cart, cartTotal, fetchCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: address, 2: slot, 3: payment, 4: success

  const [address, setAddress] = useState({ street: '', city: '', state: '', pincode: '', phone: '' });
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');

  const dates = getAvailableDates();
  const tax = cartTotal * 0.05;
  const grandTotal = cartTotal + tax;

  const handlePlaceOrder = async () => {
    if (!selectedDate || !selectedSlot) {
      toast.error('Please select a delivery slot');
      return;
    }
    if (!address.street || !address.city || !address.pincode || !address.phone) {
      toast.error('Please fill all address fields');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/orders', {
        deliverySlot: { date: selectedDate, timeSlot: selectedSlot },
        shippingAddress: address
      });
      await fetchCart(); // refresh cart
      setStep(4);
      toast.success('Order placed successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed');
    } finally {
      setLoading(false);
    }
  };

  if (step === 4) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] pt-20 flex items-center justify-center px-4">
        <div className="text-center max-w-md animate-slide-up">
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} className="text-green-400" />
          </div>
          <h1 className="font-display text-3xl font-bold text-white mb-3">Order Placed! 🎉</h1>
          <p className="text-gray-400 mb-2">Your payment of <span className="text-orange-400 font-bold">₹{grandTotal.toFixed(0)}</span> is held in escrow.</p>
          <p className="text-gray-500 text-sm mb-2">Delivery: <strong className="text-white">{selectedDate}</strong> between <strong className="text-white">{selectedSlot}</strong></p>
          <p className="text-gray-600 text-sm mb-8">The seller will be paid only after you confirm delivery.</p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => navigate('/orders')} className="btn-primary">View Orders</button>
            <button onClick={() => navigate('/')} className="btn-outline">Continue Shopping</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-20 pb-12">
      <div className="max-w-5xl mx-auto px-4">
        <h1 className="font-display text-3xl font-bold text-white mb-8">Checkout</h1>

        {/* Steps */}
        <div className="flex items-center gap-3 mb-8">
          {['Address', 'Delivery Slot', 'Review & Pay'].map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${step > i + 1 ? 'bg-green-500 text-white' : step === i + 1 ? 'bg-orange-500 text-white' : 'bg-[#2a2a2a] text-gray-500'}`}>
                {step > i + 1 ? '✓' : i + 1}
              </div>
              <span className={`text-sm ${step === i + 1 ? 'text-white' : 'text-gray-500'}`}>{s}</span>
              {i < 2 && <div className="w-12 h-px bg-[#2a2a2a] mx-1" />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {/* Step 1: Address */}
            {step === 1 && (
              <div className="card p-6 animate-fade-in">
                <h2 className="font-display text-xl font-bold text-white mb-5 flex items-center gap-2">
                  <MapPin size={20} className="text-orange-500" /> Delivery Address
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="text-sm text-gray-400 mb-2 block">Street Address</label>
                    <input type="text" value={address.street} onChange={e => setAddress(a => ({ ...a, street: e.target.value }))}
                      className="input-field" placeholder="123, Main Street, Apt 4B" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">City</label>
                    <input type="text" value={address.city} onChange={e => setAddress(a => ({ ...a, city: e.target.value }))}
                      className="input-field" placeholder="Chennai" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">State</label>
                    <input type="text" value={address.state} onChange={e => setAddress(a => ({ ...a, state: e.target.value }))}
                      className="input-field" placeholder="Tamil Nadu" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Pincode</label>
                    <input type="text" value={address.pincode} onChange={e => setAddress(a => ({ ...a, pincode: e.target.value }))}
                      className="input-field" placeholder="600001" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Phone</label>
                    <input type="tel" value={address.phone} onChange={e => setAddress(a => ({ ...a, phone: e.target.value }))}
                      className="input-field" placeholder="+91 98765 43210" />
                  </div>
                </div>
                <button onClick={() => setStep(2)} className="btn-primary mt-5">Continue to Delivery Slot</button>
              </div>
            )}

            {/* Step 2: Delivery Slot */}
            {step === 2 && (
              <div className="card p-6 animate-fade-in">
                <h2 className="font-display text-xl font-bold text-white mb-5 flex items-center gap-2">
                  <Clock size={20} className="text-orange-500" /> Select Delivery Slot
                </h2>

                <div className="mb-5">
                  <h3 className="text-sm text-gray-400 mb-3">Choose Date</h3>
                  <div className="grid grid-cols-5 gap-2">
                    {dates.map(d => (
                      <button key={d.value} onClick={() => setSelectedDate(d.value)}
                        className={`p-3 rounded-xl text-center text-xs border transition-all ${selectedDate === d.value ? 'border-orange-500 bg-orange-500/20 text-orange-400' : 'border-[#2a2a2a] text-gray-400 hover:border-[#3a3a3a]'}`}>
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm text-gray-400 mb-3">Choose Time</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {TIME_SLOTS.map(slot => (
                      <button key={slot} onClick={() => setSelectedSlot(slot)}
                        className={`p-3 rounded-xl text-sm border transition-all text-left ${selectedSlot === slot ? 'border-orange-500 bg-orange-500/20 text-orange-400' : 'border-[#2a2a2a] text-gray-400 hover:border-[#3a3a3a]'}`}>
                        🕐 {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 mt-5">
                  <button onClick={() => setStep(1)} className="btn-ghost">Back</button>
                  <button onClick={() => setStep(3)} disabled={!selectedDate || !selectedSlot} className="btn-primary">Continue to Review</button>
                </div>
              </div>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
              <div className="card p-6 animate-fade-in space-y-5">
                <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
                  <CreditCard size={20} className="text-orange-500" /> Review & Pay
                </h2>

                <div className="bg-[#222] rounded-xl p-4">
                  <h3 className="text-sm font-medium text-gray-300 mb-2">Delivery Details</h3>
                  <p className="text-xs text-gray-500">{address.street}, {address.city}, {address.state} - {address.pincode}</p>
                  <p className="text-xs text-gray-500 mt-1">📅 {selectedDate} | 🕐 {selectedSlot}</p>
                  <p className="text-xs text-gray-500 mt-1">📞 {address.phone}</p>
                </div>

                <div className="space-y-2">
                  {cart.map(item => (
                    <div key={item.product} className="flex justify-between text-sm">
                      <span className="text-gray-400 truncate flex-1">{item.name} × {item.quantity}</span>
                      <span className="text-white ml-4">₹{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                  <p className="text-blue-400 text-sm font-medium">🔐 Escrow Payment</p>
                  <p className="text-blue-300/70 text-xs mt-1">₹{grandTotal.toFixed(0)} will be securely held until you confirm delivery. No risk, full protection.</p>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setStep(2)} className="btn-ghost">Back</button>
                  <button onClick={handlePlaceOrder} disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
                    {loading ? <Spinner size="sm" /> : `Pay ₹${grandTotal.toFixed(0)} (Escrow)`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order summary sidebar */}
          <div className="card p-5 h-fit">
            <h2 className="font-display font-bold text-white text-lg mb-4">Summary</h2>
            <div className="space-y-2 text-sm border-b border-[#2a2a2a] pb-4 mb-4">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal</span><span>₹{cartTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Tax (5%)</span><span>₹{tax.toFixed(0)}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Delivery</span><span className="text-green-400">Free</span>
              </div>
            </div>
            <div className="flex justify-between font-bold text-white">
              <span>Total</span>
              <span className="text-orange-400">₹{grandTotal.toFixed(0)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
