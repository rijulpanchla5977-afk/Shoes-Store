const express = require('express');
const router = express.Router();
const { getDashboardStats, getAllCustomers, deleteCustomer } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/dashboard', protect, admin, getDashboardStats);
router.get('/customers', protect, admin, getAllCustomers);
router.delete('/customers/:id', protect, admin, deleteCustomer);

module.exports = router;
