const pool = require('../config/db');

// @desc    Get all available pets
// @route   GET /api/pets
// @access  Public
const getPets = async (req, res) => {
    try {
        const { search, breed, gender, age } = req.query;
        let query = 'SELECT * FROM pets WHERE is_available = TRUE';
        const params = [];

        if (search) {
            query += ' AND (name LIKE ? OR breed LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }

        if (breed) {
            query += ' AND breed = ?';
            params.push(breed);
        }

        if (gender) {
            query += ' AND gender = ?';
            params.push(gender);
        }

        if (age) {
            query += ' AND age = ?';
            params.push(age);
        }

        const [rows] = await pool.query(query, params);
        res.json(rows);
    } catch (error) {
        console.error("Error fetching pets:", error);
        res.status(500).json({ message: "Server error fetching pets" });
    }
};

// @desc    Get pet by ID
// @route   GET /api/pets/:id
// @access  Public
const getPetById = async (req, res) => {
    try {
        const petId = req.params.id;
        const [rows] = await pool.query('SELECT * FROM pets WHERE id = ?', [petId]);

        if (rows.length === 0) {
            return res.status(404).json({ message: "Pet not found" });
        }
        res.json(rows[0]);
    } catch (error) {
        console.error("Error fetching pet details:", error);
        res.status(500).json({ message: "Server error fetching pet details" });
    }
};

// @desc    Create a pet profile
// @route   POST /api/pets
// @access  Private/Vendor
const createPet = async (req, res) => {
    try {
        const { name, breed, age, gender, health_status, vaccination, is_available, price, image_url } = req.body;
        const vendor_id = req.user.id;

        if (!name || !breed || !age || !gender) {
            return res.status(400).json({ message: "Name, breed, age, and gender are required" });
        }

        const [result] = await pool.query(
            'INSERT INTO pets (vendor_id, name, breed, age, gender, health_status, vaccination, is_available, price, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [vendor_id, name, breed, age, gender, health_status || '', vaccination || false, is_available !== undefined ? is_available : true, price || 0, image_url || '']
        );

        res.status(201).json({ message: "Pet created successfully", petId: result.insertId });
    } catch (error) {
        console.error("Error creating pet:", error);
        res.status(500).json({ message: "Server error creating pet" });
    }
};

// @desc    Update a pet profile
// @route   PUT /api/pets/:id
// @access  Private/Vendor
const updatePet = async (req, res) => {
    try {
        const petId = req.params.id;
        const vendor_id = req.user.id;
        const { name, breed, age, gender, health_status, vaccination, is_available, price, image_url } = req.body;

        // Check ownership
        const [existing] = await pool.query('SELECT * FROM pets WHERE id = ?', [petId]);
        if (existing.length === 0) return res.status(404).json({ message: "Pet not found" });
        if (existing[0].vendor_id !== vendor_id) return res.status(403).json({ message: "Not authorized to update this pet" });

        await pool.query(
            'UPDATE pets SET name=?, breed=?, age=?, gender=?, health_status=?, vaccination=?, is_available=?, price=?, image_url=? WHERE id=?',
            [name, breed, age, gender, health_status, vaccination, is_available, price, image_url, petId]
        );

        res.json({ message: "Pet updated successfully" });
    } catch (error) {
        console.error("Error updating pet:", error);
        res.status(500).json({ message: "Server error updating pet" });
    }
};

// @desc    Delete a pet
// @route   DELETE /api/pets/:id
// @access  Private/Vendor
const deletePet = async (req, res) => {
    try {
        const petId = req.params.id;
        const vendor_id = req.user.id;

        // Check ownership
        const [existing] = await pool.query('SELECT * FROM pets WHERE id = ?', [petId]);
        if (existing.length === 0) return res.status(404).json({ message: "Pet not found" });
        if (existing[0].vendor_id !== vendor_id) return res.status(403).json({ message: "Not authorized to delete this pet" });

        await pool.query('DELETE FROM pets WHERE id = ?', [petId]);
        res.json({ message: "Pet deleted successfully" });
    } catch (error) {
        console.error("Error deleting pet:", error);
        res.status(500).json({ message: "Server error deleting pet" });
    }
};

module.exports = {
    getPets,
    getPetById,
    createPet,
    updatePet,
    deletePet
};
