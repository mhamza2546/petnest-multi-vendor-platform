const mysql = require('mysql2/promise');

async function run() {
    try {
        const pool = mysql.createPool({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'petly_db'
        });

        // Get customers
        const [users] = await pool.query("SELECT * FROM users WHERE role = 'customer'");
        if (users.length === 0) {
            console.log("No customers found.");
            process.exit(0);
        }

        const userId = users[0].id; // or 4 based on earlier run

        const [orders] = await pool.query("SELECT * FROM orders WHERE user_id = ?", [userId]);
        
        for (let order of orders) {
            const [items] = await pool.query(`
                SELECT oi.*, p.name 
                FROM order_items oi
                LEFT JOIN products p ON oi.product_id = p.id
                WHERE oi.order_id = ?
            `, [order.id]);
            order.items = items;
        }

        console.log(JSON.stringify(orders, null, 2));
    } catch (e) {
        console.error(e);
    }
    process.exit(0);
}

run();
