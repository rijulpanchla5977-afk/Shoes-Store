import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Star } from 'lucide-react';

const Hero = ({ onExploreClick }) => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1920&q=90"
          alt="JOD Hero Shoe"
          className="w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-jod-dark via-jod-dark/80 to-jod-dark/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-jod-dark via-transparent to-transparent" />

        {/* Ambient glow */}
        <div className="absolute top-1/3 right-1/4 w-96 h-96 rounded-full bg-jod-gold/5 blur-3xl animate-float" />
        <div className="absolute bottom-1/4 left-1/3 w-64 h-64 rounded-full bg-jod-gold/8 blur-2xl animate-float" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
        <div className="max-w-3xl">

          {/* Pre-heading badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex items-center gap-3 mb-8"
          >
            <span className="section-badge flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" />
              NEW COLLECTION 2026
            </span>
            <div className="flex items-center gap-1 text-jod-gold">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-current" />)}
              <span className="text-xs text-jod-slate ml-1">4.9 · 10,000+ Reviews</span>
            </div>
          </motion.div>

          {/* Main Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="font-display font-black text-5xl sm:text-7xl xl:text-8xl text-white leading-[0.9] mb-6"
          >
            STEP INTO
            <br />
            <span className="gradient-gold">LUXURY.</span>
            <br />
            <span className="text-white/80 text-4xl sm:text-5xl xl:text-6xl font-bold">Walk in Style.</span>
          </motion.h1>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="text-lg sm:text-xl text-jod-silver leading-relaxed mb-10 max-w-xl"
          >
            Premium footwear crafted for every occasion. From power boardrooms to
            weekend adventures — JOD Shoes Store elevates every step you take.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="flex flex-wrap gap-4"
          >
            <Link
              to="/products"
              className="btn-gold flex items-center gap-2 text-sm"
            >
              Shop Now <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              onClick={onExploreClick}
              className="btn-outline-gold text-sm flex items-center gap-2"
            >
              Explore Collection
            </button>
          </motion.div>

          {/* Trust Indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="flex flex-wrap gap-8 mt-14 pt-8 border-t border-jod-border/50"
          >
            {[
              { value: '10K+',  label: 'Happy Customers' },
              { value: '500+',  label: 'Premium Styles' },
              { value: '99%',   label: 'Satisfaction Rate' },
              { value: '₹0',    label: 'Delivery Above ₹999' },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-black gradient-gold">{stat.value}</p>
                <p className="text-xs text-jod-slate font-medium">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
        <div className="w-6 h-9 rounded-full border-2 border-jod-gold/40 flex items-start justify-center pt-2">
          <div className="w-1 h-2 bg-jod-gold rounded-full animate-float" />
        </div>
        <span className="text-[10px] font-bold tracking-widest text-jod-slate uppercase">Scroll</span>
      </div>
    </section>
  );
};

export default Hero;
