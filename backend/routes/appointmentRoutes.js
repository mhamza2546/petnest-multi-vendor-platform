const express = require('express');
const router = express.Router();
const { bookAppointment, getAppointments, updateAppointmentStatus, getMyAppointments } = require('../controllers/appointmentController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

// Public route to book
router.post('/', bookAppointment);

// User's own appointments
router.get('/my', protect, getMyAppointments);

// Admin only routes
router.get('/', protect, adminOnly, getAppointments);
router.put('/:id/status', protect, adminOnly, updateAppointmentStatus);

module.exports = router;
