const pool = require('../config/db');

// @desc    Get all blogs
// @route   GET /api/blogs
// @access  Public
const getBlogs = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM blogs ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        console.error("Error fetching blogs:", error);
        res.status(500).json({ message: "Server error fetching blogs" });
    }
};

// @desc    Get blog by ID
// @route   GET /api/blogs/:id
// @access  Public
const getBlogById = async (req, res) => {
    try {
        const blogId = req.params.id;
        const [rows] = await pool.query('SELECT * FROM blogs WHERE id = ?', [blogId]);

        if (rows.length === 0) {
            return res.status(404).json({ message: "Blog post not found" });
        }
        res.json(rows[0]);
    } catch (error) {
        console.error("Error fetching blog details:", error);
        res.status(500).json({ message: "Server error fetching blog details" });
    }
};

module.exports = {
    getBlogs,
    getBlogById
};
