const pool = require('../config/db');

// @desc    Get dashboard stats for logged in vendor
// @route   GET /api/vendor/dashboard
// @access  Private/Vendor
const getVendorDashboardStats = async (req, res) => {
    try {
        const vendor_id = req.user.id;

        // 1. Total Products
        const [productCount] = await pool.query('SELECT COUNT(*) as count FROM products WHERE vendor_id = ?', [vendor_id]);

        // 2. Active Pets
        const [petCount] = await pool.query('SELECT COUNT(*) as count FROM pets WHERE vendor_id = ? AND is_available = TRUE', [vendor_id]);

        // 3. Pending Adoptions
        const [pendingAdoptions] = await pool.query(`
            SELECT COUNT(*) as count FROM adoption_requests ar
            JOIN pets p ON ar.pet_id = p.id
            WHERE p.vendor_id = ? AND ar.status = 'Pending'
        `, [vendor_id]);

        // 4. Lifetime Sales (Only include Delivered orders)
        const [sales] = await pool.query(`
            SELECT COALESCE(SUM(oi.quantity * oi.price), 0) as total_sales
            FROM order_items oi
            JOIN orders o ON oi.order_id = o.id
            WHERE oi.vendor_id = ? AND o.status = 'Delivered'
        `, [vendor_id]);

        res.json({
            totalProducts: productCount[0].count,
            activePets: petCount[0].count,
            pendingAdoptions: pendingAdoptions[0].count,
            totalSales: sales[0].total_sales
        });
    } catch (error) {
        console.error("Error fetching vendor stats:", error);
        res.status(500).json({ message: "Server error fetching vendor dashboard stats" });
    }
};

// @desc    Get all orders for logged in vendor
// @route   GET /api/vendor/orders
// @access  Private/Vendor
const getVendorOrders = async (req, res) => {
    try {
        const vendor_id = req.user.id;

        // Fetch all orders that contain items from this vendor
        const [orders] = await pool.query(`
            SELECT 
                o.id          AS order_id,
                o.status      AS order_status,
                o.created_at  AS order_date,
                o.total       AS order_total,
                u.id          AS customer_id,
                u.name        AS customer_name,
                u.email       AS customer_email,
                oi.id         AS item_id,
                oi.quantity,
                oi.price      AS item_price,
                p.id          AS product_id,
                p.name        AS product_name,
                p.image_url   AS product_image
            FROM orders o
            JOIN order_items oi ON o.id = oi.order_id
            JOIN products p ON oi.product_id = p.id
            JOIN users u ON o.user_id = u.id
            WHERE oi.vendor_id = ?
            ORDER BY o.created_at DESC
        `, [vendor_id]);

        // Group items under their order
        const ordersMap = {};
        orders.forEach(row => {
            if (!ordersMap[row.order_id]) {
                ordersMap[row.order_id] = {
                    id: row.order_id,
                    status: row.order_status,
                    created_at: row.order_date,
                    total: row.order_total,
                    customer: { id: row.customer_id, name: row.customer_name, email: row.customer_email },
                    items: []
                };
            }
            ordersMap[row.order_id].items.push({
                id: row.item_id,
                quantity: row.quantity,
                price: row.item_price,
                product: { id: row.product_id, name: row.product_name, image_url: row.product_image }
            });
        });

        res.json(Object.values(ordersMap));
    } catch (error) {
        console.error("Error fetching vendor orders:", error);
        res.status(500).json({ message: "Server error fetching vendor orders" });
    }
};

// @desc    Get all products for logged in vendor
// @route   GET /api/vendor/products
// @access  Private/Vendor
const getVendorProducts = async (req, res) => {
    try {
        const vendor_id = req.user.id;
        const [products] = await pool.query('SELECT * FROM products WHERE vendor_id = ? ORDER BY created_at DESC', [vendor_id]);
        res.json(products);
    } catch (error) {
        console.error("Error fetching vendor products:", error);
        res.status(500).json({ message: "Server error fetching vendor products" });
    }
};

// @desc    Get all pets for logged in vendor
// @route   GET /api/vendor/pets
// @access  Private/Vendor
const getVendorPets = async (req, res) => {
    try {
        const vendor_id = req.user.id;
        const [pets] = await pool.query('SELECT * FROM pets WHERE vendor_id = ? ORDER BY created_at DESC', [vendor_id]);
        res.json(pets);
    } catch (error) {
        console.error("Error fetching vendor pets:", error);
        res.status(500).json({ message: "Server error fetching vendor pets" });
    }
};

// @desc    Update order status
// @route   PUT /api/vendor/orders/:id/status
// @access  Private/Vendor
const updateOrderStatus = async (req, res) => {
    try {
        const orderId = req.params.id;
        const vendor_id = req.user.id;
        const { status } = req.body;

        // Verify the vendor has items in this order before letting them update it
        const [check] = await pool.query('SELECT id FROM order_items WHERE order_id = ? AND vendor_id = ? LIMIT 1', [orderId, vendor_id]);
        if (check.length === 0) {
            return res.status(403).json({ message: "Not authorized to update this order" });
        }

        const validStatuses = ['Pending', 'Shipped', 'Delivered', 'Cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: "Invalid status" });
        }

        await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);

        // Get Customer ID to notify
        const [orderData] = await pool.query('SELECT user_id FROM orders WHERE id = ?', [orderId]);
        if (orderData.length > 0) {
            await pool.query('INSERT INTO notifications (user_id, type, message) VALUES (?, ?, ?)', 
                [orderData[0].user_id, 'order', `Your order #${orderId} is now ${status}.`]
            );
        }

        res.json({ message: "Order status updated successfully" });
    } catch (error) {
        console.error("Error updating order status:", error);
        res.status(500).json({ message: "Server error updating order status" });
    }
};

module.exports = {
    getVendorDashboardStats,
    getVendorOrders,
    getVendorProducts,
    getVendorPets,
    updateOrderStatus
};
