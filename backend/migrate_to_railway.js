
require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.RAILWAY_HOST,
            port: parseInt(process.env.RAILWAY_PORT) || 58414,
            user: process.env.RAILWAY_USER,
            password: process.env.RAILWAY_PASSWORD,
            database: process.env.RAILWAY_DATABASE,
            multipleStatements: true
        });

        console.log('Connected to live MySQL database on Railway!');

        const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
        let schema = fs.readFileSync(schemaPath, 'utf8');

        // Remove DB specific setup as Railway handles it
        schema = schema.replace(/CREATE DATABASE IF NOT EXISTS petly_db;/g, '');
        schema = schema.replace(/USE petly_db;/g, '');

        await connection.query(schema);
        console.log('SUCCESS: All tables and seed data created on Railway!');
        
        await connection.end();
    } catch (err) {
        console.error('Migration failed:', err.message);
    }
}

setupDatabase();
