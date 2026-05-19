
require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
    try {
        const connection = await mysql.createConnection({
            uri: process.env.AIVEN_URI,
            multipleStatements: true
        });

        console.log('Connected to Aiven MySQL using URI!');

        const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
        let schema = fs.readFileSync(schemaPath, 'utf8');

        // Clean schema for Aiven (remove DB creation as we use 'defaultdb')
        schema = schema.split('\n')
            .filter(line => !line.includes('CREATE DATABASE') && !line.includes('USE petly_db'))
            .join('\n');

        await connection.query(schema);
        console.log('SUCCESS: Tables created on Aiven MySQL!');
        
        await connection.end();
    } catch (err) {
        console.error('Migration failed:', err.message);
    }
}

setupDatabase();
