const express = require('express');
const router = express.Router();

// Memory cart store for fallback
let memoryCarts = {};

// GET /api/cart
router.get('/', (req, res) => {
  const userId = req.user ? (req.user.id || req.user._id) : 'guest';
  const cart = memoryCarts[userId] || { items: [], subtotal: 0, total: 0 };
  res.json({ success: true, data: cart, cart });
});

// POST /api/cart
router.post('/', (req, res) => {
  const userId = req.user ? (req.user.id || req.user._id) : 'guest';
  if (!memoryCarts[userId]) {
    memoryCarts[userId] = { items: [], subtotal: 0, total: 0 };
  }
  const { product_id, size, quantity = 1 } = req.body;
  memoryCarts[userId].items.push({ product_id, size, quantity });
  res.status(201).json({ success: true, message: 'Item added to cart', data: memoryCarts[userId] });
});

// PUT /api/cart
router.put('/', (req, res) => {
  const userId = req.user ? (req.user.id || req.user._id) : 'guest';
  res.json({ success: true, message: 'Cart updated', data: memoryCarts[userId] || { items: [] } });
});

// DELETE /api/cart
router.delete('/', (req, res) => {
  const userId = req.user ? (req.user.id || req.user._id) : 'guest';
  memoryCarts[userId] = { items: [], subtotal: 0, total: 0 };
  res.json({ success: true, message: 'Cart cleared' });
});

module.exports = router;

