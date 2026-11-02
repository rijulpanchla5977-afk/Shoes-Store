const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllCustomers,
  deleteCustomer,
  toggleCustomerStatus,
  updateCustomerPassword,
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/dashboard', protect, admin, getDashboardStats);
router.get('/customers', protect, admin, getAllCustomers);
router.delete('/customers/:id', protect, admin, deleteCustomer);
router.put('/customers/:id/toggle', protect, admin, toggleCustomerStatus);
router.put('/customers/:id/password', protect, admin, updateCustomerPassword);

module.exports = router;
