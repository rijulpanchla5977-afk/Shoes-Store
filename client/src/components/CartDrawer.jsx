import React from 'react';
import { X, Trash2, ShoppingBag, Plus, Minus, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);

const CartDrawer = () => {
  const {
    cartItems, removeFromCart, updateQuantity, clearCart,
    cartCount, cartSubtotal, shipping, tax, cartTotal,
    isCartOpen, setIsCartOpen,
  } = useCart();

  if (!isCartOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 bottom-0 z-[70] w-full max-w-md glass-panel border-l border-jod-border flex flex-col animate-scale-in">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-jod-border">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-5 h-5 text-jod-gold" />
            <h2 className="font-bold text-lg text-white">Shopping Cart</h2>
            {cartCount > 0 && (
              <span className="badge-gold">{cartCount}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {cartItems.length > 0 && (
              <button
                onClick={clearCart}
                className="p-2 rounded-lg text-jod-slate hover:text-red-400 hover:bg-red-500/10 transition-all text-xs font-semibold flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear
              </button>
            )}
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-2 rounded-lg text-jod-slate hover:text-white hover:bg-jod-surface transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-5 text-center py-16">
              <div className="w-20 h-20 rounded-2xl bg-jod-surface border border-jod-border flex items-center justify-center">
                <ShoppingBag className="w-10 h-10 text-jod-border" />
              </div>
              <div>
                <p className="font-bold text-white mb-1">Your cart is empty</p>
                <p className="text-sm text-jod-slate">Add some premium shoes to get started!</p>
              </div>
              <Link
                to="/products"
                onClick={() => setIsCartOpen(false)}
                className="btn-gold py-2.5 px-6 text-xs"
              >
                Shop Now
              </Link>
            </div>
          ) : (
            cartItems.map((item, idx) => {
              const product   = item.product;
              const productId = product.id || product._id;
              const price     = product.discounted_price ??
                (product.discount_pct > 0
                  ? product.price * (1 - product.discount_pct / 100)
                  : product.price);

              return (
                <div
                  key={`${productId}-${item.size}-${item.color}-${idx}`}
                  className="flex gap-4 p-4 rounded-2xl bg-jod-surface border border-jod-border"
                >
                  {/* Image */}
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-jod-card shrink-0">
                    <img
                      src={product.primary_image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-jod-gold font-bold uppercase tracking-wide mb-0.5">
                      {product.brand_name}
                    </p>
                    <p className="text-sm font-bold text-white line-clamp-1">{product.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[11px] text-jod-slate">Size: <span className="text-white font-semibold">{item.size}</span></span>
                      {item.color && (
                        <span className="text-[11px] text-jod-slate">Color: <span className="text-white font-semibold">{item.color}</span></span>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-2.5">
                      {/* Qty Controls */}
                      <div className="flex items-center gap-2 border border-jod-border rounded-xl overflow-hidden">
                        <button
                          onClick={() => updateQuantity(productId, item.size, item.color, -1)}
                          className="w-8 h-8 flex items-center justify-center text-jod-slate hover:text-white hover:bg-jod-surface transition-all"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-sm font-bold text-white w-6 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(productId, item.size, item.color, 1)}
                          className="w-8 h-8 flex items-center justify-center text-jod-slate hover:text-jod-gold hover:bg-jod-surface transition-all"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-jod-gold">
                          {formatPrice(price * item.quantity)}
                        </span>
                        <button
                          onClick={() => removeFromCart(productId, item.size, item.color)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-jod-slate hover:text-red-400 hover:bg-red-500/10 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Summary */}
        {cartItems.length > 0 && (
          <div className="border-t border-jod-border px-6 py-5 space-y-4">
            {/* Totals */}
            <div className="space-y-2.5">
              <div className="flex justify-between text-sm">
                <span className="text-jod-slate">Subtotal</span>
                <span className="text-white font-semibold">{formatPrice(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-jod-slate">Shipping</span>
                <span className={shipping === 0 ? 'text-green-400 font-semibold' : 'text-white font-semibold'}>
                  {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-jod-slate">GST (5%)</span>
                <span className="text-white font-semibold">{formatPrice(tax)}</span>
              </div>
              <div className="border-t border-jod-border pt-2.5 flex justify-between">
                <span className="font-bold text-white">Total</span>
                <span className="font-black text-jod-gold text-lg">{formatPrice(cartTotal)}</span>
              </div>
            </div>

            {shipping > 0 && (
              <p className="text-[11px] text-jod-slate text-center">
                Add <span className="text-jod-gold font-bold">{formatPrice(999 - cartSubtotal)}</span> more for free shipping!
              </p>
            )}

            {/* Actions */}
            <div className="flex flex-col gap-2.5">
              <Link
                to="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="btn-gold w-full text-center py-3.5 text-sm flex items-center justify-center gap-2"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/cart"
                onClick={() => setIsCartOpen(false)}
                className="btn-outline-gold w-full text-center py-3 text-xs"
              >
                View Full Cart
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default CartDrawer;
