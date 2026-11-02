const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const contactRoutes = require('./routes/contactRoutes');
const adminRoutes = require('./routes/adminRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Connect Database
connectDB();

// Body Parser Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Dynamic CORS Configuration
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://localhost:5000',
  'http://localhost:5001',
];

if (process.env.CLIENT_URL) {
  process.env.CLIENT_URL.split(',').forEach((url) => {
    const trimmed = url.trim();
    if (trimmed && !allowedOrigins.includes(trimmed)) {
      allowedOrigins.push(trimmed);
    }
  });
}

if (process.env.FRONTEND_URL) {
  process.env.FRONTEND_URL.split(',').forEach((url) => {
    const trimmed = url.trim();
    if (trimmed && !allowedOrigins.includes(trimmed)) {
      allowedOrigins.push(trimmed);
    }
  });
}

if (process.env.VERCEL_URL) {
  const vercelOrigin = `https://${process.env.VERCEL_URL.replace(/^https?:\/\//, '')}`;
  if (!allowedOrigins.includes(vercelOrigin)) {
    allowedOrigins.push(vercelOrigin);
  }
}

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl, same-origin serverless rewrites)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      // Allow Vercel preview & production deployments matching *.vercel.app
      try {
        const urlObj = new URL(origin);
        if (urlObj.hostname.endsWith('.vercel.app')) {
          return callback(null, true);
        }
      } catch (e) {
        // Fall through to rejection
      }

      callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);

// URL Normalization Middleware for legacy & PHP style endpoints
app.use((req, res, next) => {
  if (req.url && req.url.includes('.php')) {
    req.url = req.url
      .replace(/\/products\/list\.php(\?.*)?$/, '/products$1')
      .replace(/\/products\/details\.php\?(?:.*&)?(?:id|slug)=([^&]+).*$/, '/products/$1')
      .replace(/\/products\/create\.php$/, '/products')
      .replace(/\/products\/update\.php\?(?:.*&)?id=([^&]+).*$/, '/products/$1')
      .replace(/\/products\/delete\.php\?(?:.*&)?id=([^&]+).*$/, '/products/$1')
      .replace(/\/categories\/list\.php$/, '/categories')
      .replace(/\/admin\/categories\.php\?(?:.*&)?id=([^&]+).*$/, '/categories/$1')
      .replace(/\/admin\/categories\.php$/, '/categories')
      .replace(/\/admin\/orders\.php\?(?:.*&)?id=([^&]+).*$/, '/orders/$1/status')
      .replace(/\/admin\/orders\.php$/, '/orders')
      .replace(/\/admin\/users\.php\?(?:.*&)?id=([^&]+).*$/, '/admin/customers/$1/toggle')
      .replace(/\/admin\/users\.php$/, '/admin/customers')
      .replace(/\/admin\/messages\.php\?(?:.*&)?id=([^&]+).*$/, '/contact/$1')
      .replace(/\/admin\/messages\.php$/, '/contact')
      .replace(/\/auth\/([a-zA-Z0-9_-]+)\.php$/, '/auth/$1')
      .replace(/\/orders\/list\.php$/, '/orders')
      .replace(/\/orders\/create\.php$/, '/orders');
  }
  next();
});

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    store: 'Antigravity Luxury Shoe Store API',
    environment: process.env.NODE_ENV || 'production',
    timestamp: new Date(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api', authRoutes); // Handles /api/login, /api/signup, /api/register, /api/logout, /api/me
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin', adminRoutes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

// Server startup for local development (skipped on Vercel serverless)
const startServer = (port) => {
  const server = app.listen(port, () => {
    console.log(
      `[Antigravity Backend Server] running in ${process.env.NODE_ENV || 'development'} mode on http://localhost:${port}`
    );
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(
        `[Port Conflict]: Address / Port ${port} is already in use. Automatically trying port ${port + 1}...`
      );
      startServer(port + 1);
    } else {
      console.error('Server error:', err);
    }
  });
};

if (process.env.VERCEL !== '1' && require.main === module) {
  startServer(Number(PORT));
}

module.exports = app;
