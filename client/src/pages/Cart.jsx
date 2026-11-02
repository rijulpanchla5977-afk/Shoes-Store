import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, ShieldCheck, MapPin, Lock, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import BuyNowModal from '../components/BuyNowModal';

const formatPrice = (val) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, cartSubtotal, shipping, tax, cartTotal } = useCart();
  const { user, isLoggedIn, addresses } = useAuth();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const navigate = useNavigate();

  const defaultAddr = addresses.find((a) => a.is_default) || (addresses.length > 0 ? addresses[0] : null);

  const handleCheckoutClick = () => {
    // If not logged in, BuyNowModal will prompt user or we can open modal directly
    setIsCheckoutOpen(true);
  };

  return (
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 min-h-screen">
      {/* Page Title Header */}
      <div className="glass-panel p-8 rounded-3xl border border-jod-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-jod-gold/20 text-jod-gold border border-jod-gold/30">
            SHOPPING CART
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-white mt-2">
            YOUR LUXURY <span className="gradient-gold">BAG</span>
          </h1>
          <p className="text-xs text-jod-slate mt-1">
            Review your selected shoes, customize sizes, select your delivery address, and choose your payment method.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="badge-gold">{cartItems.length} Unique Shoe(s)</span>
        </div>
      </div>

      {/* Guest Notice if browsing without login */}
      {!isLoggedIn && cartItems.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-jod-gold shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-jod-gold">Guest Browsing Mode Active</p>
              <p className="text-[11px] text-amber-200/80">
                You can browse products and assemble your bag freely. Please log in when proceeding to checkout to deliver to your address.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/login?redirect=/cart')}
            className="btn-gold py-2 px-5 text-xs font-black shrink-0 self-start sm:self-auto"
          >
            Sign In Now
          </button>
        </div>
      )}

      {cartItems.length === 0 ? (
        <div className="glass-card p-16 rounded-3xl text-center space-y-4 border border-jod-border">
          <div className="w-20 h-20 rounded-full bg-jod-surface border border-jod-border flex items-center justify-center mx-auto text-jod-slate">
            <ShoppingBag className="w-10 h-10 text-jod-gold" />
          </div>
          <h2 className="font-display font-bold text-2xl text-white">Your Shopping Cart is Empty</h2>
          <p className="text-sm text-jod-slate max-w-md mx-auto">
            You haven't added any luxury shoes to your bag yet. Explore our latest drops and elevate your rotation.
          </p>
          <Link
            to="/"
            className="btn-gold px-8 py-3.5 text-xs font-bold inline-block shadow-jod-gold mt-2"
          >
            DISCOVER COLLECTION
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Cart Items List Table / Cards */}
          <div className="lg:col-span-8 space-y-4">
            {cartItems.map((item, idx) => {
              const product = item.product;
              const productId = product.id || product._id;
              const price = product.discounted_price ??
                (product.discount_pct > 0
                  ? product.price * (1 - product.discount_pct / 100)
                  : (product.price || 0));

              const itemTotal = price * item.quantity;

              return (
                <div
                  key={`${productId}-${item.size}-${idx}`}
                  className="glass-card p-5 sm:p-6 rounded-3xl border border-jod-border flex flex-col sm:flex-row items-center justify-between gap-6 hover:border-white/20 transition-all"
                >
                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    <img
                      src={product.primary_image || product.image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80'}
                      alt={product.name}
                      className="w-24 h-24 object-cover rounded-2xl bg-jod-card shrink-0 border border-jod-border"
                    />
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-jod-gold">
                        {product.brand_name || product.brand || 'JOD LUXURY'}
                      </span>
                      <h3 className="font-display font-bold text-base text-white">{product.name}</h3>
                      <p className="text-xs text-jod-slate mt-0.5">Size: US {item.size} {item.color ? `• ${item.color}` : ''}</p>
                      <p className="text-sm font-extrabold text-white mt-1 font-mono">{formatPrice(price)} each</p>
                    </div>
                  </div>

                  {/* Quantity Toggles & Subtotal */}
                  <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-4 sm:pt-0 border-t sm:border-t-0 border-jod-border/60">
                    {/* Quantity Controls */}
                    <div className="flex items-center gap-2 bg-jod-surface px-3 py-1.5 rounded-xl border border-jod-border text-xs">
                      <button
                        onClick={() => updateQuantity(productId, item.size, item.color, -1)}
                        className="text-jod-slate hover:text-white p-1 transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-bold text-white px-2 font-mono">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(productId, item.size, item.color, 1)}
                        className="text-jod-slate hover:text-white p-1 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Item Total */}
                    <div className="text-right">
                      <p className="text-[10px] text-jod-slate uppercase font-bold">SUBTOTAL</p>
                      <p className="font-display font-black text-lg text-jod-gold font-mono">{formatPrice(itemTotal)}</p>
                    </div>

                    {/* Remove Item */}
                    <button
                      onClick={() => removeFromCart(productId, item.size, item.color)}
                      className="p-2 text-jod-slate hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                      title="Remove Item"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Delivery Destination Snippet */}
            {isLoggedIn && defaultAddr && (
              <div className="p-4 rounded-2xl glass-card border border-jod-border/80 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-jod-gold/10 border border-jod-gold/30 flex items-center justify-center text-jod-gold">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-jod-gold">Delivering To Saved Address:</span>
                    <p className="font-bold text-white">{defaultAddr.full_name} &bull; {defaultAddr.address_line1}, {defaultAddr.city}</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsCheckoutOpen(true)}
                  className="text-xs text-jod-gold font-bold hover:underline"
                >
                  Change in Checkout
                </button>
              </div>
            )}
          </div>

          {/* Grand Total Summary Sidebar */}
          <div className="lg:col-span-4">
            <div className="glass-panel p-6 rounded-3xl border border-jod-border space-y-6 sticky top-28 shadow-card">
              <h2 className="font-display font-bold text-lg text-white">ORDER SUMMARY</h2>

              <div className="space-y-3 text-xs border-b border-jod-border pb-4">
                <div className="flex justify-between text-jod-slate">
                  <span>Bag Subtotal</span>
                  <span className="font-bold text-white font-mono">{formatPrice(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between text-jod-slate">
                  <span>Estimated GST (5%)</span>
                  <span className="font-bold text-white font-mono">{formatPrice(tax)}</span>
                </div>
                <div className="flex justify-between text-jod-slate">
                  <span>Express Luxury Shipping</span>
                  <span className="font-bold text-emerald-400 uppercase">
                    {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-baseline">
                <span className="font-display font-bold text-sm text-white">GRAND TOTAL</span>
                <span className="font-display font-black text-2xl sm:text-3xl gradient-gold font-mono">
                  {formatPrice(cartTotal)}
                </span>
              </div>

              <button
                onClick={handleCheckoutClick}
                className="w-full py-4 rounded-2xl text-sm font-extrabold text-black btn-gold flex items-center justify-center gap-2 shadow-jod-gold hover:shadow-jod-gold-lg transition-all"
              >
                PROCEED TO CHECKOUT <ArrowRight className="w-4 h-4" />
              </button>

              <div className="space-y-2 pt-2 text-[11px] text-jod-slate">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Delivery Address Verified on Next Step</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-jod-gold shrink-0" />
                  <span>Multiple Payment Options (Card, UPI, COD, NetBanking)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      <BuyNowModal isOpen={isCheckoutOpen} onClose={() => setIsCheckoutOpen(false)} />
    </div>
  );
};

export default Cart;
