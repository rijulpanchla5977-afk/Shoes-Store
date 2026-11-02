import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Star, ShoppingBag, Heart, ShieldCheck, Truck, RotateCcw, Check, Sparkles, Zap, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useProducts } from '../context/ProductContext';
import sampleProducts from '../data/sampleProducts';
import BuyNowModal from '../components/BuyNowModal';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products } = useProducts();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isBuyNowOpen, setIsBuyNowOpen] = useState(false);

  const allProducts = products && products.length > 0 ? products : sampleProducts;
  const product =
    allProducts.find(
      (p) =>
        String(p._id) === String(id) ||
        String(p.id) === String(id) ||
        p.slug === id
    ) || allProducts[0];

  useEffect(() => {
    if (product) {
      setSelectedImage(product.primary_image || product.image);
      const defaultSize = (product.sizes || product.availableSizes)?.[0] || '9';
      setSelectedSize(defaultSize);
    }
    window.scrollTo(0, 0);
  }, [id, product]);

  if (!product) {
    return (
      <div className="pt-32 pb-16 text-center text-white">
        <h2>Loading luxury shoe details...</h2>
      </div>
    );
  }

  const isWishlisted = isInWishlist(product._id || product.id);
  const price = Number(product.price);
  const discount = Number(product.discount || 0);
  const discountedPrice = discount > 0 ? price * (1 - discount / 100) : price;

  // Alternate angle image gallery mock
  const mainImg = product.primary_image || product.image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80';
  const galleryImages = [
    mainImg,
    'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=800&q=80',
  ];

  const handleBuyNow = () => {
    setIsBuyNowOpen(true);
  };

  return (
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 min-h-screen">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> BACK TO COLLECTION
      </button>

      {/* Main Grid: Left Gallery + Right Product Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Column: Image Gallery View */}
        <div className="lg:col-span-7 space-y-4">
          <div className="glass-panel p-4 rounded-3xl border border-white/10 relative overflow-hidden bg-dark-900 aspect-square flex items-center justify-center group">
            <img
              src={selectedImage}
              alt={product.name}
              className="w-full h-full object-cover object-center rounded-2xl group-hover:scale-105 transition-transform duration-500"
            />
            {discount > 0 && (
              <span className="absolute top-6 left-6 px-4 py-1.5 rounded-full text-xs font-black bg-rose-500 text-white shadow-lg">
                SAVE {discount}%
              </span>
            )}
          </div>

          {/* Gallery Thumbnails Selector */}
          <div className="grid grid-cols-4 gap-4">
            {galleryImages.map((imgUrl, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImage(imgUrl)}
                className={`rounded-2xl overflow-hidden aspect-square border-2 transition-all ${
                  selectedImage === imgUrl ? 'border-brand-glow scale-95 shadow-glow' : 'border-white/10 opacity-60 hover:opacity-100'
                }`}
              >
                <img src={imgUrl} alt="Thumbnail" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: Amazon/Nike Luxury Details */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-extrabold uppercase tracking-widest text-brand-glow px-3 py-1 rounded-full bg-brand-glow/10 border border-brand-glow/30">
                {product.brand}
              </span>
              <span className="text-slate-400 font-semibold">{product.category}</span>
            </div>

            <h1 className="font-display font-black text-3xl sm:text-4xl text-white leading-tight mt-2">
              {product.name}
            </h1>

            {/* Ratings & Customer Reviews */}
            <div className="flex items-center gap-2 mt-3 text-sm">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <span className="font-extrabold text-white">{product.ratings || 4.8}</span>
              <span className="text-slate-400">({product.numReviews || 24} Verified Reviews)</span>
            </div>
          </div>

          {/* Pricing Box */}
          <div className="glass-card p-5 rounded-2xl border border-white/10 flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">LIMITED TIME PRICE</p>
              <div className="flex items-baseline gap-3 mt-1">
                <span className="font-display font-black text-3xl text-white">${discountedPrice.toFixed(0)}</span>
                {discount > 0 && (
                  <span className="text-sm text-slate-500 line-through">${price.toFixed(0)}</span>
                )}
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              IN STOCK ({product.stock} SKUs)
            </span>
          </div>

          {/* Description */}
          <p className="text-sm text-slate-300 leading-relaxed font-light">
            {product.description}
          </p>

          {/* Available Sizes Selector */}
          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-white uppercase tracking-wider">SELECT SIZE (US)</span>
              <a href="#size-guide" className="text-brand-glow hover:underline">Size Guide</a>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {(product.availableSizes || [6, 7, 8, 9, 10, 11, 12]).map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`py-3 rounded-xl text-xs font-bold transition-all border ${
                    selectedSize === size
                      ? 'gradient-btn text-white shadow-glow border-transparent'
                      : 'glass-card text-slate-300 hover:text-white border-white/10'
                  }`}
                >
                  US {size}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons: Add To Cart, Buy Now, Wishlist */}
          <div className="space-y-3 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => addToCart(product, selectedSize, '', quantity)}
                className="w-full py-4 rounded-full text-sm font-extrabold text-white glass-card border border-brand-accent/50 hover:border-brand-glow flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4 text-brand-glow" /> ADD TO CART
              </button>

              <button
                onClick={handleBuyNow}
                className="w-full py-4 rounded-full text-sm font-extrabold text-white gradient-btn flex items-center justify-center gap-2 shadow-glow"
              >
                <Zap className="w-4 h-4 fill-current" /> BUY NOW
              </button>
            </div>

            <button
              onClick={() => toggleWishlist(product)}
              className={`w-full py-3 rounded-full text-xs font-bold flex items-center justify-center gap-2 border transition-all ${
                isWishlisted
                  ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                  : 'glass-card text-slate-400 hover:text-white border-white/10'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current text-rose-500' : ''}`} />
              {isWishlisted ? 'SAVED TO WISHLIST' : 'ADD TO WISHLIST'}
            </button>
          </div>

          {/* Delivery & Protection Information */}
          <div className="space-y-3 pt-4 border-t border-white/10 text-xs">
            <div className="flex items-center gap-3 text-slate-300">
              <Truck className="w-4 h-4 text-brand-glow shrink-0" />
              <span><strong>Free Express Delivery</strong>: Delivered in 2-4 business days.</span>
            </div>
            <div className="flex items-center gap-3 text-slate-300">
              <RotateCcw className="w-4 h-4 text-brand-accent shrink-0" />
              <span><strong>30-Day Hassle-Free Returns</strong>: Full refund policy.</span>
            </div>
            <div className="flex items-center gap-3 text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span><strong>100% Verified Authentic</strong>: Serialized holographic brand tag.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Specifications & Features Tabs */}
      <div className="glass-panel p-8 rounded-3xl border border-white/10 space-y-6">
        <h3 className="font-display font-black text-2xl text-white">TECHNICAL SPECIFICATIONS</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-4 rounded-2xl glass-card border border-white/5 space-y-1">
            <span className="text-[10px] font-extrabold uppercase text-slate-400">UPPER MATERIAL</span>
            <p className="text-xs font-bold text-white">
              {product.specifications?.upper || 'Engineered PrimeKnit & Carbon Weave'}
            </p>
          </div>
          <div className="p-4 rounded-2xl glass-card border border-white/5 space-y-1">
            <span className="text-[10px] font-extrabold uppercase text-slate-400">MIDSOLE & SOLE</span>
            <p className="text-xs font-bold text-white">
              {product.specifications?.sole || 'Nitrogen-Infused Foam & Rubber Outsole'}
            </p>
          </div>
          <div className="p-4 rounded-2xl glass-card border border-white/5 space-y-1">
            <span className="text-[10px] font-extrabold uppercase text-slate-400">AVERAGE WEIGHT</span>
            <p className="text-xs font-bold text-white">
              {product.specifications?.weight || '295g (Size 9)'}
            </p>
          </div>
          <div className="p-4 rounded-2xl glass-card border border-white/5 space-y-1">
            <span className="text-[10px] font-extrabold uppercase text-slate-400">CLOSURE TYPE</span>
            <p className="text-xs font-bold text-white">
              {product.specifications?.closure || 'Lace-Up System'}
            </p>
          </div>
        </div>
      </div>

      {/* Buy Now Payment Simulation Modal */}
      <BuyNowModal
        isOpen={isBuyNowOpen}
        onClose={() => setIsBuyNowOpen(false)}
        buyNowItem={{ product, size: selectedSize, quantity: 1 }}
      />
    </div>
  );
};

export default ProductDetails;
