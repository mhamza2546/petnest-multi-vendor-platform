const express = require('express');
const router = express.Router();
const { protect, vendorOnly } = require('../middlewares/authMiddleware');
const { getVendorDashboardStats, getVendorOrders, getVendorProducts, getVendorPets, updateOrderStatus } = require('../controllers/vendorController');

router.get('/dashboard', protect, vendorOnly, getVendorDashboardStats);
router.get('/orders', protect, vendorOnly, getVendorOrders);
router.put('/orders/:id/status', protect, vendorOnly, updateOrderStatus);
router.get('/products', protect, vendorOnly, getVendorProducts);
router.get('/pets', protect, vendorOnly, getVendorPets);

module.exports = router;
