const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middlewares/authMiddleware');
const {
    getAdminDashboardStats, getAllUsers, getAllVendors, getPendingVendors,
    approveVendor, rejectVendor, deleteUser,
    getAllOrders, getAllProducts, getAllAdoptions, updateOrderStatus, deleteProduct
} = require('../controllers/adminController');

router.get('/dashboard', protect, adminOnly, getAdminDashboardStats);
router.get('/users', protect, adminOnly, getAllUsers);
router.get('/vendors', protect, adminOnly, getAllVendors);
router.get('/vendors/pending', protect, adminOnly, getPendingVendors);
router.put('/vendors/:id/approve', protect, adminOnly, approveVendor);
router.put('/vendors/:id/reject', protect, adminOnly, rejectVendor);
router.delete('/users/:id', protect, adminOnly, deleteUser);
router.get('/orders', protect, adminOnly, getAllOrders);
router.put('/orders/:id/status', protect, adminOnly, updateOrderStatus);
router.get('/products', protect, adminOnly, getAllProducts);
router.delete('/products/:id', protect, adminOnly, deleteProduct);
router.get('/adoptions', protect, adminOnly, getAllAdoptions);

module.exports = router;
