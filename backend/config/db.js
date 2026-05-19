/**
 * Database Connection Module
 * Uses `mysql2/promise` to support async/await functionality natively.
 * Implements a connection pool which is better for performance in Express apps
 * than single connections as it re-uses active connections.
 */

const mysql = require('mysql2/promise');
require('dotenv').config(); // Load environment variables

// Detect if we're using a remote host (Railway, Aiven, etc.)
const isRemoteDB = process.env.DB_HOST && !process.env.DB_HOST.includes('127.0.0.1') && !process.env.DB_HOST.includes('localhost');

// Create the connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'petly_db',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,        // Prevents Railway from dropping idle connections
    keepAliveInitialDelay: 10000, // Send keep-alive ping every 10s
    ssl: isRemoteDB ? { rejectUnauthorized: false } : undefined
});

// Self-invoking function to test the connection on startup
(async () => {
    try {
        const connection = await pool.getConnection();
        console.log('✅ Successfully connected to the MySQL database.');
        connection.release(); // release back to pool
    } catch (error) {
        console.error('❌ Failed to connect to the MySQL database:');
        console.error(error.message);
        console.warn('⚠️  Server will continue running. DB may reconnect automatically.');
        // Do NOT exit — Railway may have a brief hiccup at startup
    }
})();

module.exports = pool;
