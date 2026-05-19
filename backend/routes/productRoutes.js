const express = require('express');
const router = express.Router();
const { protect, vendorOnly } = require('../middlewares/authMiddleware');
const {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    addReview,
    getProductReviews,
    getRecommendations
} = require('../controllers/productController');

// Customer/User recommendations (Smart if logged in, fallback if guest)
router.get('/recommendations', getRecommendations);

// Public routes
router.get('/', getProducts);
router.get('/:id', getProductById);
router.get('/:id/reviews', getProductReviews);

// Private Vendor routes
router.post('/', protect, vendorOnly, createProduct);
router.put('/:id', protect, vendorOnly, updateProduct);
router.delete('/:id', protect, vendorOnly, deleteProduct);

// Private Customer/User routes
router.post('/:id/reviews', protect, addReview);

module.exports = router;
