import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star, Eye, Zap } from 'lucide-react';
import { useCart }     from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import toast from 'react-hot-toast';

const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);

const StarRating = ({ rating }) => {
  const full  = Math.floor(rating);
  const half  = rating % 1 >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return (
    <div className="flex items-center gap-0.5">
      {[...Array(full)].map((_, i)  => <Star key={`f${i}`} className="w-3 h-3 fill-jod-gold text-jod-gold" />)}
      {half && <Star className="w-3 h-3 fill-jod-gold/50 text-jod-gold" />}
      {[...Array(empty)].map((_, i) => <Star key={`e${i}`} className="w-3 h-3 text-jod-border" />)}
    </div>
  );
};

const ProductCard = ({ product }) => {
  const { addToCart }            = useCart();
  const { addToWishlist, isInWishlist, removeFromWishlist } = useWishlist();
  const [hovering, setHovering]  = useState(false);
  const [quickSize, setQuickSize] = useState(null);

  const productId = product.id || product._id;
  const inWishlist = isInWishlist(productId);

  const effectivePrice = product.discounted_price ??
    (product.discount_pct > 0
      ? product.price * (1 - product.discount_pct / 100)
      : product.price);

  const sizes = Array.isArray(product.sizes) ? product.sizes : [];

  const handleAddToCart = (e) => {
    e.preventDefault();
    const size = quickSize || sizes[0] || 'OS';
    addToCart({ ...product, id: productId }, size, product.colors?.[0] || '', 1);
    setQuickSize(null);
  };

  const toggleWishlist = (e) => {
    e.preventDefault();
    if (inWishlist) {
      removeFromWishlist(productId);
    } else {
      addToWishlist({ ...product, id: productId });
    }
  };

  return (
    <div
      className="product-card group"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => { setHovering(false); setQuickSize(null); }}
    >
      {/* Image Container */}
      <div className="relative overflow-hidden aspect-[4/3] bg-jod-surface">
        <Link to={`/product/${product.slug || productId}`}>
          <img
            src={product.primary_image}
            alt={product.name}
            className="product-img w-full h-full object-cover"
            loading="lazy"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80';
            }}
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.discount_pct > 0 && (
            <span className="badge-sale">{product.discount_pct}% OFF</span>
          )}
          {product.is_premium && (
            <span className="badge-gold">PREMIUM</span>
          )}
          {product.is_new_arrival && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500 text-white uppercase tracking-wide">
              NEW
            </span>
          )}
          {product.stock_qty <= 5 && product.stock_qty > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-500/90 text-white uppercase tracking-wide">
              ONLY {product.stock_qty} LEFT
            </span>
          )}
          {product.stock_qty === 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-jod-slate/70 text-white uppercase tracking-wide">
              SOLD OUT
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={toggleWishlist}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
            inWishlist
              ? 'bg-red-500 text-white'
              : 'bg-jod-card/80 text-jod-slate hover:bg-jod-card hover:text-red-400'
          }`}
        >
          <Heart className={`w-4 h-4 ${inWishlist ? 'fill-current' : ''}`} />
        </button>

        {/* Quick Size Selector on hover */}
        {hovering && sizes.length > 0 && (
          <div className="absolute bottom-0 left-0 right-0 bg-jod-darker/95 backdrop-blur-sm p-3 animate-fade-up">
            <p className="text-[10px] text-jod-slate font-bold uppercase tracking-widest mb-2">
              Quick Select Size (UK)
            </p>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {sizes.slice(0, 7).map((size) => (
                <button
                  key={size}
                  onClick={(e) => { e.preventDefault(); setQuickSize(size); }}
                  className={`w-8 h-7 text-[11px] font-bold rounded-md border transition-all ${
                    quickSize === size
                      ? 'bg-jod-gold border-jod-gold text-black'
                      : 'border-jod-border text-jod-silver hover:border-jod-gold/50 hover:text-white'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
            <button
              onClick={handleAddToCart}
              disabled={product.stock_qty === 0}
              className="w-full btn-gold py-2 text-xs flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              {product.stock_qty === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        )}

        {/* View Details overlay */}
        <Link
          to={`/product/${product.slug || productId}`}
          className={`absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${hovering && sizes.length > 0 ? 'hidden' : ''}`}
        >
          <span className="glass-card px-4 py-2 text-xs font-bold text-white flex items-center gap-2 rounded-full">
            <Eye className="w-3.5 h-3.5" /> View Details
          </span>
        </Link>
      </div>

      {/* Card Body */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <div className="min-w-0">
            {product.brand_name && (
              <p className="text-[10px] font-bold text-jod-gold uppercase tracking-widest mb-0.5">
                {product.brand_name}
              </p>
            )}
            <Link
              to={`/product/${product.slug || productId}`}
              className="text-sm font-bold text-white hover:text-jod-gold transition-colors line-clamp-2 leading-snug"
            >
              {product.name}
            </Link>
          </div>
        </div>

        {/* Rating */}
        {product.avg_rating > 0 && (
          <div className="flex items-center gap-1.5 mb-2.5">
            <StarRating rating={product.avg_rating} />
            <span className="text-[11px] text-jod-slate">({product.review_count})</span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-center gap-2.5 mb-3">
          <span className="text-base font-black text-jod-gold">
            {formatPrice(effectivePrice)}
          </span>
          {product.discount_pct > 0 && (
            <span className="text-xs text-jod-slate line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        {/* Colors preview */}
        {product.colors?.length > 0 && (
          <div className="flex items-center gap-1.5 mb-3">
            {product.colors.slice(0, 4).map((color, i) => (
              <div
                key={i}
                title={color}
                className="w-4 h-4 rounded-full border border-jod-border ring-1 ring-transparent hover:ring-jod-gold transition-all cursor-pointer"
                style={{ backgroundColor: color.toLowerCase().replace(/[\s/]/g, '') }}
              />
            ))}
            {product.colors.length > 4 && (
              <span className="text-[10px] text-jod-slate">+{product.colors.length - 4}</span>
            )}
          </div>
        )}

        {/* Add to cart button (visible always in card, not just hover) */}
        {!hovering && (
          <button
            onClick={handleAddToCart}
            disabled={product.stock_qty === 0}
            className="w-full btn-outline-gold py-2 text-xs flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {product.stock_qty === 0 ? (
              'Out of Stock'
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                Add to Cart
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
