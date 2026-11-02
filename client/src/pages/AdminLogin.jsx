import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const AdminLogin = () => {
  const { adminLogin, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin406@gmail.com');
  const [password, setPassword] = useState('admin406');

  const handleSubmit = async (e) => {
    e.preventDefault();

    const res = await adminLogin(email, password);
    if (res.success) {
      navigate('/admin/dashboard');
    }
  };

  return (
    <div className="pt-28 pb-20 max-w-md mx-auto px-4 space-y-6 min-h-screen flex flex-col justify-center">
      <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-white/10 shadow-2xl space-y-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-brand-glow/20 border border-brand-glow/40 flex items-center justify-center mx-auto text-brand-glow shadow-glow">
          <ShieldCheck className="w-8 h-8" />
        </div>

        <div>
          <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-brand-glow/20 text-brand-glow border border-brand-glow/30">
            SECURE PORTAL
          </span>
          <h1 className="font-display font-black text-2xl text-white mt-2">ADMINISTRATOR ACCESS</h1>
          <p className="text-xs text-slate-400 mt-1">
            Sign in with fixed admin credentials to access full platform management.
          </p>
        </div>

        {/* Demo Credentials Box */}
        <div className="glass-card p-4 rounded-2xl border border-brand-glow/20 text-left text-xs space-y-1 bg-brand-glow/5">
          <p className="text-[10px] font-extrabold uppercase text-brand-glow tracking-wider">Fixed Credentials Pre-filled:</p>
          <p className="text-slate-300"><strong>Email:</strong> admin406@gmail.com</p>
          <p className="text-slate-300"><strong>Password:</strong> admin406</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div className="space-y-1">
            <label className="text-[11px] font-extrabold uppercase text-slate-300">ADMIN EMAIL</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-dark-800 border border-white/10 text-sm text-white focus:outline-none focus:border-brand-glow"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-extrabold uppercase text-slate-300">ADMIN PASSWORD</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-dark-800 border border-white/10 text-sm text-white focus:outline-none focus:border-brand-glow"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-full text-sm font-extrabold text-white gradient-btn flex items-center justify-center gap-2 shadow-glow mt-4"
          >
            {loading ? 'AUTHENTICATING...' : 'ENTER ADMIN DASHBOARD'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
