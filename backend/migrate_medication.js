const pool = require('./config/db');

async function migrate() {
    try {
        const query = `
            CREATE TABLE IF NOT EXISTS pet_medications (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                pet_name VARCHAR(100) NOT NULL,
                medication_name VARCHAR(200) NOT NULL,
                dosage VARCHAR(100),
                frequency VARCHAR(100),
                start_date DATE,
                end_date DATE,
                notes TEXT,
                status ENUM('active', 'completed', 'discontinued') DEFAULT 'active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `;
        await pool.query(query);
        console.log("pet_medications table created successfully");
        process.exit(0);
    } catch (err) {
        console.error("Migration failed:", err);
        process.exit(1);
    }
}

migrate();
