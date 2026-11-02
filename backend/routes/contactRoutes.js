const express = require('express');
const router = express.Router();
const { submitContact, getAllMessages, deleteMessage } = require('../controllers/contactController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .post(submitContact)
  .get(protect, admin, getAllMessages);

router.delete('/:id', protect, admin, deleteMessage);

module.exports = router;
