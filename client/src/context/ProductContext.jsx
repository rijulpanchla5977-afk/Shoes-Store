import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { productsAPI } from '../services/api';
import sampleProducts from '../data/sampleProducts';

const ProductContext = createContext();

// Fallback sample products so the site works seamlessly before DB is connected
export const SAMPLE_PRODUCTS = sampleProducts;

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState(SAMPLE_PRODUCTS);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  const fetchProducts = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await productsAPI.list(params);
      const fetched = res.data?.data?.products || res.data?.products || [];
      setProducts(fetched.length ? fetched : SAMPLE_PRODUCTS);
    } catch {
      // API unavailable → use sample data
      setProducts(SAMPLE_PRODUCTS);
      setError('Using sample data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <ProductContext.Provider value={{ products, loading, error, fetchProducts }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => useContext(ProductContext);
