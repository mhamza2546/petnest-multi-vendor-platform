const pool = require('../config/db');

// @desc    Submit adoption request
// @route   POST /api/adoption-requests
// @access  Private (Customer)
const createRequest = async (req, res) => {
    try {
        const { pet_id, reason } = req.body;
        const user_id = req.user.id; // from AuthMiddleware

        if (!pet_id || !reason) {
            return res.status(400).json({ message: "Pet ID and reason are required" });
        }

        const [result] = await pool.query(
            'INSERT INTO adoption_requests (user_id, pet_id, reason) VALUES (?, ?, ?)',
            [user_id, pet_id, reason]
        );

        // Optional: Update pet status to pending so no one else adopts it immediately
        await pool.query('UPDATE pets SET is_available = FALSE WHERE id = ?', [pet_id]);

        res.status(201).json({ message: "Adoption request submitted successfully", requestId: result.insertId });
    } catch (error) {
        console.error("Error submitting adoption request:", error);
        res.status(500).json({ message: "Server error submitting request" });
    }
};

// @desc    Get adoption requests directed to a vendor's pets
// @route   GET /api/adoption-requests/vendor
// @access  Private/Vendor
const getVendorRequests = async (req, res) => {
    try {
        const vendor_id = req.user.id;

        // Join to get user info and pet info
        const query = `
            SELECT ar.id, ar.reason, ar.status, ar.created_at, 
                   u.name as applicant_name, u.email as applicant_email,
                   p.name as pet_name, p.breed as pet_breed
            FROM adoption_requests ar
            JOIN users u ON ar.user_id = u.id
            JOIN pets p ON ar.pet_id = p.id
            WHERE p.vendor_id = ?
            ORDER BY ar.created_at DESC
        `;
        const [rows] = await pool.query(query, [vendor_id]);

        res.json(rows);
    } catch (error) {
        console.error("Error fetching vendor adoption requests:", error);
        res.status(500).json({ message: "Server error fetching adoption requests" });
    }
};

// @desc    Update adoption request status (Approve/Reject)
// @route   PUT /api/adoption-requests/:id/status
// @access  Private/Vendor
const updateRequestStatus = async (req, res) => {
    try {
        const requestId = req.params.id;
        const { status } = req.body; // 'Approved' or 'Rejected'
        const vendor_id = req.user.id;

        // Verify the pet belongs to the vendor
        const [requestData] = await pool.query(`
            SELECT ar.*, p.vendor_id 
            FROM adoption_requests ar
            JOIN pets p ON ar.pet_id = p.id
            WHERE ar.id = ?
        `, [requestId]);

        if (requestData.length === 0) return res.status(404).json({ message: "Adoption request not found" });
        if (requestData[0].vendor_id !== vendor_id) return res.status(403).json({ message: "Not authorized to update this adoption request" });

        await pool.query('UPDATE adoption_requests SET status = ? WHERE id = ?', [status, requestId]);

        if (status === 'Rejected') {
            await pool.query('UPDATE pets SET is_available = TRUE WHERE id = ?', [requestData[0].pet_id]);
        }

        // Add Notification
        const [petInfo] = await pool.query('SELECT name FROM pets WHERE id = ?', [requestData[0].pet_id]);
        const petName = petInfo.length > 0 ? petInfo[0].name : 'a pet';

        await pool.query('INSERT INTO notifications (user_id, type, message) VALUES (?, ?, ?)', 
            [requestData[0].user_id, 'adoption', `Your adoption request for ${petName} has been ${status}.`]
        );

        res.json({ message: `Adoption request ${status} successfully` });
    } catch (error) {
        console.error("Error updating adoption request:", error);
        res.status(500).json({ message: "Server error updating request" });
    }
};

// @desc    Get adoption requests submitted by the current user
// @route   GET /api/adoption-requests/my
// @access  Private (Customer)
const getCustomerRequests = async (req, res) => {
    try {
        const user_id = req.user.id;

        const query = `
            SELECT ar.id, ar.reason, ar.status, ar.created_at, 
                   p.name as pet_name, p.breed as pet_breed, p.image_url as pet_image
            FROM adoption_requests ar
            JOIN pets p ON ar.pet_id = p.id
            WHERE ar.user_id = ?
            ORDER BY ar.created_at DESC
        `;
        const [rows] = await pool.query(query, [user_id]);

        res.json(rows);
    } catch (error) {
        console.error("Error fetching customer adoption requests:", error);
        res.status(500).json({ message: "Server error fetching adoption requests" });
    }
};

module.exports = {
    createRequest,
    getVendorRequests,
    getCustomerRequests,
    updateRequestStatus
};
