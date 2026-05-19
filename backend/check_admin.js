require('dotenv').config();
const mysql = require('mysql2/promise');

async function checkAdmin() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST || '127.0.0.1',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'petly_db'
    });
    const [rows] = await pool.query('SELECT id, name, email, role FROM users WHERE role = "admin"');
    console.log('Admin accounts found:', rows.length);
    rows.forEach(r => console.log(r));
    await pool.end();
}

checkAdmin().catch(console.error);
