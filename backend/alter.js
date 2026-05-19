const pool = require('./config/db');

async function alterTable() {
    try {
        console.log("Adding 'status' column to users table...");
        await pool.query(`
            ALTER TABLE users 
            ADD COLUMN status ENUM('active', 'pending', 'approved', 'rejected') 
            NOT NULL DEFAULT 'active'
        `);
        console.log("✅ Successfully added 'status' column to users table.");

        // Set all existing vendors to 'approved' (they were registered before this system)
        await pool.query(`UPDATE users SET status = 'approved' WHERE role = 'vendor'`);
        console.log("✅ All existing vendors set to 'approved'.");

        // Customers stay 'active'
        await pool.query(`UPDATE users SET status = 'active' WHERE role = 'customer'`);
        console.log("✅ All existing customers set to 'active'.");

    } catch (err) {
        if (err.code === 'ER_DUP_FIELDNAME') {
            console.log("✅ Column 'status' already exists — skipping.");
        } else {
            console.error("❌ Failed:", err.message);
        }
    } finally {
        process.exit();
    }
}

alterTable();
