import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('jod_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('jod_token') || null);
  const [isGuest, setIsGuest] = useState(() => localStorage.getItem('jod_is_guest') === 'true');
  const [loading, setLoading] = useState(false);

  // User delivery addresses state
  const [addresses, setAddresses] = useState(() => {
    try {
      const saved = localStorage.getItem('jod_addresses');
      if (saved) return JSON.parse(saved);
      // Default initial delivery addresses for demo
      return [
        {
          id: 'addr_1',
          full_name: 'John Doe',
          phone: '+91 9876543210',
          address_line1: 'Flat 402, Royale Palm Heights',
          address_line2: 'Near Cyber City Tech Park, Outer Ring Road',
          city: 'Bengaluru',
          state: 'Karnataka',
          postal_code: '560100',
          country: 'India',
          label: 'Home',
          is_default: true,
        },
        {
          id: 'addr_2',
          full_name: 'John Doe (Office)',
          phone: '+91 9876543210',
          address_line1: 'Building 14, Helios IT Park',
          address_line2: 'Wing B, 5th Floor, Whitefield',
          city: 'Bengaluru',
          state: 'Karnataka',
          postal_code: '560066',
          country: 'India',
          label: 'Work',
          is_default: false,
        },
      ];
    } catch {
      return [];
    }
  });

  // Persist addresses
  useEffect(() => {
    try {
      localStorage.setItem('jod_addresses', JSON.stringify(addresses));
    } catch (e) {
      console.warn('Failed to save addresses', e);
    }
  }, [addresses]);

  // Persist auth state
  const saveAuth = useCallback((userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    setIsGuest(false);
    localStorage.removeItem('jod_is_guest');
    localStorage.setItem('jod_user', JSON.stringify(userData));
    localStorage.setItem('jod_token', authToken);

    // If user has addresses in record, merge
    if (userData.addresses && Array.isArray(userData.addresses) && userData.addresses.length > 0) {
      setAddresses(userData.addresses);
    }
  }, []);

  const clearAuth = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('jod_user');
    localStorage.removeItem('jod_token');
  }, []);

  // Continue as Guest
  const continueAsGuest = useCallback(() => {
    setIsGuest(true);
    localStorage.setItem('jod_is_guest', 'true');
    toast('Browsing as Guest. Login is required when placing orders.', {
      icon: '👟',
      duration: 2000,
    });
  }, []);

  // Address Management
  const addAddress = useCallback((newAddress) => {
    const created = {
      ...newAddress,
      id: `addr_${Date.now()}`,
      is_default: addresses.length === 0 ? true : !!newAddress.is_default,
    };

    setAddresses((prev) => {
      let updated = created.is_default
        ? prev.map((a) => ({ ...a, is_default: false }))
        : [...prev];
      return [created, ...updated];
    });

    toast.success('Delivery address added successfully! 📍');
    return created;
  }, [addresses.length]);

  const removeAddress = useCallback((id) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    toast('Delivery address removed.', { icon: '🗑️' });
  }, []);

  const setDefaultAddress = useCallback((id) => {
    setAddresses((prev) =>
      prev.map((a) => ({
        ...a,
        is_default: a.id === id,
      }))
    );
    toast.success('Default delivery address updated.');
  }, []);

  // Register (accepts any email and phone number)
  const register = async ({ name, email, password, phone }) => {
    setLoading(true);
    try {
      const res = await authAPI.register({ name, email, password, phone });
      const { data: userData, token: authToken } = res.data.data
        ? { data: res.data.data, token: res.data.data.token }
        : { data: res.data, token: res.data.token };

      saveAuth(userData, userData.token || authToken);
      toast.success(`Welcome to JOD Shoes Store, ${userData.name}! 🎉`);
      setLoading(false);
      return { success: true };
    } catch (err) {
      setLoading(false);
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  // Login (supports either email OR phone number)
  const login = async ({ email, identifier, phone, password, type = 'auto' }) => {
    setLoading(true);
    const loginId = (identifier || email || phone || '').trim();
    try {
      const res = await authAPI.login({
        email: loginId,
        identifier: loginId,
        password,
        type,
      });
      const userData = res.data.data || res.data;
      saveAuth(userData, userData.token);
      toast.success(`Welcome back, ${userData.name}! 👋`);
      setLoading(false);
      return { success: true, user: userData };
    } catch (err) {
      setLoading(false);
      const msg = err.response?.data?.message || 'Login failed. Check your email, phone, or password.';
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  // Logout
  const logout = () => {
    clearAuth();
    toast.success('Logged out successfully. See you soon! 👋');
  };

  // Admin Login helper
  const adminLogin = async (email, password) => {
    return login({ email, password, type: 'admin' });
  };

  const isAdmin = user?.type === 'admin' || user?.role === 'admin' || user?.role === 'super_admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isGuest,
        continueAsGuest,
        register,
        login,
        adminLogin,
        logout,
        isAdmin,
        isLoggedIn: !!user,
        addresses,
        addAddress,
        removeAddress,
        setDefaultAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
