const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const {
    getMyMedications,
    addMedication,
    updateMedicationStatus,
    deleteMedication
} = require('../controllers/medicationController');

// All routes are private to the logged-in user
router.use(protect);

router.get('/', getMyMedications);
router.post('/', addMedication);
router.put('/:id', updateMedicationStatus);
router.delete('/:id', deleteMedication);

module.exports = router;
