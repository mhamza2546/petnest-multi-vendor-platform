const pool = require('./config/db');

async function checkOrders() {
    try {
        const [orders] = await pool.query('SELECT * FROM orders');
        const [orderItems] = await pool.query('SELECT * FROM order_items');
        console.log("Orders:", orders);
        console.log("Order Items:", orderItems);
    } catch (err) {
        console.error("Failed:", err.message);
    } finally {
        process.exit();
    }
}

checkOrders();
