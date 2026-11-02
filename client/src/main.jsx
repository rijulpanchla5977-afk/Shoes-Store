import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import './index.css';

import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { WishlistProvider } from './context/WishlistContext.jsx';
import { ProductProvider } from './context/ProductContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ProductProvider>
          <CartProvider>
            <WishlistProvider>
              <App />
              <Toaster
                position="top-right"
                reverseOrder={false}
                gutter={8}
                containerStyle={{ top: 20, right: 20 }}
                toastOptions={{
                  duration: 1800,
                  success: {
                    duration: 1500,
                    iconTheme: {
                      primary: '#10b981',
                      secondary: '#0f172a',
                    },
                  },
                  error: {
                    duration: 2200,
                    iconTheme: {
                      primary: '#ef4444',
                      secondary: '#0f172a',
                    },
                  },
                  style: {
                    background: 'rgba(15, 23, 42, 0.95)',
                    color: '#fff',
                    border: '1px solid rgba(212, 175, 55, 0.35)',
                    backdropFilter: 'blur(16px)',
                    borderRadius: '14px',
                    fontSize: '13px',
                    fontWeight: '600',
                    padding: '10px 16px',
                    boxShadow: '0 10px 30px -5px rgba(0, 0, 0, 0.5), 0 0 15px rgba(212, 175, 55, 0.15)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease-in-out',
                  },
                }}
              />
            </WishlistProvider>
          </CartProvider>
        </ProductProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
