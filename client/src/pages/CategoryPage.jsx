import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Search, Filter } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useProducts } from '../context/ProductContext';
import sampleProducts from '../data/sampleProducts';

const CategoryPage = () => {
  const { cat } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { products } = useProducts();

  const [activeCategory, setActiveCategory] = useState(cat || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [priceRange, setPriceRange] = useState(50000);

  // Sync category from URL param or location path
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const q = queryParams.get('q');
    if (q) {
      setSearchQuery(q);
    }

    if (cat) {
      setActiveCategory(cat.toLowerCase());
    } else {
      // Check if path is e.g. /men, /women, /kids, /premium, /sports, /sneakers, /formal, /casual, /running
      const pathSeg = location.pathname.replace(/^\//, '').split('/')[0].toLowerCase();
      if (['men', 'women', 'kids', 'children', 'premium', 'sports', 'sneakers', 'formal', 'casual', 'running'].includes(pathSeg)) {
        setActiveCategory(pathSeg);
      } else {
        setActiveCategory('all');
      }
    }
  }, [cat, location.pathname, location.search]);

  const allSourceProducts = products && products.length > 0 ? products : sampleProducts;

  // Extract unique brands list dynamically
  const uniqueBrands = ['all', ...Array.from(new Set(allSourceProducts.map((p) => p.brand_name || p.brand).filter(Boolean))).sort()];

  // Filter products according to category, search query, brand, price range & sorting
  const filteredProducts = allSourceProducts
    .filter((product) => {
      // Category filter
      if (activeCategory && activeCategory !== 'all') {
        const catKey = activeCategory.toLowerCase();
        const pCat = (product.category_slug || product.category_name || product.category || '').toLowerCase();
        const tags = Array.isArray(product.tags) ? product.tags.map((t) => t.toLowerCase()) : [];
        const pName = (product.name || '').toLowerCase();
        
        let match = false;
        if (catKey === 'men') {
          match = (pCat.includes('men') && !pCat.includes('women')) || product.gender === 'men' || tags.includes('men');
        } else if (catKey === 'women') {
          match = pCat.includes('women') || product.gender === 'women' || tags.includes('women');
        } else if (catKey === 'kids' || catKey === 'children') {
          match = pCat.includes('kid') || pCat.includes('child') || product.gender === 'kids' || tags.includes('kids') || tags.includes('children');
        } else if (catKey === 'premium') {
          match = pCat.includes('premium') || Boolean(product.is_premium) || Boolean(product.isPremium) || tags.includes('premium');
        } else if (catKey === 'sports') {
          match = pCat.includes('sport') || tags.includes('sports') || pCat.includes('run');
        } else if (catKey === 'sneakers') {
          match = pCat.includes('sneaker') || tags.includes('sneakers') || pName.includes('sneaker') || pName.includes('dunk') || pName.includes('jordan') || pName.includes('samba');
        } else if (catKey === 'running') {
          match = pCat.includes('running') || tags.includes('running') || pName.includes('run') || pName.includes('boost') || pName.includes('vaporfly') || pName.includes('nitro') || pName.includes('fresh foam') || pName.includes('superblast');
        } else if (catKey === 'formal') {
          match = pCat.includes('formal') || tags.includes('formal') || /brogue|oxford|derby|stiletto|pump|monk|loafer/i.test(pName);
        } else if (catKey === 'casual') {
          match = pCat.includes('casual') || tags.includes('casual') || /boot|slip-on|samba|stan smith|converse|martens|desert|gowalk/i.test(pName);
        } else {
          match = pCat.includes(catKey) || tags.includes(catKey);
        }

        if (!match) return false;
      }

      // Brand filter
      if (selectedBrand !== 'all') {
        const brandName = (product.brand_name || product.brand || '').toLowerCase();
        if (brandName !== selectedBrand.toLowerCase()) return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const name = (product.name || '').toLowerCase();
        const brand = (product.brand_name || product.brand || '').toLowerCase();
        const category = (product.category_name || product.category || '').toLowerCase();
        const desc = (product.description || '').toLowerCase();
        const price = String(product.price || '');
        if (!name.includes(q) && !brand.includes(q) && !category.includes(q) && !desc.includes(q) && !price.includes(q)) {
          return false;
        }
      }

      // Price filter
      const effectivePrice = product.discounted_price ??
        (product.discount_pct > 0
          ? product.price * (1 - product.discount_pct / 100)
          : (product.discount > 0 ? product.price * (1 - product.discount / 100) : product.price));
      if (effectivePrice > priceRange) return false;

      return true;
    })
    .sort((a, b) => {
      const priceA = a.discounted_price || a.price || 0;
      const priceB = b.discounted_price || b.price || 0;
      if (sortBy === 'price-low-high') return priceA - priceB;
      if (sortBy === 'price-high-low') return priceB - priceA;
      if (sortBy === 'ratings') return (b.avg_rating || b.ratings || 0) - (a.avg_rating || a.ratings || 0);
      if (sortBy === 'discount') return (b.discount_pct || b.discount || 0) - (a.discount_pct || a.discount || 0);
      return 0; // Newest
    });

  const handleCategoryTab = (categoryKey) => {
    setActiveCategory(categoryKey);
    navigate(categoryKey === 'all' ? '/category/all' : `/${categoryKey}`);
  };

  const getTitle = () => {
    if (activeCategory === 'men') return 'MEN SHOES COLLECTION';
    if (activeCategory === 'women') return 'WOMEN SHOES COLLECTION';
    if (activeCategory === 'kids' || activeCategory === 'children') return 'KIDS SHOES COLLECTION';
    if (activeCategory === 'premium') return 'PREMIUM LUXURY DROPS';
    if (activeCategory === 'sports') return 'HIGH PERFORMANCE SPORTS';
    if (activeCategory === 'sneakers') return 'STREETWEAR & SNEAKERS';
    if (activeCategory === 'running') return 'RUNNING & ATHLETIC';
    if (activeCategory === 'formal') return 'FORMAL & DRESS SHOES';
    if (activeCategory === 'casual') return 'CASUAL & LIFESTYLE';
    return 'ALL LUXURY SHOES';
  };

  return (
    <div className="pt-28 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 min-h-screen">
      {/* Page Banner Header */}
      <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-white/10 relative overflow-hidden text-center space-y-4">
        <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-brand-accent/20 text-brand-glow border border-brand-accent/30">
          CATALOG
        </span>
        <h1 className="font-display font-black text-3xl sm:text-5xl text-white">
          {getTitle()}
        </h1>
        <p className="text-sm text-slate-400 max-w-xl mx-auto">
          Explore world-class performance and luxury footwear engineered for unparalleled comfort and modern design.
        </p>

        {/* Category Tabs Selector */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          {[
            { key: 'all', label: 'All Shoes' },
            { key: 'men', label: 'Men' },
            { key: 'women', label: 'Women' },
            { key: 'kids', label: 'Kids' },
            { key: 'premium', label: 'Premium' },
            { key: 'sports', label: 'Sports' },
            { key: 'sneakers', label: 'Sneakers' },
            { key: 'running', label: 'Running' },
            { key: 'formal', label: 'Formal' },
            { key: 'casual', label: 'Casual' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => handleCategoryTab(tab.key)}
              className={`px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all ${
                activeCategory === tab.key
                  ? 'gradient-btn text-white shadow-glow scale-105'
                  : 'glass-card text-slate-400 hover:text-white border border-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Smart Search & Filter Control Bar */}
      <div className="glass-panel p-6 rounded-3xl border border-white/10 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        {/* Smart Search Field */}
        <div className="relative md:col-span-2">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Brand, Name, Category, or Price..."
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-dark-800 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-glow"
          />
        </div>

        {/* Brand Filter */}
        <div>
          <select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl bg-dark-800 border border-white/10 text-sm text-white focus:outline-none focus:border-brand-glow"
          >
            {uniqueBrands.map((b) => (
              <option key={b} value={b}>
                {b === 'all' ? 'All Brands' : b}
              </option>
            ))}
          </select>
        </div>

        {/* Sorting Dropdown */}
        <div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl bg-dark-800 border border-white/10 text-sm text-white focus:outline-none focus:border-brand-glow"
          >
            <option value="newest">Sort By: Newest Arrivals</option>
            <option value="price-low-high">Price: Low to High</option>
            <option value="price-high-low">Price: High to Low</option>
            <option value="ratings">Highest Customer Ratings</option>
            <option value="discount">Biggest Discount %</option>
          </select>
        </div>
      </div>

      {/* Results Header & Counter */}
      <div className="flex items-center justify-between px-2 text-xs text-slate-400">
        <span>
          Showing <strong className="text-white font-extrabold">{filteredProducts.length}</strong> products
        </span>
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="text-brand-glow hover:underline"
          >
            Clear Search Query
          </button>
        )}
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="glass-card p-16 rounded-3xl text-center space-y-4 border border-white/10">
          <Filter className="w-12 h-12 text-slate-500 mx-auto" />
          <h3 className="font-display font-bold text-xl text-white">No products found matching your criteria</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Try adjusting your search query, brand filter, or selecting a different category.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedBrand('all');
              setActiveCategory('all');
            }}
            className="px-6 py-2.5 rounded-full text-xs font-bold text-white gradient-btn shadow-glow"
          >
            RESET ALL FILTERS
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product._id || product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default CategoryPage;
