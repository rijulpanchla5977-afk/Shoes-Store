const jwt = require('jsonwebtoken');
const pool = require('../config/mysql');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'antigravity_super_secret_jwt_key_2026_luxury_store'
      );

      const userId = decoded.id || decoded.sub;

      // Query users table
      const [users] = await pool.query(
        'SELECT id, name, email, phone, role, is_active FROM users WHERE id = ? LIMIT 1',
        [userId]
      );

      if (users.length > 0) {
        req.user = users[0];
        req.user._id = users[0].id;
        return next();
      }

      // Query admins table
      const [admins] = await pool.query(
        'SELECT id, name, email, role, is_active FROM admins WHERE id = ? LIMIT 1',
        [userId]
      );

      if (admins.length > 0) {
        req.user = admins[0];
        req.user._id = admins[0].id;
        return next();
      }

      return res.status(401).json({ success: false, message: 'User account not found.' });
    } catch (error) {
      console.error('JWT Verification failed:', error.message);
      return res.status(401).json({ success: false, message: 'Not authorized, token invalid or expired.' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, missing bearer token.' });
  }
};

const admin = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'super_admin')) {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Access denied: Requires Administrator privileges.' });
  }
};

module.exports = { protect, admin };
