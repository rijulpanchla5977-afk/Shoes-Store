import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext();

const STORAGE_KEY = 'jod_cart';

const loadCart = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems]   = useState(loadCart);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = useCallback((product, selectedSize = 'OS', selectedColor = '', qty = 1) => {
    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (item) =>
          (item.product.id === product.id || item.product._id === product._id) &&
          item.size  === selectedSize &&
          item.color === selectedColor
      );

      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: updated[existingIdx].quantity + qty,
        };
        toast.success(`Updated quantity in cart!`);
        return updated;
      }

      toast.success(`${product.name} added to cart! 🛍️`);
      return [...prev, { product, size: selectedSize, color: selectedColor, quantity: qty }];
    });
  }, []);

  const removeFromCart = useCallback((productId, size, color = '') => {
    setCartItems((prev) =>
      prev.filter(
        (item) =>
          !(
            (item.product.id === productId || item.product._id === productId) &&
            item.size === size &&
            item.color === color
          )
      )
    );
    toast('Item removed from cart.', { icon: '🗑️' });
  }, []);

  const updateQuantity = useCallback((productId, size, color = '', delta) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (
            (item.product.id === productId || item.product._id === productId) &&
            item.size  === size &&
            item.color === color
          ) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const cartSubtotal = cartItems.reduce((acc, item) => {
    const price = item.product.discounted_price ?? item.product.discount_pct > 0
      ? item.product.price * (1 - (item.product.discount_pct || 0) / 100)
      : (item.product.price || 0);
    return acc + price * item.quantity;
  }, 0);

  const shipping = cartSubtotal >= 999 ? 0 : 99;
  const tax      = +(cartSubtotal * 0.05).toFixed(2); // 5% GST
  const cartTotal = +(cartSubtotal - 0 + shipping + tax).toFixed(2);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartSubtotal: +cartSubtotal.toFixed(2),
        shipping,
        tax,
        cartTotal,
        isCartOpen,
        setIsCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
