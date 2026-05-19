/**
 * seed.js — Run this ONCE to insert admin and vendor users with proper bcrypt hashes.
 * Usage: node seed.js
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('./config/db');

async function seed() {
    try {
        console.log("🌱 Seeding admin and vendor users...");

        const adminHash = await bcrypt.hash('admin123', 10);
        const vendorHash = await bcrypt.hash('vendor123', 10);

        // Upsert admin (id=1)
        await pool.query(
            `INSERT INTO users (id, name, email, password, role) VALUES (1, 'Super Admin', 'admin@petly.com', ?, 'admin')
             ON DUPLICATE KEY UPDATE password = VALUES(password), name = VALUES(name)`,
            [adminHash]
        );
        console.log("✅ Admin user seeded  → admin@petly.com / admin123");

        // Upsert vendor (id=2)
        await pool.query(
            `INSERT INTO users (id, name, email, password, role) VALUES (2, 'Test Vendor', 'vendor@petly.com', ?, 'vendor')
             ON DUPLICATE KEY UPDATE password = VALUES(password), name = VALUES(name)`,
            [vendorHash]
        );
        console.log("✅ Vendor user seeded  → vendor@petly.com / vendor123");

        // Ensure store exists for vendor
        await pool.query(
            `INSERT IGNORE INTO stores (id, vendor_id, store_name, store_description) VALUES (1, 2, 'Petly Official Store', 'The original premium pet store.')`
        );
        console.log("✅ Vendor store seeded");

        console.log("\n🎉 Seeding complete! You can now login.");
        process.exit(0);
    } catch (err) {
        console.error("❌ Seed failed:", err.message);
        process.exit(1);
    }
}

seed();
