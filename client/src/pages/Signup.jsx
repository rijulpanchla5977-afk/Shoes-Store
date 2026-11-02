import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Compass,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Signup = () => {
  const { register, continueAsGuest, loading } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    termsAccepted: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Password strength calculation
  const getPasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, text: 'Empty', color: 'bg-slate-700' };
    let score = 0;
    if (pwd.length >= 6) score += 1;
    if (pwd.length >= 10) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    if (score <= 2) return { score: 1, text: 'Weak', color: 'bg-red-500', width: '33%' };
    if (score <= 4) return { score: 2, text: 'Medium', color: 'bg-amber-400', width: '66%' };
    return { score: 3, text: 'Strong', color: 'bg-emerald-400', width: '100%' };
  };

  const strength = getPasswordStrength(formData.password);

  const handleGuestExplore = () => {
    continueAsGuest();
    navigate('/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    // Validations
    if (formData.name.trim().length < 2) {
      setErrorMessage('Full name must be at least 2 characters long.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setErrorMessage('Please provide a valid Gmail or email address (e.g., yourname@gmail.com).');
      return;
    }

    if (formData.phone.trim() && formData.phone.trim().replace(/\D/g, '').length < 8) {
      setErrorMessage('Please enter a valid mobile phone number.');
      return;
    }

    if (formData.password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify both fields.');
      return;
    }

    if (!formData.termsAccepted) {
      setErrorMessage('Please accept the Terms of Service and Privacy Policy to continue.');
      return;
    }

    const res = await register({
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
      phone: formData.phone.trim(),
    });

    if (res.success) {
      navigate('/', { replace: true });
    } else {
      setErrorMessage(res.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="pt-24 pb-20 min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-0 glass-panel rounded-3xl border border-jod-border overflow-hidden shadow-2xl">
        
        {/* Left Column: Brand Lifestyle Showcase */}
        <div className="lg:col-span-5 relative bg-gradient-to-br from-jod-surface via-jod-dark to-black p-8 sm:p-12 flex flex-col justify-between overflow-hidden border-b lg:border-b-0 lg:border-r border-jod-border">
          {/* Ambient Glows */}
          <div className="absolute -top-24 -left-24 w-72 h-72 bg-jod-gold/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Top Brand Identity */}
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
              Join the Elite Collective of Modern Sneaker Culture
            </p>
          </div>

          {/* Centerpiece Shoe Showcase */}
          <div className="relative z-10 my-8 flex flex-col items-center">
            <div className="relative w-64 h-64 sm:w-72 sm:h-72">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-jod-gold/20 via-transparent to-white/10 blur-xl animate-pulse" />
              <img
                src="https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80"
                alt="JOD Celestial Luxury Shoe"
                className="w-full h-full object-contain filter drop-shadow-[0_20px_35px_rgba(212,175,55,0.25)] hover:scale-105 transition-transform duration-500"
              />
            </div>

            {/* VIP Perks Card */}
            <div className="mt-4 p-4 rounded-2xl glass-card border border-jod-border/60 w-full max-w-xs space-y-2">
              <p className="text-[11px] font-black uppercase text-jod-gold tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Exclusive Member Perks:
              </p>
              <ul className="text-[10px] text-slate-300 space-y-1">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3 h-3 text-jod-gold" /> Free express delivery to your saved address
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3 h-3 text-jod-gold" /> Any Gmail & phone number registered instantly
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3 h-3 text-jod-gold" /> Live order tracking & multiple payment methods
                </li>
              </ul>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="relative z-10 pt-4 border-t border-jod-border/40 grid grid-cols-2 gap-3 text-[11px] text-jod-slate">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-jod-gold shrink-0" />
              <span>100% Genuine Shoes</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>30-Day Free Returns</span>
            </div>
          </div>
        </div>

        {/* Right Column: Sign Up Form */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center bg-jod-dark/95">
          <div className="max-w-md mx-auto w-full space-y-5">
            
            {/* Header */}
            <div>
              <span className="badge-gold">NEW REGISTRATION</span>
              <h1 className="font-display font-black text-3xl sm:text-4xl text-white mt-2">
                CREATE <span className="gradient-gold">ACCOUNT</span>
              </h1>
              <p className="text-xs sm:text-sm text-jod-slate mt-1.5">
                Sign up with any Gmail address and mobile phone number to enable instant checkout.
              </p>
            </div>

            {/* Error Message Banner */}
            {errorMessage && (
              <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-start gap-3 animate-fade-in">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div className="flex-1 text-xs text-red-300 font-medium">{errorMessage}</div>
              </div>
            )}

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              
              {/* Full Name */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-jod-silver uppercase tracking-wider">
                  Full Name <span className="text-jod-gold">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-jod-slate" />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. John Doe"
                    className="form-input pl-11 pr-4 py-2.5 text-sm rounded-2xl"
                  />
                </div>
              </div>

              {/* Grid: Gmail/Email + Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Email Field */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-jod-silver uppercase tracking-wider">
                    Gmail / Email <span className="text-jod-gold">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-jod-slate" />
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="name@gmail.com"
                      className="form-input pl-10 pr-3 py-2.5 text-xs rounded-2xl"
                    />
                  </div>
                </div>

                {/* Mobile Phone Field */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-jod-silver uppercase tracking-wider">
                    Phone Number <span className="text-jod-gold">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-jod-slate" />
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="e.g. +91 9876543210"
                      className="form-input pl-10 pr-3 py-2.5 text-xs rounded-2xl"
                    />
                  </div>
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-jod-silver uppercase tracking-wider">
                  Password <span className="text-jod-gold">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-jod-slate" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Create account password"
                    className="form-input pl-11 pr-11 py-2.5 text-sm rounded-2xl"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-jod-slate hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {/* Strength Meter */}
                {formData.password && (
                  <div className="space-y-1 pt-1">
                    <div className="h-1.5 w-full bg-jod-surface rounded-full overflow-hidden">
                      <div
                        className={`h-full ${strength.color} transition-all duration-300`}
                        style={{ width: strength.width }}
                      />
                    </div>
                    <p className="text-[10px] text-jod-slate flex justify-between">
                      <span>Strength: {strength.text}</span>
                      <span>Min 6 characters</span>
                    </p>
                  </div>
                )}
              </div>

              {/* Confirm Password Field */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-jod-silver uppercase tracking-wider">
                  Confirm Password <span className="text-jod-gold">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-jod-slate" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    placeholder="Repeat password"
                    className="form-input pl-11 pr-11 py-2.5 text-sm rounded-2xl"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-jod-slate hover:text-white"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Terms Accepted */}
              <label className="flex items-start gap-2.5 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={formData.termsAccepted}
                  onChange={(e) => setFormData({ ...formData, termsAccepted: e.target.checked })}
                  className="w-4 h-4 mt-0.5 rounded border-jod-border bg-jod-surface text-jod-gold accent-jod-gold"
                />
                <span className="text-[11px] text-jod-slate leading-tight">
                  I accept the <a href="#terms" className="text-jod-gold underline">Terms of Service</a> & <a href="#privacy" className="text-jod-gold underline">Privacy Policy</a>.
                </span>
              </label>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-gold py-3.5 text-sm font-extrabold flex items-center justify-center gap-2 shadow-jod-gold hover:shadow-jod-gold-lg transition-all rounded-2xl disabled:opacity-50 mt-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <>
                    <span>Create Account & Start Shopping</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Guest Browsing Option */}
            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-jod-border/60"></div>
              <span className="flex-shrink mx-3 text-[10px] font-bold uppercase tracking-wider text-jod-slate">
                OR
              </span>
              <div className="flex-grow border-t border-jod-border/60"></div>
            </div>

            <button
              type="button"
              onClick={handleGuestExplore}
              className="w-full py-2.5 px-4 rounded-2xl glass-card border border-white/10 hover:border-jod-gold/50 text-white hover:text-jod-gold text-xs font-bold flex items-center justify-center gap-2 transition-all"
            >
              <Compass className="w-4 h-4 text-jod-gold" />
              <span>Browse Store as Guest First</span>
            </button>

            {/* Footer: Signin Link */}
            <div className="pt-1 text-center text-xs text-jod-slate">
              Already have an account?{' '}
              <Link to="/login" className="text-jod-gold font-bold hover:underline">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
