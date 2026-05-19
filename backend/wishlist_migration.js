const pool = require('./config/db');

async function migrate() {
    try {
        console.log('--- Starting Wishlist Migration ---');
        
        const createWishlistTable = `
            CREATE TABLE IF NOT EXISTS wishlist (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                product_id INT DEFAULT NULL,
                pet_id INT DEFAULT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
                FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE,
                UNIQUE KEY unique_user_product (user_id, product_id),
                UNIQUE KEY unique_user_pet (user_id, pet_id)
            );
        `;

        await pool.query(createWishlistTable);
        console.log('✅ Wishlist table created or already exists.');

        process.exit(0);
    } catch (err) {
        console.error('❌ Migration failed:', err.message);
        process.exit(1);
    }
}

migrate();
