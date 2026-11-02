const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  adminLogin,
  getUserProfile,
  logoutUser,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/login', loginUser);
router.post('/register', registerUser);
router.post('/signup', registerUser);
router.post('/admin-login', adminLogin);
router.post('/logout', logoutUser);
router.get('/me', protect, getUserProfile);

module.exports = router;
