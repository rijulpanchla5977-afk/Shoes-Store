// ============================================================
// JOD SHOES STORE — Central API Service with Offline Resilience
// src/services/api.js
// ============================================================

import axios from 'axios';

// Base URL from environment variable; falls back to XAMPP default
const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost/jod-shoes-store/backend-php/api';

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 1200,
});

// ── Request Interceptor: attach JWT token ──────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('jod_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor: normalise errors ─────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear stale auth only if not explicitly in fallback mode
      const isOnline = navigator.onLine;
      if (isOnline && error.response) {
        localStorage.removeItem('jod_token');
        localStorage.removeItem('jod_user');
      }
    }
    return Promise.reject(error);
  }
);

// ============================================================
// Local Mock Store (Fallback when PHP/MySQL server is offline)
// ============================================================
const DEFAULT_USERS = [
  {
    id: 1,
    name: 'Store Administrator',
    email: 'admin@jodshoes.com',
    phone: '+91 9999999999',
    password_plain: 'password',
    password_hash: '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    role: 'admin',
    status: 'active',
    is_active: 1,
    order_count: 8,
    total_spent: 42890.0,
    created_at: '2026-01-10T08:30:00Z',
    addresses: [
      {
        id: 1,
        full_name: 'Store Administrator',
        phone: '+91 9999999999',
        address_line1: 'JOD Headquarters, 42 Luxury Boulevard',
        address_line2: 'Suite 900, Cuffe Parade',
        city: 'Mumbai',
        state: 'Maharashtra',
        postal_code: '400005',
        country: 'India',
        label: 'Work',
        is_default: 1,
      },
    ],
  },
  {
    id: 2,
    name: 'John Doe',
    email: 'john@example.com',
    phone: '+91 9876543210',
    password_plain: 'password',
    password_hash: '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    role: 'customer',
    status: 'active',
    is_active: 1,
    order_count: 3,
    total_spent: 18640.0,
    created_at: '2026-02-14T11:20:00Z',
    addresses: [
      {
        id: 2,
        full_name: 'John Doe',
        phone: '+91 9876543210',
        address_line1: 'Flat 402, Royale Palm Heights',
        address_line2: 'Near Cyber City Tech Park',
        city: 'Bengaluru',
        state: 'Karnataka',
        postal_code: '560100',
        country: 'India',
        label: 'Home',
        is_default: 1,
      },
    ],
  },
  {
    id: 3,
    name: 'Sarah Wilson',
    email: 'sarah@example.com',
    phone: '+91 9876543211',
    password_plain: 'password',
    password_hash: '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    role: 'customer',
    status: 'active',
    is_active: 1,
    order_count: 2,
    total_spent: 12999.0,
    created_at: '2026-03-01T14:15:00Z',
    addresses: [
      {
        id: 3,
        full_name: 'Sarah Wilson',
        phone: '+91 9876543211',
        address_line1: 'Villa 18, Greenwood Meadows',
        address_line2: 'Sector 48, Sohna Road',
        city: 'Gurugram',
        state: 'Haryana',
        postal_code: '122018',
        country: 'India',
        label: 'Home',
        is_default: 1,
      },
    ],
  },
  {
    id: 4,
    name: 'Marcus Sterling',
    email: 'marcus@example.com',
    phone: '+91 9876543212',
    password_plain: 'password',
    password_hash: '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    role: 'customer',
    status: 'active',
    is_active: 1,
    order_count: 1,
    total_spent: 18049.0,
    created_at: '2026-03-12T09:45:00Z',
    addresses: [
      {
        id: 4,
        full_name: 'Marcus Sterling',
        phone: '+91 9876543212',
        address_line1: 'B-12, Alaknanda Towers',
        address_line2: 'Greater Kailash Part II',
        city: 'New Delhi',
        state: 'Delhi',
        postal_code: '110048',
        country: 'India',
        label: 'Work',
        is_default: 1,
      },
    ],
  },
  {
    id: 5,
    name: 'Elena Rostova',
    email: 'elena@example.com',
    phone: '+91 9876543213',
    password_plain: 'password',
    password_hash: '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    role: 'customer',
    status: 'active',
    is_active: 1,
    order_count: 1,
    total_spent: 9199.0,
    created_at: '2026-04-05T16:00:00Z',
    addresses: [
      {
        id: 5,
        full_name: 'Elena Rostova',
        phone: '+91 9876543213',
        address_line1: 'Penthouse 7, Horizon Marina',
        address_line2: 'Boat Club Road',
        city: 'Pune',
        state: 'Maharashtra',
        postal_code: '411001',
        country: 'India',
        label: 'Home',
        is_default: 1,
      },
    ],
  },
];

const DEFAULT_ORDERS = [
  {
    id: 1,
    order_number: 'JOD-ORD-84920',
    customer_name: 'John Doe',
    customer_email: 'john@example.com',
    customer_phone: '+91 9876543210',
    delivery_name: 'John Doe',
    delivery_phone: '+91 9876543210',
    address_line1: 'Flat 402, Royale Palm Heights',
    address_line2: 'Near Cyber City Tech Park',
    city: 'Bengaluru',
    state: 'Karnataka',
    postal_code: '560100',
    country: 'India',
    address_label: 'Home',
    status: 'delivered',
    payment_method: 'Credit Card (Visa)',
    payment_status: 'paid',
    subtotal: 7649.0,
    shipping_amt: 0.0,
    tax_amt: 382.45,
    total: 8031.45,
    created_at: '2026-10-15T10:30:00Z',
    item_count: 1,
    items: [
      {
        product_name: 'Nike Air Max 270 Black Edition',
        size: '9',
        color: 'Black',
        quantity: 1,
        unit_price: 8999.0,
        total_price: 7649.0,
        image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      },
    ],
  },
  {
    id: 2,
    order_number: 'JOD-ORD-84921',
    customer_name: 'Sarah Wilson',
    customer_email: 'sarah@example.com',
    customer_phone: '+91 9876543211',
    delivery_name: 'Sarah Wilson',
    delivery_phone: '+91 9876543211',
    address_line1: 'Villa 18, Greenwood Meadows',
    address_line2: 'Sector 48, Sohna Road',
    city: 'Gurugram',
    state: 'Haryana',
    postal_code: '122018',
    country: 'India',
    address_label: 'Home',
    status: 'processing',
    payment_method: 'UPI (Google Pay)',
    payment_status: 'paid',
    subtotal: 12999.0,
    shipping_amt: 0.0,
    tax_amt: 649.95,
    total: 13648.95,
    created_at: '2026-10-18T14:20:00Z',
    item_count: 1,
    items: [
      {
        product_name: 'JOD Signature Gold Stiletto',
        size: '7',
        color: 'Gold',
        quantity: 1,
        unit_price: 12999.0,
        total_price: 12999.0,
        image_url: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80',
      },
    ],
  },
  {
    id: 3,
    order_number: 'JOD-ORD-84922',
    customer_name: 'Marcus Sterling',
    customer_email: 'marcus@example.com',
    customer_phone: '+91 9876543212',
    delivery_name: 'Marcus Sterling',
    delivery_phone: '+91 9876543212',
    address_line1: 'B-12, Alaknanda Towers',
    address_line2: 'Greater Kailash Part II',
    city: 'New Delhi',
    state: 'Delhi',
    postal_code: '110048',
    country: 'India',
    address_label: 'Work',
    status: 'shipped',
    payment_method: 'Net Banking (HDFC Bank)',
    payment_status: 'paid',
    subtotal: 18049.0,
    shipping_amt: 0.0,
    tax_amt: 902.45,
    total: 18951.45,
    created_at: '2026-10-19T09:10:00Z',
    item_count: 1,
    items: [
      {
        product_name: 'JOD Royal Velvet Loafer',
        size: '10',
        color: 'Navy Velvet',
        quantity: 1,
        unit_price: 18999.0,
        total_price: 18049.0,
        image_url: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=80',
      },
    ],
  },
];

export const getStoredUsers = () => {
  try {
    const raw = localStorage.getItem('jod_mock_users');
    if (!raw) {
      localStorage.setItem('jod_mock_users', JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_USERS;
  }
};

export const saveStoredUsers = (users) => {
  try {
    localStorage.setItem('jod_mock_users', JSON.stringify(users));
  } catch (e) {
    console.warn('Failed saving users to localStorage', e);
  }
};

export const getStoredOrders = () => {
  try {
    const raw = localStorage.getItem('jod_mock_orders');
    if (!raw) {
      localStorage.setItem('jod_mock_orders', JSON.stringify(DEFAULT_ORDERS));
      return DEFAULT_ORDERS;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_ORDERS;
  }
};

export const saveStoredOrders = (orders) => {
  try {
    localStorage.setItem('jod_mock_orders', JSON.stringify(orders));
  } catch (e) {
    console.warn('Failed saving orders to localStorage', e);
  }
};

// ============================================================
// Auth API (with automatic fallback to local store)
// ============================================================
export const authAPI = {
  register: async (data) => {
    try {
      return await api.post('/auth/register.php', data);
    } catch (err) {
      // Local fallback
      console.info('Backend unavailable, using client fallback registration');
      const users = getStoredUsers();
      const existing = users.find(
        (u) =>
          u.email.toLowerCase() === data.email.toLowerCase() ||
          (data.phone && u.phone && u.phone.includes(data.phone.replace(/\D/g, '')))
      );
      if (existing) {
        throw { response: { data: { message: 'An account with this email or phone already exists.' } } };
      }

      const newUser = {
        id: Date.now(),
        name: data.name,
        email: data.email.toLowerCase(),
        phone: data.phone || '',
        password_plain: data.password,
        password_hash: `$2y$12$fallback_${Date.now()}`,
        role: 'customer',
        status: 'active',
        is_active: 1,
        order_count: 0,
        total_spent: 0,
        created_at: new Date().toISOString(),
        addresses: [],
      };

      users.unshift(newUser);
      saveStoredUsers(users);

      return {
        data: {
          success: true,
          message: 'Account created successfully! Welcome to JOD Shoes Store.',
          data: {
            ...newUser,
            token: `jod_token_mock_${newUser.id}_${Date.now()}`,
          },
        },
      };
    }
  },

  login: async (data) => {
    try {
      return await api.post('/auth/login.php', data);
    } catch (err) {
      // Local fallback
      console.info('Backend unavailable, checking client fallback accounts');
      const users = getStoredUsers();
      const loginId = (data.email || data.identifier || data.phone || '').trim().toLowerCase();
      const digits = loginId.replace(/\D/g, '');

      const found = users.find((u) => {
        const emailMatch = u.email.toLowerCase() === loginId;
        const phoneMatch =
          u.phone &&
          (u.phone.replace(/\D/g, '').includes(digits) ||
            u.phone.toLowerCase() === loginId);
        return emailMatch || phoneMatch;
      });

      if (found && found.password_plain === data.password) {
        if (!found.is_active || found.status === 'suspended') {
          throw { response: { data: { message: 'Your account is deactivated or suspended. Please contact support.' } } };
        }
        return {
          data: {
            success: true,
            message: 'Login successful. Welcome back!',
            data: {
              ...found,
              type: found.role === 'admin' ? 'admin' : 'user',
              token: `jod_token_mock_${found.id}_${Date.now()}`,
            },
          },
        };
      }

      // Default demo fallbacks if not in list
      if (
        (loginId === 'admin@jodshoes.com' || loginId === '9999999999') &&
        data.password === 'password'
      ) {
        const adminUser = users.find((u) => u.email === 'admin@jodshoes.com') || DEFAULT_USERS[0];
        return {
          data: {
            success: true,
            data: {
              ...adminUser,
              type: 'admin',
              token: `jod_token_admin_${Date.now()}`,
            },
          },
        };
      }

      if (
        (loginId === 'john@example.com' || loginId === '9876543210') &&
        data.password === 'password'
      ) {
        const johnUser = users.find((u) => u.email === 'john@example.com') || DEFAULT_USERS[1];
        return {
          data: {
            success: true,
            data: {
              ...johnUser,
              type: 'user',
              token: `jod_token_user_${Date.now()}`,
            },
          },
        };
      }

      throw {
        response: {
          data: {
            message: 'Invalid email, phone number, or password. Please verify your credentials.',
          },
        },
      };
    }
  },

  me: () => api.get('/auth/me.php'),
  logout: () => api.post('/auth/logout.php'),
};

// ============================================================
// Products
// ============================================================
export const productsAPI = {
  list: (params = {}) => api.get('/products/list.php', { params }),
  details: (idOrSlug) => {
    const key = isNaN(Number(idOrSlug)) ? 'slug' : 'id';
    return api.get('/products/details.php', { params: { [key]: idOrSlug } });
  },
  create: (data) => api.post('/products/create.php', data),
  update: (id, data) => api.put(`/products/update.php?id=${id}`, data),
  delete: (id) => api.delete(`/products/delete.php?id=${id}`),
  upload: (formData) =>
    api.post('/products/upload.php', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

// ============================================================
// Categories
// ============================================================
export const categoriesAPI = {
  list: () => api.get('/categories/list.php'),
};

// ============================================================
// Cart (server-side, auth required)
// ============================================================
export const cartAPI = {
  get: () => api.get('/cart/index.php'),
  add: (data) => api.post('/cart/index.php', data),
  update: (data) => api.put('/cart/index.php', data),
  remove: (data) => api.delete('/cart/index.php', { data }),
};

// ============================================================
// Orders API
// ============================================================
export const ordersAPI = {
  create: async (data) => {
    try {
      return await api.post('/orders/create.php', data);
    } catch (err) {
      console.info('Backend order creation offline, recording order to local store');
      const orders = getStoredOrders();
      const randomNum = Math.floor(10000 + Math.random() * 90000);
      const newOrder = {
        id: Date.now(),
        order_number: `JOD-ORD-${randomNum}`,
        customer_name: data.address?.full_name || data.userName || 'Valued Customer',
        customer_email: data.userEmail || 'customer@jodshoes.com',
        customer_phone: data.address?.phone || data.userPhone || '+91 9876543210',
        delivery_name: data.address?.full_name || data.userName || 'Valued Customer',
        delivery_phone: data.address?.phone || data.userPhone || '+91 9876543210',
        address_line1: data.address?.address_line1 || data.address?.address || '42 Luxury Way',
        address_line2: data.address?.address_line2 || '',
        city: data.address?.city || 'Mumbai',
        state: data.address?.state || 'Maharashtra',
        postal_code: data.address?.postal_code || data.address?.postalCode || '400001',
        country: data.address?.country || 'India',
        address_label: data.address?.label || 'Home',
        status: 'confirmed',
        payment_method: data.payment_method || 'Online Payment',
        payment_status: data.payment_method === 'cod' ? 'pending' : 'paid',
        subtotal: Number(data.subtotal || data.totalAmount || 0),
        shipping_amt: 0,
        tax_amt: +(Number(data.subtotal || data.totalAmount || 0) * 0.05).toFixed(2),
        total: Number(data.total || data.totalAmount || 0),
        created_at: new Date().toISOString(),
        item_count: (data.items || []).length,
        items: (data.items || []).map((it) => ({
          product_name: it.name || it.product_name || 'Luxury Footwear',
          size: it.size || '9',
          color: it.color || 'Default',
          quantity: it.quantity || it.qty || 1,
          unit_price: it.price || it.unit_price || 0,
          total_price: (it.price || it.unit_price || 0) * (it.quantity || it.qty || 1),
          image_url: it.image || it.primary_image || it.image_url,
        })),
      };

      orders.unshift(newOrder);
      saveStoredOrders(orders);

      return {
        data: {
          success: true,
          message: 'Order placed successfully!',
          data: newOrder,
        },
      };
    }
  },

  list: async (params = {}) => {
    try {
      return await api.get('/orders/list.php', { params });
    } catch {
      const orders = getStoredOrders();
      return {
        data: {
          success: true,
          data: { orders, total: orders.length },
        },
      };
    }
  },

  details: (id) => api.get(`/orders/details.php?id=${id}`),
};

// ============================================================
// User & Addresses API
// ============================================================
export const userAPI = {
  profile: () => api.get('/users/profile.php'),
  updateProfile: (data) => api.put('/users/profile.php', data),
  changePassword: (data) => api.put('/users/profile.php?action=change_password', data),
};

// ============================================================
// Admin API
// ============================================================
export const adminAPI = {
  dashboard: () => api.get('/admin/dashboard.php'),

  // Orders
  listOrders: async (params = {}) => {
    try {
      return await api.get('/admin/orders.php', { params });
    } catch {
      const orders = getStoredOrders();
      return {
        data: {
          success: true,
          data: { orders, total: orders.length, totalPages: 1 },
        },
      };
    }
  },

  updateOrder: async (id, data) => {
    try {
      return await api.put(`/admin/orders.php?id=${id}`, data);
    } catch {
      const orders = getStoredOrders();
      const idx = orders.findIndex((o) => o.id === id || o.order_number === id);
      if (idx > -1) {
        orders[idx] = { ...orders[idx], ...data };
        saveStoredOrders(orders);
      }
      return { data: { success: true, message: 'Order status updated successfully' } };
    }
  },

  // Users / Customers
  listUsers: async (params = {}) => {
    try {
      return await api.get('/admin/users.php', { params });
    } catch {
      const users = getStoredUsers();
      let filtered = [...users];
      if (params.search) {
        const s = params.search.toLowerCase();
        filtered = filtered.filter(
          (u) =>
            u.name.toLowerCase().includes(s) ||
            u.email.toLowerCase().includes(s) ||
            (u.phone && u.phone.includes(s))
        );
      }
      return {
        data: {
          success: true,
          data: { users: filtered, total: filtered.length, totalPages: 1 },
        },
      };
    }
  },

  toggleUser: async (id, data) => {
    try {
      return await api.put(`/admin/users.php?id=${id}`, data);
    } catch {
      const users = getStoredUsers();
      const idx = users.findIndex((u) => u.id === id);
      if (idx > -1) {
        users[idx] = { ...users[idx], ...data };
        saveStoredUsers(users);
      }
      return { data: { success: true, message: 'User updated successfully' } };
    }
  },

  updateUserPassword: async (id, newPassword) => {
    try {
      return await api.put(`/admin/users.php?id=${id}`, { password: newPassword });
    } catch {
      const users = getStoredUsers();
      const idx = users.findIndex((u) => u.id === id);
      if (idx > -1) {
        users[idx].password_plain = newPassword;
        users[idx].password_hash = `$2y$12$admin_reset_${Date.now()}`;
        saveStoredUsers(users);
      }
      return { data: { success: true, message: 'Password updated successfully' } };
    }
  },

  // Products
  listProducts: (params = {}) => api.get('/products/list.php', { params }),
  createProduct: (data) => api.post('/products/create.php', data),
  updateProduct: (id, data) => api.put(`/products/update.php?id=${id}`, data),
  deleteProduct: (id) => api.delete(`/products/delete.php?id=${id}`),

  // Categories
  listCategories: () => api.get('/admin/categories.php'),
  createCategory: (data) => api.post('/admin/categories.php', data),
  updateCategory: (id, data) => api.put(`/admin/categories.php?id=${id}`, data),
  deleteCategory: (id) => api.delete(`/admin/categories.php?id=${id}`),

  // Messages
  listMessages: () => api.get('/admin/messages.php'),
  toggleMessage: (id, data) => api.put(`/admin/messages.php?id=${id}`, data),
  deleteMessage: (id) => api.delete(`/admin/messages.php?id=${id}`),
};

export default api;
