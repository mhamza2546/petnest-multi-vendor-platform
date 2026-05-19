const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
    console.log("Connecting to MySQL to initialize the database...");

    try {
        // Connect without selecting a database first
        const connection = await mysql.createConnection({
            host: '127.0.0.1',
            user: 'root',
            password: '',
            multipleStatements: true // Allows running the entire script at once
        });

        const sqlFilePath = path.join(__dirname, '../database/schema.sql');
        const sql = fs.readFileSync(sqlFilePath, 'utf8');

        console.log("Running schema.sql...");
        await connection.query(sql);

        console.log("✅ Database 'petly_db' created and seeded successfully!");
        await connection.end();
        process.exit(0);

    } catch (error) {
        console.error("❌ Failed to initialize database:", error.message);
        if (error.code === 'ECONNREFUSED') {
            console.error("-> PLEASE MAKE SURE XAMPP MYSQL IS RUNNING.");
        }
        process.exit(1);
    }
}

setupDatabase();
