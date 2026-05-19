const pool = require('../config/db');

// @desc    Add item to wishlist
// @route   POST /api/wishlist
// @access  Private
const addToWishlist = async (req, res) => {
    const { product_id, pet_id } = req.body;
    const user_id = req.user.id;

    if (!product_id && !pet_id) {
        return res.status(400).json({ message: 'Please provide product_id or pet_id' });
    }

    try {
        const [result] = await pool.query(
            'INSERT INTO wishlist (user_id, product_id, pet_id) VALUES (?, ?, ?)',
            [user_id, product_id || null, pet_id || null]
        );
        res.status(201).json({ message: 'Item added to wishlist', id: result.insertId });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Item already in wishlist' });
        }
        res.status(500).json({ message: err.message });
    }
};

// @desc    Get user wishlist
// @route   GET /api/wishlist
// @access  Private
const getWishlist = async (req, res) => {
    const user_id = req.user.id;

    try {
        // Get products in wishlist
        const [products] = await pool.query(`
            SELECT w.id as wishlist_id, p.* 
            FROM wishlist w
            JOIN products p ON w.product_id = p.id
            WHERE w.user_id = ?
        `, [user_id]);

        // Get pets in wishlist
        const [pets] = await pool.query(`
            SELECT w.id as wishlist_id, pt.* 
            FROM wishlist w
            JOIN pets pt ON w.pet_id = pt.id
            WHERE w.user_id = ?
        `, [user_id]);

        res.json({ products, pets });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Remove item from wishlist
// @route   DELETE /api/wishlist/:id
// @access  Private
const removeFromWishlist = async (req, res) => {
    const { id } = req.params;
    const user_id = req.user.id;

    try {
        const [result] = await pool.query(
            'DELETE FROM wishlist WHERE id = ? AND user_id = ?',
            [id, user_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Item not found in wishlist' });
        }

        res.json({ message: 'Item removed from wishlist' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// @desc    Check if item is in wishlist
// @route   GET /api/wishlist/check
// @access  Private
const checkWishlistStatus = async (req, res) => {
    const { product_id, pet_id } = req.query;
    const user_id = req.user.id;

    try {
        let query = 'SELECT id FROM wishlist WHERE user_id = ? AND ';
        let params = [user_id];

        if (product_id) {
            query += 'product_id = ?';
            params.push(product_id);
        } else if (pet_id) {
            query += 'pet_id = ?';
            params.push(pet_id);
        } else {
            return res.status(400).json({ message: 'Provide product_id or pet_id' });
        }

        const [rows] = await pool.query(query, params);
        res.json({ isInWishlist: rows.length > 0, wishlistId: rows.length > 0 ? rows[0].id : null });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = {
    addToWishlist,
    getWishlist,
    removeFromWishlist,
    checkWishlistStatus
};
