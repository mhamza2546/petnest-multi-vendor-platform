const pool = require('./config/db');

async function initBlogs() {
    try {
        console.log("Creating 'blogs' table...");
        await pool.query(`
            CREATE TABLE IF NOT EXISTS blogs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                content TEXT NOT NULL,
                excerpt TEXT,
                author VARCHAR(100) DEFAULT 'PetNest Admin',
                image_url VARCHAR(255),
                category VARCHAR(50),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log("✅ Table 'blogs' is ready.");

        // Check if table is empty
        const [rows] = await pool.query('SELECT COUNT(*) as count FROM blogs');
        if (rows[0].count === 0) {
            console.log("Seeding initial blog posts...");
            await pool.query(`
                INSERT INTO blogs (title, excerpt, content, category, image_url) VALUES 
                ('10 Essential Tips for New Puppy Owners', 'Welcoming a new puppy? Here is everything you need to know...', 'Puppies are full of energy and curiosity. To ensure a happy home, start with consistent training, a healthy diet, and regular vet checkups. Socialization is also key to a well-adjusted adult dog.', 'Dogs', 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7'),
                ('Choosing the Right Food for Your Cat', 'Nutrition is the foundation of feline health. Learn how to pick the best kibble...', 'Cats are obligate carnivores, meaning they need protein from meat. Look for food where meat is the first ingredient and avoid heavy fillers like corn or soy. Hydration is also vital, so consider mixing in wet food.', 'Cats', 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba'),
                ('The Benefits of Regular Grooming', 'Grooming isnt just about looks; it is about health!', 'Regular brushing removes loose fur, prevents matting, and allows you to check for skin issues or parasites. Professional grooming every few months is recommended for breeds with high-maintenance coats.', 'Grooming', 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7')
            `);
            console.log("✅ Seeded initial blogs.");
        }

    } catch (err) {
        console.error("❌ Failed to initialize blogs:", err.message);
    } finally {
        process.exit();
    }
}

initBlogs();
