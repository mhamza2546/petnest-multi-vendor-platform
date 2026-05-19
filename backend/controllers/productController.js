const pool = require('../config/db');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
    try {
        const { category, search, minPrice, maxPrice } = req.query;
        let query = 'SELECT * FROM products WHERE is_available = TRUE';
        const params = [];

        if (category && category !== 'All') {
            query += ' AND category = ?';
            params.push(category);
        }

        if (search) {
            query += ' AND (name LIKE ? OR description LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }

        if (minPrice) {
            query += ' AND price >= ?';
            params.push(minPrice);
        }

        if (maxPrice) {
            query += ' AND price <= ?';
            params.push(maxPrice);
        }

        const [rows] = await pool.query(query, params);
        res.json(rows);
    } catch (error) {
        console.error("Error fetching products:", error);
        res.status(500).json({ message: "Server error fetching products" });
    }
};

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
    try {
        const productId = req.params.id;
        const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [productId]);

        if (rows.length === 0) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.json(rows[0]);
    } catch (error) {
        console.error("Error fetching product details:", error);
        res.status(500).json({ message: "Server error fetching product details" });
    }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Vendor
    const createProduct = async (req, res) => {
    try {
        const { name, price, description, category, image_url, stock, is_available } = req.body;
        const vendor_id = req.user.id; // From authMiddleware

        if (!name || !price || !category) {
            return res.status(400).json({ message: "Name, price, and category are required" });
        }

        const [result] = await pool.query(
            'INSERT INTO products (vendor_id, name, price, description, category, image_url, stock, is_available) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [vendor_id, name, price, description, category, image_url, stock || 0, is_available === undefined ? true : is_available]
        );

        res.status(201).json({ message: "Product created successfully", productId: result.insertId });
    } catch (error) {
        console.error("Error creating product:", error);
        res.status(500).json({ message: "Server error creating product" });
    }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Vendor
const updateProduct = async (req, res) => {
    try {
        const productId = req.params.id;
        const vendor_id = req.user.id;
        const { name, price, description, category, image_url, stock, is_available } = req.body;

        // Check ownership
        const [existing] = await pool.query('SELECT * FROM products WHERE id = ?', [productId]);
        if (existing.length === 0) return res.status(404).json({ message: "Product not found" });
        if (existing[0].vendor_id !== vendor_id) return res.status(403).json({ message: "Not authorized to update this product" });

        await pool.query(
            'UPDATE products SET name=?, price=?, description=?, category=?, image_url=?, stock=?, is_available=? WHERE id=?',
            [name, price, description, category, image_url, stock, is_available === undefined ? existing[0].is_available : is_available, productId]
        );

        res.json({ message: "Product updated successfully" });
    } catch (error) {
        console.error("Error updating product:", error);
        res.status(500).json({ message: "Server error updating product" });
    }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Vendor
const deleteProduct = async (req, res) => {
    try {
        const productId = req.params.id;
        const vendor_id = req.user.id;

        // Check ownership
        const [existing] = await pool.query('SELECT * FROM products WHERE id = ?', [productId]);
        if (existing.length === 0) return res.status(404).json({ message: "Product not found" });
        if (existing[0].vendor_id !== vendor_id) return res.status(403).json({ message: "Not authorized to delete this product" });

        await pool.query('DELETE FROM products WHERE id = ?', [productId]);
        res.json({ message: "Product deleted successfully" });
    } catch (error) {
        console.error("Error deleting product:", error);
        res.status(500).json({ message: "Server error deleting product" });
    }
};

// @desc    Add a review for a product
// @route   POST /api/products/:id/reviews
// @access  Private/Customer
const addReview = async (req, res) => {
    try {
        const productId = req.params.id;
        const userId = req.user.id;
        const { rating, comment } = req.body;

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ message: "Please provide a valid rating between 1 and 5" });
        }

        // Check if already reviewed (optional but good practice)
        const [existing] = await pool.query('SELECT * FROM reviews WHERE user_id = ? AND product_id = ?', [userId, productId]);
        if (existing.length > 0) {
            return res.status(400).json({ message: "You have already reviewed this product" });
        }

        await pool.query(
            'INSERT INTO reviews (user_id, product_id, rating, comment) VALUES (?, ?, ?, ?)',
            [userId, productId, rating, comment || '']
        );

        res.status(201).json({ message: "Review added successfully" });
    } catch (error) {
        console.error("Error adding review:", error);
        res.status(500).json({ message: "Server error adding review" });
    }
};

// @desc    Get all reviews for a product
// @route   GET /api/products/:id/reviews
// @access  Public
const getProductReviews = async (req, res) => {
    try {
        const productId = req.params.id;

        const [reviews] = await pool.query(`
            SELECT r.*, u.name as user_name 
            FROM reviews r 
            JOIN users u ON r.user_id = u.id 
            WHERE r.product_id = ? 
            ORDER BY r.created_at DESC
        `, [productId]);

        res.json(reviews);
    } catch (error) {
        console.error("Error fetching reviews:", error);
        res.status(500).json({ message: "Server error fetching reviews" });
    }
};

// @desc    Get AI-based product recommendations for a user
// @route   GET /api/products/recommendations
// @access  Private/Customer
const getRecommendations = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        let userId = null;

        // Try to get user if token is present
        if (authHeader && authHeader.startsWith('Bearer')) {
            try {
                const token = authHeader.split(' ')[1];
                const jwt = require('jsonwebtoken');
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                userId = decoded.id;
            } catch (err) {
                // Token invalid, treat as guest
            }
        }

        let recommendations = [];

        if (userId) {
            // 1. Find categories of products the user has ordered before
            const [pastOrders] = await pool.query(`
                SELECT DISTINCT p.category 
                FROM order_items oi
                JOIN orders o ON oi.order_id = o.id
                JOIN products p ON oi.product_id = p.id
                WHERE o.user_id = ?
                LIMIT 3
            `, [userId]);

            if (pastOrders.length > 0) {
                const categories = pastOrders.map(row => row.category);
                const [rows] = await pool.query(
                    'SELECT * FROM products WHERE category IN (?) AND is_available = TRUE LIMIT 4',
                    [categories]
                );
                recommendations = rows;
            }
        }

        // 3. Fallback: If no history or no recommendations found, just get the latest featured products
        if (recommendations.length < 4) {
            const [fallback] = await pool.query(
                'SELECT * FROM products WHERE is_available = TRUE ORDER BY created_at DESC LIMIT 4'
            );
            // Merge and ensure unique IDs
            const merged = [...recommendations, ...fallback];
            recommendations = Array.from(new Set(merged.map(a => a.id)))
                .map(id => merged.find(a => a.id === id))
                .slice(0, 4);
        }

        res.json(recommendations);
    } catch (error) {
        console.error("Error fetching recommendations:", error);
        res.status(500).json({ message: "Server error fetching recommendations" });
    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    addReview,
    getProductReviews,
    getRecommendations
};
