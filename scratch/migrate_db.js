
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
    const connection = await mysql.createConnection({
        host: 'switchyard.proxy.rlwy.net',
        port: 58414,
        user: 'root',
        password: 'DvNqvUEDVcViYRUZKvZGZCKeaAShBNHc',
        database: 'railway',
        multipleStatements: true
    });

    console.log('Connected to live MySQL database!');

    const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
    let schema = fs.readFileSync(schemaPath, 'utf8');

    // Remove "CREATE DATABASE" and "USE" statements as we are already connected to 'railway' database
    schema = schema.replace(/CREATE DATABASE IF NOT EXISTS petly_db;/g, '');
    schema = schema.replace(/USE petly_db;/g, '');

    try {
        await connection.query(schema);
        console.log('Tables created successfully on Railway!');
    } catch (err) {
        console.error('Error creating tables:', err);
    } finally {
        await connection.end();
    }
}

setupDatabase();
