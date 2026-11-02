import React, { createContext, useContext, useState, useCallback } from 'react';
import toast from 'react-hot-toast';

const WishlistContext = createContext();

const STORAGE_KEY = 'jod_wishlist';

const loadWishlist = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState(loadWishlist);

  const persist = (items) => {
    setWishlist(items);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  };

  const addToWishlist = useCallback((product) => {
    setWishlist((prev) => {
      const exists = prev.some(
        (p) => p.id === product.id || p._id === product._id
      );
      if (exists) {
        toast('Already in wishlist ❤️');
        return prev;
      }
      const updated = [...prev, product];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      toast.success(`${product.name} added to wishlist! ❤️`);
      return updated;
    });
  }, []);

  const removeFromWishlist = useCallback((productId) => {
    setWishlist((prev) => {
      const updated = prev.filter(
        (p) => p.id !== productId && p._id !== productId
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      toast('Removed from wishlist.', { icon: '🗑️' });
      return updated;
    });
  }, []);

  const isInWishlist = useCallback(
    (productId) => wishlist.some((p) => p.id === productId || p._id === productId),
    [wishlist]
  );

  const clearWishlist = useCallback(() => {
    setWishlist([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const toggleWishlist = useCallback((product) => {
    const id = product.id || product._id;
    if (isInWishlist(id)) {
      removeFromWishlist(id);
    } else {
      addToWishlist(product);
    }
  }, [isInWishlist, removeFromWishlist, addToWishlist]);

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        isInWishlist,
        clearWishlist,
        wishlistCount: wishlist.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
