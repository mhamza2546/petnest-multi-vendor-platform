const pool = require('./config/db');

async function testQuery() {
    try {
        const vendor_id = 2; // Assuming test vendor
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
        
        console.log("Orders:", JSON.stringify(orders, null, 2));
    } catch (err) {
        console.error("Failed:", err.message);
    } finally {
        process.exit();
    }
}

testQuery();
