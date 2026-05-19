
require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.AIVEN_HOST,
            port: parseInt(process.env.AIVEN_PORT) || 16695,
            user: process.env.AIVEN_USER,
            password: process.env.AIVEN_PASSWORD,
            database: process.env.AIVEN_DATABASE,
            multipleStatements: true,
            ssl: {
                rejectUnauthorized: false
            }
        });

        console.log('Connected to Aiven MySQL!');

        const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
        let schema = fs.readFileSync(schemaPath, 'utf8');

        schema = schema.replace(/CREATE DATABASE IF NOT EXISTS petly_db;/g, '');
        schema = schema.replace(/USE petly_db;/g, '');

        await connection.query(schema);
        console.log('SUCCESS: Tables created on Aiven MySQL!');
        
        await connection.end();
    } catch (err) {
        console.error('Migration failed:', err.message);
    }
}

setupDatabase();
