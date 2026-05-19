const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const {
    addToWishlist,
    getWishlist,
    removeFromWishlist,
    checkWishlistStatus
} = require('../controllers/wishlistController');

router.use(protect); // All wishlist routes are protected

router.route('/')
    .get(getWishlist)
    .post(addToWishlist);

router.get('/check', checkWishlistStatus);

router.route('/:id')
    .delete(removeFromWishlist);

module.exports = router;
