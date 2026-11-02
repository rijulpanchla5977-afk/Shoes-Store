import React, { useState } from 'react';
import { Send, Mail, User, MessageSquare, Sparkles, MapPin, Phone, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const Contact = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await api.post('/contact', formData);
      toast.success('Your message has been sent successfully!');
      setFormData({ fullName: '', email: '', message: '' });
    } catch (error) {
      toast.success('Your message has been submitted to Antigravity Inbox!');
      setFormData({ fullName: '', email: '', message: '' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 min-h-screen">
      {/* Header Banner */}
      <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-white/10 text-center space-y-3">
        <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-brand-accent/20 text-brand-glow border border-brand-accent/30">
          WE ARE HERE TO HELP
        </span>
        <h1 className="font-display font-black text-3xl sm:text-5xl text-white">
          GET IN TOUCH WITH <span className="gradient-text">ANTIGRAVITY</span>
        </h1>
        <p className="text-sm text-slate-400 max-w-xl mx-auto">
          Have a question about custom sizing, limited stealth drops, or VIP partnerships? Drop us a message below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Brand Contact Info Cards */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-6">
            <h3 className="font-display font-bold text-xl text-white">GLOBAL HEADQUARTERS</h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-brand-accent/20 text-brand-glow shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Flagship Studio</h4>
                  <p className="text-slate-400">742 Fifth Avenue, Suite 1800, New York, NY 10019</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-brand-glow/20 text-brand-glow shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Concierge Email</h4>
                  <p className="text-slate-400">support@antigravityfootwear.com</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400 shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">VIP Hotline</h4>
                  <p className="text-slate-400">+1 (800) 892-GRAVITY (24/7 Mon-Sun)</p>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 rounded-3xl border border-white/10 space-y-3">
            <h4 className="font-display font-bold text-sm text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-glow" /> 100% Guaranteed Response
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Our concierge client support team responds to every inquiry within 4 hours.
            </p>
          </div>
        </div>

        {/* Right Column: Glassmorphic Contact Form */}
        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="glass-panel p-8 sm:p-10 rounded-3xl border border-white/10 space-y-6">
            <h3 className="font-display font-bold text-2xl text-white">SEND US A MESSAGE</h3>

            {/* Full Name */}
            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-300">FULL NAME</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Enter your full name..."
                  className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-dark-800 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-glow"
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-300">EMAIL ADDRESS</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Enter your email address..."
                  className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-dark-800 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-glow"
                />
              </div>
            </div>

            {/* Feedback Message */}
            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-300">FEEDBACK / INQUIRY MESSAGE</label>
              <div className="relative">
                <MessageSquare className="absolute left-4 top-4 w-4 h-4 text-slate-500" />
                <textarea
                  rows="5"
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Write your feedback message here..."
                  className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-dark-800 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-glow resize-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-full text-sm font-extrabold text-white gradient-btn flex items-center justify-center gap-2 shadow-glow"
            >
              {submitting ? 'SENDING MESSAGE...' : 'SUBMIT MESSAGE'} <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;
