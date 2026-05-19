const pool = require('./config/db');

async function checkProducts() {
    try {
        const [prod11] = await pool.query('SELECT * FROM products WHERE id = 11');
        const [pet11] = await pool.query('SELECT * FROM pets WHERE id = 11');
        console.log("Product 11:", prod11);
        console.log("Pet 11:", pet11);
    } catch (err) {
        console.error("Failed:", err.message);
    } finally {
        process.exit();
    }
}

checkProducts();
