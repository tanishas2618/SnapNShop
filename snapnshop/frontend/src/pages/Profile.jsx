import { useState } from 'react';
import { User, Store, Shield, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Spinner from '../components/Spinner';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    shopName: user?.shopName || '',
    shopDescription: user?.shopDescription || ''
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/auth/profile', form);
      await refreshUser();
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-20 pb-12">
      <div className="max-w-2xl mx-auto px-4">
        <h1 className="font-display text-3xl font-bold text-white mb-8">My Profile</h1>

        {/* Avatar + role */}
        <div className="card p-6 mb-6 flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-orange-500/20 border-2 border-orange-500/40 flex items-center justify-center">
            <span className="text-orange-400 text-3xl font-bold">{user?.name?.[0]?.toUpperCase()}</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{user?.name}</h2>
            <p className="text-gray-500 text-sm">{user?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="badge bg-orange-500/20 text-orange-400 capitalize">{user?.role}</span>
              <span className="badge bg-green-500/20 text-green-400 text-xs flex items-center gap-1">
                <Shield size={10} /> Verified
              </span>
            </div>
          </div>
        </div>

        {/* Edit form */}
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold text-white mb-5 flex items-center gap-2">
            <User size={18} className="text-orange-500" /> Edit Profile
          </h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-2 block">Full Name</label>
              <input type="text" value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="input-field" required />
            </div>

            {user?.role === 'seller' && (
              <>
                <div>
                  <label className="text-sm text-gray-400 mb-2 block flex items-center gap-2">
                    <Store size={14} /> Shop Name
                  </label>
                  <input type="text" value={form.shopName}
                    onChange={e => setForm(f => ({ ...f, shopName: e.target.value }))}
                    className="input-field" />
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Shop Description</label>
                  <textarea value={form.shopDescription}
                    onChange={e => setForm(f => ({ ...f, shopDescription: e.target.value }))}
                    className="input-field resize-none h-24" />
                </div>
              </>
            )}

            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
              {saving ? <Spinner size="sm" /> : <><Save size={16} /> Save Changes</>}
            </button>
          </form>
        </div>

        {/* Stats */}
        {user?.role === 'seller' && (
          <div className="card p-6 mt-6">
            <h2 className="font-display text-lg font-bold text-white mb-4">Earnings</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#222] rounded-xl p-4">
                <p className="text-xs text-gray-500 mb-1">Wallet Balance</p>
                <p className="text-orange-400 text-2xl font-bold">₹{(user.escrowBalance || 0).toLocaleString()}</p>
              </div>
              <div className="bg-[#222] rounded-xl p-4">
                <p className="text-xs text-gray-500 mb-1">Total Earned</p>
                <p className="text-green-400 text-2xl font-bold">₹{(user.totalEarnings || 0).toLocaleString()}</p>
              </div>
            </div>
          </div>
        )}

        <div className="card p-6 mt-6">
          <h2 className="font-display text-lg font-bold text-white mb-4">Account Info</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Email</span>
              <span className="text-white">{user?.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Role</span>
              <span className="text-white capitalize">{user?.role}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Member since</span>
              <span className="text-white">{new Date(user?.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
