import React from 'react';
import { Link } from 'react-router-dom';
import {
  Instagram, Facebook, Twitter, Youtube, Mail, Phone, MapPin,
  CreditCard, Shield, Truck, RefreshCw, ChevronRight,
} from 'lucide-react';

const Footer = () => {
  const categories = [
    { name: 'Men',      path: '/men' },
    { name: 'Women',    path: '/women' },
    { name: 'Kids',     path: '/kids' },
    { name: 'Premium',  path: '/premium' },
    { name: 'Sports',   path: '/sports' },
    { name: 'Running',  path: '/running' },
    { name: 'Sneakers', path: '/sneakers' },
    { name: 'Formal',   path: '/formal' },
  ];

  const quickLinks = [
    { name: 'About Us',        path: '/about' },
    { name: 'Contact',         path: '/contact' },
    { name: 'My Orders',       path: '/orders' },
    { name: 'My Profile',      path: '/profile' },
    { name: 'Wishlist',        path: '/wishlist' },
    { name: 'Shopping Cart',   path: '/cart' },
    { name: 'Admin Login',     path: '/admin/login' },
  ];

  const features = [
    { icon: <Truck className="w-5 h-5" />,       title: 'Free Delivery',    desc: 'On orders above ₹999' },
    { icon: <RefreshCw className="w-5 h-5" />,    title: 'Easy Returns',     desc: '30-day hassle-free returns' },
    { icon: <Shield className="w-5 h-5" />,       title: 'Secure Payments',  desc: '100% safe & encrypted' },
    { icon: <CreditCard className="w-5 h-5" />,   title: 'Multiple Payment', desc: 'UPI, Cards, COD & more' },
  ];

  return (
    <footer className="bg-jod-darker border-t border-jod-border mt-auto">
      {/* Features Strip */}
      <div className="border-b border-jod-border">
        <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-jod-gold/10 flex items-center justify-center text-jod-gold shrink-0">
                {f.icon}
              </div>
              <div>
                <h4 className="font-bold text-sm text-white">{f.title}</h4>
                <p className="text-xs text-jod-slate">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">

        {/* Brand */}
        <div className="space-y-5">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-jod-gold to-jod-gold-dark flex items-center justify-center">
                <span className="font-display font-black text-black text-xl">J</span>
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-display font-black text-xl tracking-[0.08em] gradient-gold">JOD</span>
                <span className="text-[0.55rem] font-semibold tracking-[0.25em] text-jod-slate uppercase">SHOES STORE</span>
              </div>
            </div>
            <p className="text-sm text-jod-slate leading-relaxed">
              Premium footwear for every step of your journey. Crafted for style,
              built for performance, designed for life.
            </p>
          </div>

          {/* Socials */}
          <div className="flex gap-3">
            {[Instagram, Facebook, Twitter, Youtube].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="w-9 h-9 rounded-xl bg-jod-surface border border-jod-border flex items-center justify-center text-jod-slate hover:text-jod-gold hover:border-jod-gold/40 transition-all"
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>

          {/* Newsletter */}
          <div>
            <p className="text-xs font-bold text-white uppercase tracking-widest mb-3">
              Newsletter
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Your email"
                className="form-input py-2.5 text-xs flex-1"
              />
              <button className="btn-gold py-2.5 px-4 text-xs shrink-0">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div>
          <h3 className="font-bold text-sm text-white uppercase tracking-widest mb-6">Categories</h3>
          <ul className="space-y-3">
            {categories.map((c) => (
              <li key={c.name}>
                <Link
                  to={c.path}
                  className="flex items-center gap-2 text-sm text-jod-slate hover:text-jod-gold transition-colors group"
                >
                  <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-jod-gold" />
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="font-bold text-sm text-white uppercase tracking-widest mb-6">Quick Links</h3>
          <ul className="space-y-3">
            {quickLinks.map((l) => (
              <li key={l.name}>
                <Link
                  to={l.path}
                  className="flex items-center gap-2 text-sm text-jod-slate hover:text-jod-gold transition-colors group"
                >
                  <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-jod-gold" />
                  {l.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="font-bold text-sm text-white uppercase tracking-widest mb-6">Contact Us</h3>
          <ul className="space-y-4">
            <li className="flex items-start gap-3 text-sm text-jod-slate">
              <MapPin className="w-4 h-4 mt-0.5 text-jod-gold shrink-0" />
              <span>JOD Flagship Store, MG Road, Bangalore – 560001, India</span>
            </li>
            <li className="flex items-center gap-3 text-sm text-jod-slate">
              <Phone className="w-4 h-4 text-jod-gold shrink-0" />
              <a href="tel:+919876543210" className="hover:text-jod-gold transition-colors">
                +91 98765 43210
              </a>
            </li>
            <li className="flex items-center gap-3 text-sm text-jod-slate">
              <Mail className="w-4 h-4 text-jod-gold shrink-0" />
              <a href="mailto:support@jodshoes.com" className="hover:text-jod-gold transition-colors">
                support@jodshoes.com
              </a>
            </li>
          </ul>

          {/* Store Hours */}
          <div className="mt-6 p-4 rounded-xl bg-jod-surface border border-jod-border">
            <p className="text-xs font-bold text-white mb-2">Store Hours</p>
            <p className="text-xs text-jod-slate">Mon – Sat: 10:00 AM – 9:00 PM</p>
            <p className="text-xs text-jod-slate">Sunday: 11:00 AM – 7:00 PM</p>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-jod-border">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-jod-slate text-center sm:text-left">
            © {new Date().getFullYear()} <span className="text-jod-gold font-semibold">JOD Shoes Store</span>. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a href="#" className="text-xs text-jod-slate hover:text-jod-gold transition-colors">Privacy Policy</a>
            <a href="#" className="text-xs text-jod-slate hover:text-jod-gold transition-colors">Terms of Service</a>
            <a href="#" className="text-xs text-jod-slate hover:text-jod-gold transition-colors">Sitemap</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
