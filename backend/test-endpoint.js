const http = require('http');
const mysql = require('mysql2/promise');
const jwt = require('jsonwebtoken');

async function run() {
    try {
        const pool = mysql.createPool({ host: 'localhost', user: 'root', password: '', database: 'petly_db' });
        const [users] = await pool.query('SELECT * FROM users WHERE role = "customer"');
        if (users.length === 0) { console.log('No users found'); process.exit(0); }
        
        const token = jwt.sign({ id: users[0].id }, process.env.JWT_SECRET || 'fallback_secret_for_fyp_petly', { expiresIn: '30d' });

        http.get('http://localhost:5000/api/orders', {
            headers: { 'Authorization': 'Bearer ' + token }
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                console.log('STATUS:', res.statusCode);
                console.log('BODY:', data);
                process.exit(0);
            });
        }).on('error', console.error);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
run();
