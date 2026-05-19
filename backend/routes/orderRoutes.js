const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const pool = require('../config/db');

// @desc    Create a new order & order items
// @route   POST /api/orders
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const { cartItems, totalAmount, paymentMethod } = req.body;
        const userId = req.user.id; // From protect middleware
        if (!cartItems || cartItems.length === 0) {
            return res.status(400).json({ message: "No items to order." });
        }

        // Insert into orders table
        const [orderResult] = await pool.query(
            'INSERT INTO orders (user_id, total, status) VALUES (?, ?, ?)',
            [userId, totalAmount, 'Pending']
        );
        const orderId = orderResult.insertId;

        // Insert each item into order_items
        for (const item of cartItems) {
            // Need vendor_id for the order_items table. Product/Pet has vendor_id.
            // Let's assume frontend cart item has vendor_id, or we find it.
            // FYP simplicity: Since we didn't store vendor_id in CartContext frontend (we just mapped product),
            // let's quickly fetch vendor_id from products table for each item
            const [prod] = await pool.query('SELECT vendor_id FROM products WHERE id = ?', [item.id]);
            let vendor_id = prod.length > 0 ? prod[0].vendor_id : null;

            if (!vendor_id) {
                // If it was a pet? We don't have pets in shop, only products.
                // But just in case:
                const [pet] = await pool.query('SELECT vendor_id FROM pets WHERE id = ?', [item.id]);
                if (pet.length > 0) vendor_id = pet[0].vendor_id;
            }

            if (vendor_id) {
                await pool.query(
                    'INSERT INTO order_items (order_id, product_id, vendor_id, quantity, price) VALUES (?, ?, ?, ?, ?)',
                    [orderId, item.id, vendor_id, item.quantity, item.price]
                );

                // Auto-deduct stock for the ordered product
                if (prod.length > 0) {
                    await pool.query(
                        'UPDATE products SET stock = GREATEST(stock - ?, 0) WHERE id = ?',
                        [item.quantity, item.id]
                    );
                }
            }
        }

        res.status(201).json({ message: "Order placed successfully!", orderId });
    } catch (err) {
        console.error("Order creation error:", err);
        res.status(500).json({ message: "Failed to process order" });
    }
});

// @desc    Get user's orders
// @route   GET /api/orders
// @access  Private (Customers)
router.get('/', protect, async (req, res) => {
    try {
        const userId = req.user.id;

        // Fetch orders
        const [orders] = await pool.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [userId]);

        // Fetch items for each order
        for (let order of orders) {
            const [items] = await pool.query(`
                SELECT oi.*, COALESCE(p.name, 'Deleted Product') AS name, p.image_url 
                FROM order_items oi
                LEFT JOIN products p ON oi.product_id = p.id
                WHERE oi.order_id = ?
            `, [order.id]);
            order.items = items;
        }

        res.json(orders);
    } catch (error) {
        console.error("Fetch orders error:", error);
        res.status(500).json({ message: "Failed to fetch orders" });
    }
});

module.exports = router;
