const pool = require('../config/db');
const sendEmail = require('../utils/sendEmail');

// @desc    Get system-wide admin dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getAdminDashboardStats = async (req, res) => {
    try {
        // 0. Pending Vendor Approvals
        const [pending] = await pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'vendor' AND status = 'pending'");

        // 1. Total Users
        const [users] = await pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'customer'");

        // 2. Total Vendors
        const [vendors] = await pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'vendor'");

        // 3. Total Revenue
        const [revenue] = await pool.query("SELECT COALESCE(SUM(quantity * price), 0) as total_revenue FROM order_items");

        // 4. Total Active Adoptions
        const [adoptions] = await pool.query("SELECT COUNT(*) as count FROM adoption_requests WHERE status = 'Pending'");

        // 5. Recent Vendors (For the table)
        const [recentVendors] = await pool.query(`
            SELECT s.store_name, u.name as owner_name, u.created_at, 'Approved' as status
            FROM stores s
            JOIN users u ON s.vendor_id = u.id
            ORDER BY u.created_at DESC
            LIMIT 5
        `);

        res.json({
            totalUsers: users[0].count,
            totalVendors: vendors[0].count,
            totalRevenue: revenue[0].total_revenue,
            activeAdoptions: adoptions[0].count,
            pendingVendors: pending[0].count,
            recentVendors
        });

    } catch (error) {
        console.error("Error fetching admin stats:", error);
        res.status(500).json({ message: "Server error fetching admin dashboard stats" });
    }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
    try {
        const [users] = await pool.query(
            'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC'
        );
        res.json(users);
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({ message: "Server error fetching users" });
    }
};

// @desc    Get all vendors with their store info
// @route   GET /api/admin/vendors
// @access  Private/Admin
const getAllVendors = async (req, res) => {
    try {
        const [vendors] = await pool.query(`
            SELECT u.id, u.name, u.email, u.created_at, u.status,
                   s.store_name, s.store_description, s.logo_url,
                   COUNT(DISTINCT p.id) AS total_products,
                   COUNT(DISTINCT pet.id) AS total_pets
            FROM users u
            LEFT JOIN stores s ON u.id = s.vendor_id
            LEFT JOIN products p ON u.id = p.vendor_id
            LEFT JOIN pets pet ON u.id = pet.vendor_id
            WHERE u.role = 'vendor'
            GROUP BY u.id, s.id
            ORDER BY u.created_at DESC
        `);
        res.json(vendors);
    } catch (error) {
        console.error("Error fetching vendors:", error);
        res.status(500).json({ message: "Server error fetching vendors" });
    }
};

// @desc    Get pending vendor applications
// @route   GET /api/admin/vendors/pending
// @access  Private/Admin
const getPendingVendors = async (req, res) => {
    try {
        const [vendors] = await pool.query(`
            SELECT u.id, u.name, u.email, u.created_at, u.status,
                   s.store_name, s.store_description
            FROM users u
            LEFT JOIN stores s ON u.id = s.vendor_id
            WHERE u.role = 'vendor' AND u.status = 'pending'
            ORDER BY u.created_at DESC
        `);
        res.json(vendors);
    } catch (error) {
        console.error("Error fetching pending vendors:", error);
        res.status(500).json({ message: "Server error fetching pending vendors" });
    }
};

// @desc    Approve a vendor
// @route   PUT /api/admin/vendors/:id/approve
// @access  Private/Admin
const approveVendor = async (req, res) => {
    try {
        const vendorId = req.params.id;
        const [vendorRows] = await pool.query('SELECT name, email FROM users WHERE id = ? AND role = ?', [vendorId, 'vendor']);
        if (vendorRows.length === 0) return res.status(404).json({ message: 'Vendor not found' });

        const vendor = vendorRows[0];
        await pool.query('UPDATE users SET status = ? WHERE id = ?', ['approved', vendorId]);

        // Notify vendor
        sendEmail({
            email: vendor.email,
            subject: '🎉 Your PetNest Vendor Account is Approved!',
            html: `
                <div style="font-family: Arial, sans-serif; color: #333; padding: 20px;">
                    <h2 style="color: #28a745;">Congratulations, ${vendor.name}!</h2>
                    <p>Your vendor account on <strong>PetNest Marketplace</strong> has been <strong style="color:#28a745;">approved</strong> by the admin.</p>
                    <p>You can now login to your vendor dashboard and start listing your products and pets.</p>
                    <a href="http://localhost:5173/login" style="display:inline-block; margin-top:15px; padding:10px 25px; background:#ff6b6b; color:#fff; border-radius:25px; text-decoration:none; font-weight:bold;">Login to Dashboard</a>
                    <p style="color:#888; font-size:12px; margin-top:20px;">© ${new Date().getFullYear()} PetNest Marketplace.</p>
                </div>
            `
        }).catch(err => console.error('Vendor approval email failed:', err));

        res.json({ message: `Vendor "${vendor.name}" approved successfully!` });
    } catch (error) {
        console.error("Error approving vendor:", error);
        res.status(500).json({ message: "Server error approving vendor" });
    }
};

// @desc    Reject a vendor
// @route   PUT /api/admin/vendors/:id/reject
// @access  Private/Admin
const rejectVendor = async (req, res) => {
    try {
        const vendorId = req.params.id;
        const [vendorRows] = await pool.query('SELECT name, email FROM users WHERE id = ? AND role = ?', [vendorId, 'vendor']);
        if (vendorRows.length === 0) return res.status(404).json({ message: 'Vendor not found' });

        const vendor = vendorRows[0];
        await pool.query('UPDATE users SET status = ? WHERE id = ?', ['rejected', vendorId]);

        // Notify vendor
        sendEmail({
            email: vendor.email,
            subject: '❌ PetNest Vendor Application Update',
            html: `
                <div style="font-family: Arial, sans-serif; color: #333; padding: 20px;">
                    <h2 style="color: #dc3545;">Application Status Update</h2>
                    <p>Dear <strong>${vendor.name}</strong>,</p>
                    <p>Unfortunately, your vendor application on <strong>PetNest Marketplace</strong> has been <strong style="color:#dc3545;">rejected</strong> by the admin.</p>
                    <p>If you believe this is a mistake, please contact our support team.</p>
                    <p style="color:#888; font-size:12px; margin-top:20px;">© ${new Date().getFullYear()} PetNest Marketplace.</p>
                </div>
            `
        }).catch(err => console.error('Vendor rejection email failed:', err));

        res.json({ message: `Vendor "${vendor.name}" rejected.` });
    } catch (error) {
        console.error("Error rejecting vendor:", error);
        res.status(500).json({ message: "Server error rejecting vendor" });
    }
};

// @desc    Delete a user by ID
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
    try {
        const userId = req.params.id;
        // Prevent deleting self
        if (parseInt(userId) === req.user.id) {
            return res.status(400).json({ message: "You cannot delete your own account" });
        }
        await pool.query('DELETE FROM users WHERE id = ?', [userId]);
        res.json({ message: "User deleted successfully" });
    } catch (error) {
        console.error("Error deleting user:", error);
        res.status(500).json({ message: "Server error deleting user" });
    }
};

// @desc    Get all orders across the platform
// @route   GET /api/admin/orders
// @access  Private/Admin
const getAllOrders = async (req, res) => {
    try {
        const [orders] = await pool.query(`
            SELECT o.id, o.total, o.status, o.created_at,
                   u.name as customer_name, u.email as customer_email,
                   COUNT(oi.id) as item_count
            FROM orders o
            JOIN users u ON o.user_id = u.id
            LEFT JOIN order_items oi ON o.id = oi.order_id
            GROUP BY o.id
            ORDER BY o.created_at DESC
        `);
        res.json(orders);
    } catch (error) {
        console.error("Error fetching all orders:", error);
        res.status(500).json({ message: "Server error fetching orders" });
    }
};

// @desc    Get all products across the platform
// @route   GET /api/admin/products
// @access  Private/Admin
const getAllProducts = async (req, res) => {
    try {
        const [products] = await pool.query(`
            SELECT p.id, p.name, p.price, p.category, p.stock, p.image_url,
                   u.name as vendor_name
            FROM products p
            JOIN users u ON p.vendor_id = u.id
            ORDER BY p.id DESC
        `);
        res.json(products);
    } catch (error) {
        console.error("Error fetching all products:", error);
        res.status(500).json({ message: "Server error fetching products" });
    }
};

// @desc    Get all adoption requests
// @route   GET /api/admin/adoptions
// @access  Private/Admin
const getAllAdoptions = async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT ar.id, ar.reason, ar.status, ar.created_at,
                   u.name as customer_name, p.name as pet_name, p.breed
            FROM adoption_requests ar
            JOIN users u ON ar.user_id = u.id
            JOIN pets p ON ar.pet_id = p.id
            ORDER BY ar.created_at DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error("Error fetching adoptions:", error);
        res.status(500).json({ message: "Server error fetching adoptions" });
    }
};

// @desc    Update order status (Admin or Vendor)
// @route   PUT /api/admin/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
        res.json({ message: 'Order status updated successfully' });
    } catch (error) {
        console.error("Error updating order status:", error);
        res.status(500).json({ message: "Server error updating order status" });
    }
};

// @desc    Delete a product (Admin power)
// @route   DELETE /api/admin/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
    try {
        await pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        console.error("Error deleting product:", error);
        res.status(500).json({ message: "Server error deleting product" });
    }
};

module.exports = {
    getAdminDashboardStats,
    getAllUsers,
    getAllVendors,
    getPendingVendors,
    approveVendor,
    rejectVendor,
    deleteUser,
    getAllOrders,
    getAllProducts,
    getAllAdoptions,
    updateOrderStatus,
    deleteProduct
};
