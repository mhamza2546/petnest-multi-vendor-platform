const pool = require('./config/db');

async function initAppointments() {
    try {
        console.log("Creating 'appointments' table...");
        await pool.query(`
            CREATE TABLE IF NOT EXISTS appointments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                service_name VARCHAR(100) NOT NULL,
                customer_name VARCHAR(100) NOT NULL,
                customer_email VARCHAR(100),
                customer_phone VARCHAR(20) NOT NULL,
                appointment_date DATE NOT NULL,
                appointment_time TIME NOT NULL,
                status ENUM('pending', 'confirmed', 'completed', 'cancelled') DEFAULT 'pending',
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
            )
        `);
        console.log("✅ Table 'appointments' is ready.");
    } catch (err) {
        console.error("❌ Failed to initialize appointments:", err.message);
    } finally {
        process.exit();
    }
}

initAppointments();
