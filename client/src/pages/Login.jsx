import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import {
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  X,
  Compass,
  ShoppingBag,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
  const { login, continueAsGuest, user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  // Check if user was redirected because an order was blocked
  const redirectTarget = new URLSearchParams(location.search).get('redirect') || '/';
  const orderRequired = new URLSearchParams(location.search).get('order_required') === 'true';

  // If already logged in, redirect appropriately
  useEffect(() => {
    if (user) {
      if (isAdmin) {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate(redirectTarget, { replace: true });
      }
    }
  }, [user, isAdmin, navigate, redirectTarget]);

  // Load remembered credential
  useEffect(() => {
    const saved = localStorage.getItem('jod_remembered_identifier');
    if (saved) {
      setIdentifier(saved);
      setRememberMe(true);
    }
  }, []);

  const handleGuestExplore = () => {
    continueAsGuest();
    navigate('/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const cleanInput = identifier.trim();
    if (!cleanInput) {
      setErrorMessage('Please enter your email address or mobile phone number.');
      return;
    }

    // Flexible Validation: Validates if email OR phone number
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanInput);
    const isPhone = /^[+]?[\d\s-]{8,15}$/.test(cleanInput);

    if (!isEmail && !isPhone) {
      setErrorMessage('Please enter a valid email address (e.g., yourname@gmail.com) or phone number.');
      return;
    }

    if (!password) {
      setErrorMessage('Password cannot be empty.');
      return;
    }

    if (rememberMe) {
      localStorage.setItem('jod_remembered_identifier', cleanInput);
    } else {
      localStorage.removeItem('jod_remembered_identifier');
    }

    const res = await login({ identifier: cleanInput, password });

    if (res.success) {
      const loggedUser = res.user;
      const userIsAdmin =
        loggedUser?.role === 'admin' ||
        loggedUser?.role === 'super_admin' ||
        loggedUser?.type === 'admin';

      if (userIsAdmin) {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate(redirectTarget, { replace: true });
      }
    } else {
      setErrorMessage(res.message || 'Invalid email, phone number, or password.');
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!forgotEmail || (!forgotEmail.includes('@') && forgotEmail.length < 10)) {
      toast.error('Please enter a valid email address or phone number');
      return;
    }
    setForgotSent(true);
    toast.success('Password reset instructions sent.');
  };

  return (
    <div className="pt-24 pb-20 min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-0 glass-panel rounded-3xl border border-jod-border overflow-hidden shadow-2xl">
        
        {/* Left Column: Premium Brand Visual Showcase */}
        <div className="lg:col-span-5 relative bg-gradient-to-br from-jod-surface via-jod-dark to-black p-8 sm:p-12 flex flex-col justify-between overflow-hidden border-b lg:border-b-0 lg:border-r border-jod-border">
          {/* Background Ambient Glow */}
          <div className="absolute -top-24 -left-24 w-72 h-72 bg-jod-gold/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Top Brand Tag */}
          <div className="relative z-10 space-y-2">
            <Link to="/" className="inline-flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-jod-gold to-jod-gold-dark flex items-center justify-center shadow-jod-gold-sm">
                <span className="font-display font-black text-black text-xl">J</span>
              </div>
              <span className="font-display font-black text-2xl tracking-wider text-white">
                JOD<span className="gradient-gold font-light">SHOES</span>
              </span>
            </Link>
            <p className="text-xs text-jod-slate font-medium">
              Handcrafted Luxury & Performance Footwear
            </p>
          </div>

          {/* Shoe Visual Area */}
          <div className="relative z-10 my-8 flex flex-col items-center">
            <div className="relative w-64 h-64 sm:w-72 sm:h-72">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-jod-gold/20 via-transparent to-white/10 blur-xl animate-pulse" />
              <img
                src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80"
                alt="JOD Flagship Shoe"
                className="w-full h-full object-contain filter drop-shadow-[0_20px_35px_rgba(212,175,55,0.25)] hover:scale-105 transition-transform duration-500"
              />
            </div>

            {/* Floating Info Pill */}
            <div className="mt-4 px-4 py-2 rounded-2xl glass-card border border-jod-border/60 flex items-center gap-3 shadow-lg">
              <Sparkles className="w-4 h-4 text-jod-gold animate-spin" style={{ animationDuration: '4s' }} />
              <div>
                <p className="text-[11px] font-bold text-white leading-tight">Quantum Pulse X Edition</p>
                <p className="text-[9px] text-jod-slate">Nitrogen Foam & Carbon Rebound</p>
              </div>
            </div>
          </div>

          {/* Bottom Security / Trust Badges */}
          <div className="relative z-10 pt-4 border-t border-jod-border/40 grid grid-cols-2 gap-3 text-[11px] text-jod-slate">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-jod-gold shrink-0" />
              <span>SQL 256-bit Encrypted</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Direct Real-Time Sync</span>
            </div>
          </div>
        </div>

        {/* Right Column: Sign In Form */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center bg-jod-dark/95">
          <div className="max-w-md mx-auto w-full space-y-6">
            
            {/* Header */}
            <div>
              <span className="badge-gold">AUTHENTICATION</span>
              <h1 className="font-display font-black text-3xl sm:text-4xl text-white mt-2">
                SIGN <span className="gradient-gold">IN</span>
              </h1>
              <p className="text-xs sm:text-sm text-jod-slate mt-1.5">
                Login with any Gmail / email address or phone number to place orders and track deliveries.
              </p>
            </div>

            {/* Order Required Notice (if guest clicked Buy Now / Checkout) */}
            {orderRequired && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 animate-fade-in">
                <ShoppingBag className="w-5 h-5 text-jod-gold shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-jod-gold">Login Required to Order</p>
                  <p className="text-[11px] text-amber-200/80 mt-0.5">
                    Guests can browse all shoes freely, but a customer account is required to specify a delivery address and place an order.
                  </p>
                </div>
              </div>
            )}

            {/* Error Banner */}
            {errorMessage && (
              <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-start gap-3 animate-fade-in">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div className="flex-1 text-xs text-red-300 font-medium">{errorMessage}</div>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Email / Phone Field */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-jod-silver uppercase tracking-wider">
                  Email Address or Phone Number <span className="text-jod-gold">*</span>
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-1 text-jod-slate">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder="Enter email (e.g. name@gmail.com) or phone number"
                    className="form-input pl-11 pr-4 py-3 text-sm rounded-2xl focus:border-jod-gold focus:ring-1 focus:ring-jod-gold"
                  />
                </div>
                <p className="text-[10px] text-jod-slate">
                  Any Gmail, Yahoo, work email, or 10-digit mobile number is supported.
                </p>
              </div>

              {/* Password Field */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-jod-silver uppercase tracking-wider">
                    Password <span className="text-jod-gold">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(identifier);
                      setShowForgotModal(true);
                      setForgotSent(false);
                    }}
                    className="text-xs font-semibold text-jod-gold hover:text-jod-gold-light transition-colors"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-jod-slate" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder="Enter your account password"
                    className="form-input pl-11 pr-11 py-3 text-sm rounded-2xl focus:border-jod-gold focus:ring-1 focus:ring-jod-gold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-jod-slate hover:text-white transition-colors"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-jod-border bg-jod-surface text-jod-gold focus:ring-jod-gold/30 accent-jod-gold"
                  />
                  <span className="text-xs text-jod-silver">Remember my login details</span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-gold py-3.5 text-sm font-extrabold flex items-center justify-center gap-2 shadow-jod-gold hover:shadow-jod-gold-lg transition-all rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In & Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Guest Login Option */}
            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-jod-border/60"></div>
              <span className="flex-shrink mx-3 text-[11px] font-bold uppercase tracking-wider text-jod-slate">
                OR EXPLORE WITHOUT LOGIN
              </span>
              <div className="flex-grow border-t border-jod-border/60"></div>
            </div>

            <button
              type="button"
              onClick={handleGuestExplore}
              className="w-full py-3 px-4 rounded-2xl glass-card border border-white/10 hover:border-jod-gold/50 text-white hover:text-jod-gold text-xs font-bold flex items-center justify-center gap-2.5 transition-all group"
            >
              <Compass className="w-4 h-4 text-jod-gold group-hover:rotate-45 transition-transform" />
              <span>Continue as Guest (Explore Collection)</span>
            </button>
            <p className="text-[10px] text-center text-jod-slate -mt-2">
              Guests can view all shoes and prices. Login is required only when ready to order.
            </p>

            {/* Quick Demo Credentials Assistant */}
            <div className="p-3.5 rounded-2xl glass-card border border-jod-border text-xs space-y-2">
              <p className="text-[10px] font-black uppercase text-jod-gold tracking-widest flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5" /> 1-Click Demo Credentials:
              </p>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setIdentifier('admin@jodshoes.com');
                    setPassword('password');
                  }}
                  className="p-2 rounded-xl bg-jod-surface/80 hover:bg-jod-surface text-left border border-jod-border/60 transition-colors"
                >
                  <p className="font-bold text-jod-gold">Admin Portal</p>
                  <p className="text-[10px] text-jod-slate truncate">admin@jodshoes.com</p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIdentifier('john@example.com');
                    setPassword('password');
                  }}
                  className="p-2 rounded-xl bg-jod-surface/80 hover:bg-jod-surface text-left border border-jod-border/60 transition-colors"
                >
                  <p className="font-bold text-white">Customer (Email)</p>
                  <p className="text-[10px] text-jod-slate truncate">john@example.com</p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIdentifier('+91 9876543210');
                    setPassword('password');
                  }}
                  className="p-2 rounded-xl bg-jod-surface/80 hover:bg-jod-surface text-left border border-jod-border/60 transition-colors col-span-2"
                >
                  <p className="font-bold text-emerald-400 flex items-center gap-1">
                    <Phone className="w-3 h-3" /> Customer (Phone Login)
                  </p>
                  <p className="text-[10px] text-jod-slate">+91 9876543210 / password</p>
                </button>
              </div>
            </div>

            {/* Footer: Signup Link */}
            <div className="pt-2 text-center text-xs text-jod-slate">
              Don't have an account yet?{' '}
              <Link to="/signup" className="text-jod-gold font-bold hover:underline">
                Create Account Now
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md glass-panel p-6 sm:p-8 rounded-3xl border border-jod-border shadow-2xl relative space-y-5 animate-scale-in">
            <button
              onClick={() => setShowForgotModal(false)}
              className="absolute top-5 right-5 text-jod-slate hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="badge-gold">ACCOUNT RECOVERY</span>
              <h3 className="font-display font-bold text-xl text-white">RESET YOUR PASSWORD</h3>
              <p className="text-xs text-jod-slate">
                Enter your registered Gmail, email address, or phone number to receive recovery instructions.
              </p>
            </div>

            {forgotSent ? (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="text-xs text-white font-bold">Recovery Instructions Sent!</p>
                <p className="text-[11px] text-slate-300">
                  Please check your inbox or SMS for <strong>{forgotEmail}</strong>.
                </p>
                <button
                  onClick={() => setShowForgotModal(false)}
                  className="btn-gold py-2 px-6 text-xs mt-3"
                >
                  Return to Sign In
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-jod-silver">Email or Mobile Number</label>
                  <input
                    type="text"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="Enter email or 10-digit mobile number"
                    className="form-input py-2.5 text-xs"
                  />
                </div>
                <button type="submit" className="w-full btn-gold py-3 text-xs font-bold">
                  Send Recovery Link / OTP
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
