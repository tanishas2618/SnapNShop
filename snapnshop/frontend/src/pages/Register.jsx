import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Store, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'buyer', shopName: '', shopDescription: ''
  });
  const [showPwd, setShowPwd] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await register(form);
    if (result.success) {
      if (result.user.role === 'seller') navigate('/seller/dashboard');
      else navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center px-4 pt-16 pb-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Store size={28} className="text-white" />
          </div>
          <h1 className="font-display text-3xl font-bold text-white">Join SnapNShop</h1>
          <p className="text-gray-500 mt-2">Create your account in seconds</p>
        </div>

        <div className="card p-6 animate-slide-up">
          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              onClick={() => setForm(f => ({ ...f, role: 'buyer' }))}
              className={`p-4 rounded-xl border text-left transition-all ${
                form.role === 'buyer' ? 'border-orange-500 bg-orange-500/10' : 'border-[#2a2a2a] hover:border-[#3a3a3a]'
              }`}
            >
              <ShoppingBag size={20} className={form.role === 'buyer' ? 'text-orange-400' : 'text-gray-500'} />
              <p className={`text-sm font-medium mt-2 ${form.role === 'buyer' ? 'text-white' : 'text-gray-400'}`}>Buyer</p>
              <p className="text-xs text-gray-600 mt-0.5">Shop products</p>
            </button>
            <button
              type="button"
              onClick={() => setForm(f => ({ ...f, role: 'seller' }))}
              className={`p-4 rounded-xl border text-left transition-all ${
                form.role === 'seller' ? 'border-orange-500 bg-orange-500/10' : 'border-[#2a2a2a] hover:border-[#3a3a3a]'
              }`}
            >
              <Store size={20} className={form.role === 'seller' ? 'text-orange-400' : 'text-gray-500'} />
              <p className={`text-sm font-medium mt-2 ${form.role === 'seller' ? 'text-white' : 'text-gray-400'}`}>Seller</p>
              <p className="text-xs text-gray-600 mt-0.5">Sell products</p>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Full Name</label>
              <input type="text" value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="input-field" placeholder="Your name" required />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Email</label>
              <input type="email" value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="input-field" placeholder="you@example.com" required />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Password</label>
              <div className="relative">
                <input type={showPwd ? 'text' : 'password'} value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  className="input-field pr-12" placeholder="Min 6 characters" required minLength={6} />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Seller-specific fields */}
            {form.role === 'seller' && (
              <>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Shop Name</label>
                  <input type="text" value={form.shopName}
                    onChange={e => setForm(f => ({ ...f, shopName: e.target.value }))}
                    className="input-field" placeholder="My Awesome Shop" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Shop Description</label>
                  <textarea value={form.shopDescription}
                    onChange={e => setForm(f => ({ ...f, shopDescription: e.target.value }))}
                    className="input-field resize-none h-20" placeholder="What do you sell?" />
                </div>
              </>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {loading ? <Spinner size="sm" /> : `Create ${form.role === 'seller' ? 'Seller' : 'Buyer'} Account`}
            </button>
          </form>
        </div>

        <p className="text-center text-gray-500 text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-orange-400 hover:text-orange-300 font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
