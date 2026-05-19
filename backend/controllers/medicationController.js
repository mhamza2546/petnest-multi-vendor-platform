const pool = require('../config/db');

// @desc    Get all medications for the current user
// @route   GET /api/medications
// @access  Private
const getMyMedications = async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM pet_medications WHERE user_id = ? ORDER BY created_at DESC',
            [req.user.id]
        );
        res.json(rows);
    } catch (error) {
        console.error("Error fetching medications:", error);
        res.status(500).json({ message: "Server error fetching medications" });
    }
};

// @desc    Add a new medication record
// @route   POST /api/medications
// @access  Private
const addMedication = async (req, res) => {
    try {
        const { pet_name, medication_name, dosage, frequency, start_date, end_date, notes } = req.body;
        
        if (!pet_name || !medication_name) {
            return res.status(400).json({ message: "Pet name and medication name are required" });
        }

        const [result] = await pool.query(
            'INSERT INTO pet_medications (user_id, pet_name, medication_name, dosage, frequency, start_date, end_date, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [req.user.id, pet_name, medication_name, dosage, frequency, start_date, end_date, notes]
        );

        res.status(201).json({ 
            message: "Medication record added successfully", 
            medicationId: result.insertId 
        });
    } catch (error) {
        console.error("Error adding medication:", error);
        res.status(500).json({ message: "Server error adding medication" });
    }
};

// @desc    Update medication status
// @route   PUT /api/medications/:id
// @access  Private
const updateMedicationStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const [result] = await pool.query(
            'UPDATE pet_medications SET status = ? WHERE id = ? AND user_id = ?',
            [status, req.params.id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Record not found or unauthorized" });
        }

        res.json({ message: "Status updated successfully" });
    } catch (error) {
        console.error("Error updating medication status:", error);
        res.status(500).json({ message: "Server error updating status" });
    }
};

// @desc    Delete a medication record
// @route   DELETE /api/medications/:id
// @access  Private
const deleteMedication = async (req, res) => {
    try {
        const [result] = await pool.query(
            'DELETE FROM pet_medications WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Record not found or unauthorized" });
        }

        res.json({ message: "Record deleted successfully" });
    } catch (error) {
        console.error("Error deleting medication:", error);
        res.status(500).json({ message: "Server error deleting medication" });
    }
};

module.exports = {
    getMyMedications,
    addMedication,
    updateMedicationStatus,
    deleteMedication
};
