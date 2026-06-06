import { Link } from 'react-router-dom';
import { Store, Shield, Truck, HeadphonesIcon } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0a0a0a] border-t border-[#1a1a1a] mt-auto">
      {/* Trust badges */}
      <div className="border-b border-[#1a1a1a]">
        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: Shield, label: 'Escrow Protected', desc: 'Pay only after delivery' },
            { icon: Truck, label: 'Slot-Based Delivery', desc: 'Choose your time' },
            { icon: Store, label: 'Small Businesses', desc: 'Support local sellers' },
            { icon: HeadphonesIcon, label: '24/7 Support', desc: 'Always here to help' },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-500/10 rounded-xl flex items-center justify-center shrink-0">
                <item.icon size={18} className="text-orange-500" />
              </div>
              <div>
                <p className="text-white text-sm font-medium">{item.label}</p>
                <p className="text-gray-600 text-xs">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-orange-500 rounded-lg flex items-center justify-center">
            <Store size={15} className="text-white" />
          </div>
          <span className="font-display font-bold text-white">Snap<span className="text-orange-500">N</span>Shop</span>
        </div>

        <div className="flex items-center gap-6 text-sm text-gray-600">
          <Link to="/" className="hover:text-gray-400 transition-colors">Home</Link>
          <Link to="/register" className="hover:text-gray-400 transition-colors">Sell</Link>
          <Link to="/orders" className="hover:text-gray-400 transition-colors">Orders</Link>
        </div>

        <p className="text-gray-700 text-xs">
          © {new Date().getFullYear()} SnapNShop. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
