import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Shield, Star, Award, Zap, RefreshCw, CheckCircle2 } from 'lucide-react';
import Hero from '../components/Hero';
import ProductCard from '../components/ProductCard';
import { useProducts } from '../context/ProductContext';
import sampleProducts from '../data/sampleProducts';

const Home = () => {
  const { products, loading } = useProducts();
  const productSectionRef = useRef(null);

  const displayProducts = products && products.length > 0 ? products : sampleProducts;

  const featuredProducts = displayProducts
    .filter((p) => p.isFeatured || p.is_featured)
    .slice(0, 4);
  const trendingProducts = displayProducts
    .filter((p) => p.isTrending || p.is_trending || p.ratings >= 4.8 || p.avg_rating >= 4.8)
    .slice(0, 4);
  const latestProducts = displayProducts.slice(0, 4);

  const scrollToProducts = () => {
    productSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const categoryCards = [
    {
      title: 'Men Shoes',
      subtitle: 'Engineered Agility & Carbon Soles',
      category: 'men',
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      badge: 'EXPLORE MEN',
    },
    {
      title: 'Women Shoes',
      subtitle: 'Sculpted Elegance & Cloud Cushioning',
      category: 'women',
      image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80',
      badge: 'EXPLORE WOMEN',
    },
    {
      title: 'Children Shoes',
      subtitle: 'High-Flex Durability & Impact Support',
      category: 'children',
      image: 'https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=800&q=80',
      badge: 'EXPLORE CHILDREN',
    },
  ];

  const testimonials = [
    {
      name: 'Marcus Sterling',
      role: 'Fashion Director & Sneaker Collector',
      comment: 'Antigravity has completely re-defined what luxury footwear means. The nitrogen foam soles feel like stepping on clouds, and the glassmorphic aesthetic gets attention everywhere.',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    },
    {
      name: 'Elena Rostova',
      role: 'High-Fashion Stylist',
      comment: 'The craftsmanship, precision stitching, and metallic accents are on par with Paris runway standards. My go-to brand for high-impact urban outfits.',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
    },
    {
      name: 'David Vance',
      role: 'Marathon Runner & Architect',
      comment: 'Unbelievable energy return. The carbon propulsion plate gives an instant boost while maintaining incredible balance and zero drag.',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    },
  ];

  return (
    <div className="space-y-24 pb-12">
      {/* Hero Section */}
      <Hero onExploreClick={scrollToProducts} />

      {/* Categories Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-brand-accent/20 text-brand-glow border border-brand-accent/30">
            CURATED CATEGORIES
          </span>
          <h2 className="font-display font-black text-3xl sm:text-5xl text-white">
            EXPLORE BY <span className="gradient-text">CATEGORY</span>
          </h2>
          <p className="text-sm text-slate-400">
            Precision footwear tailored for every dimension of modern movement and high lifestyle.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {categoryCards.map((cat, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -8 }}
              className="glass-card rounded-3xl overflow-hidden group relative border border-white/10 flex flex-col h-96"
            >
              <img
                src={cat.image}
                alt={cat.title}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-dark-900/50 to-transparent opacity-90 group-hover:opacity-75 transition-opacity" />

              <div className="relative z-10 p-8 flex flex-col justify-end h-full">
                <span className="text-xs uppercase font-extrabold tracking-widest text-brand-glow mb-1">
                  {cat.badge}
                </span>
                <h3 className="font-display font-black text-2xl text-white mb-2">{cat.title}</h3>
                <p className="text-xs text-slate-300 mb-6">{cat.subtitle}</p>

                <Link
                  to={`/category/${cat.category}`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs font-extrabold text-white gradient-btn shadow-glow w-fit"
                >
                  SHOP {cat.title.toUpperCase()} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Products Section */}
      <section id="featured-products" ref={productSectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-brand-glow/20 text-brand-glow border border-brand-glow/30">
              FEATURED DROPS
            </span>
            <h2 className="font-display font-black text-3xl sm:text-5xl text-white mt-3">
              FLAGSHIP <span className="gradient-text">COLLECTION</span>
            </h2>
          </div>
          <Link
            to="/category/men"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-300 hover:text-brand-glow transition-colors"
          >
            VIEW ALL PRODUCTS <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product._id || product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Brand Story Section */}
      <section id="brand-story" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="glass-panel rounded-3xl p-8 sm:p-14 border border-white/10 relative overflow-hidden grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-brand-accent/20 text-brand-glow border border-brand-accent/30">
              BRAND CRAFTSMANSHIP
            </span>
            <h2 className="font-display font-black text-3xl sm:text-5xl text-white leading-tight">
              DESIGNED TO DEFY <br />
              <span className="gradient-text">GRAVITATIONAL LIMITS</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-light">
              At Antigravity, we fuse aerospace-grade materials with haute-couture street styling. Each silhouette undergoes over 120 precision engineering steps, featuring responsive nitrogen foam midsoles and ultralight carbon frames.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-brand-accent/20 text-brand-glow shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">Nitrogen Cushioning</h4>
                  <p className="text-xs text-slate-400">85% Energy return on impact</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-brand-glow/20 text-brand-glow shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">Carbon Plate Support</h4>
                  <p className="text-xs text-slate-400">Maximized forward spring</p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative rounded-3xl overflow-hidden aspect-video lg:aspect-square bg-dark-900 border border-white/10 shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=80"
              alt="Antigravity Craftsmanship"
              className="w-full h-full object-cover filter contrast-125 hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-transparent to-transparent opacity-80" />
            <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl glass-card border border-white/10">
              <p className="text-xs font-bold text-white">"Antigravity Stealth Edition 2026"</p>
              <p className="text-[11px] text-slate-400">Hand-assembled in limited production runs.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Shoes Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-brand-pink/20 text-brand-pink border border-brand-pink/30">
            HOT RELEASES
          </span>
          <h2 className="font-display font-black text-3xl sm:text-5xl text-white">
            TRENDING <span className="gradient-text-cyan">FOOTWEAR</span>
          </h2>
          <p className="text-sm text-slate-400">
            Top-rated silhouettes demand by global sneakerheads and athlete icons.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trendingProducts.map((product) => (
            <ProductCard key={product._id || product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Customer Reviews Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-amber-500/20 text-amber-400 border border-amber-500/30">
            CLIENT FEEDBACK
          </span>
          <h2 className="font-display font-black text-3xl sm:text-4xl text-white">
            TESTIMONIALS FROM <span className="gradient-text">OUR COMMUNITY</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, idx) => (
            <div key={idx} className="glass-card p-8 rounded-3xl border border-white/10 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="flex text-amber-400">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-slate-300 italic leading-relaxed">"{t.comment}"</p>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <h4 className="font-bold text-sm text-white">{t.name}</h4>
                  <p className="text-xs text-slate-400">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
