const express = require('express');
const router = express.Router();
const { protect, vendorOnly } = require('../middlewares/authMiddleware');
const {
    getPets,
    getPetById,
    createPet,
    updatePet,
    deletePet
} = require('../controllers/petController');

// Public routes
router.get('/', getPets);
router.get('/:id', getPetById);

// Private Vendor routes
router.post('/', protect, vendorOnly, createPet);
router.put('/:id', protect, vendorOnly, updatePet);
router.delete('/:id', protect, vendorOnly, deletePet);

module.exports = router;
