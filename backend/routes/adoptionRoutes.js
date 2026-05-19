const express = require('express');
const router = express.Router();
const { protect, vendorOnly } = require('../middlewares/authMiddleware');
const {
    createRequest,
    getVendorRequests,
    getCustomerRequests,
    updateRequestStatus
} = require('../controllers/adoptionController');

// All adoption endpoints need to be authenticated
router.use(protect);

// Customer submits adoption request
router.post('/', createRequest);

// Customer gets their own requests
router.get('/my', getCustomerRequests);

// Vendor gets their requests
router.get('/vendor', vendorOnly, getVendorRequests);

// Vendor updates status
router.put('/:id/status', vendorOnly, updateRequestStatus);

module.exports = router;
