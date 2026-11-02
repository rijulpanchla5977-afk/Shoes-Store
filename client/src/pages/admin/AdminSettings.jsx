import React from 'react';
import { Settings, ShieldCheck, Lock, Bell, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminSettings = () => {
  const handleSaveSettings = (e) => {
    e.preventDefault();
    toast.success('Admin settings updated successfully!');
  };

  return (
    <div className="space-y-8 p-8 max-w-7xl mx-auto">
      <div className="glass-panel p-8 rounded-3xl border border-white/10">
        <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-brand-glow/20 text-brand-glow border border-brand-glow/30">
          SYSTEM PREFERENCES
        </span>
        <h1 className="font-display font-black text-3xl text-white mt-2">ADMIN SETTINGS</h1>
      </div>

      <form onSubmit={handleSaveSettings} className="glass-panel p-8 rounded-3xl border border-white/10 space-y-6 max-w-2xl">
        <h3 className="font-display font-bold text-lg text-white">STORE CONFIGURATION</h3>

        <div className="space-y-4 text-xs">
          <div>
            <label className="font-extrabold uppercase text-slate-300">Store Brand Name</label>
            <input
              type="text"
              defaultValue="Antigravity Luxury Footwear"
              className="w-full px-4 py-3 rounded-2xl bg-dark-800 border border-white/10 text-white mt-1"
            />
          </div>

          <div>
            <label className="font-extrabold uppercase text-slate-300">Admin Fixed Account Email</label>
            <input
              type="email"
              disabled
              defaultValue="admin406@gmail.com"
              className="w-full px-4 py-3 rounded-2xl bg-dark-800/50 border border-white/10 text-slate-400 mt-1 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="font-extrabold uppercase text-slate-300">Currency Symbol</label>
            <input
              type="text"
              defaultValue="USD ($)"
              className="w-full px-4 py-3 rounded-2xl bg-dark-800 border border-white/10 text-white mt-1"
            />
          </div>
        </div>

        <button type="submit" className="px-8 py-3.5 rounded-full text-xs font-bold text-white gradient-btn shadow-glow">
          SAVE CHANGES
        </button>
      </form>
    </div>
  );
};

export default AdminSettings;
