-- ==========================================
-- PET E-COMMERCE & ADOPTION SYSTEM SCHEMA (MULTI-VENDOR)
-- ==========================================
-- Run this script in phpMyAdmin or XAMPP MySQL console

CREATE DATABASE IF NOT EXISTS petly_db;
USE petly_db;

-- Wiping old tables to enforce new multi-vendor columns correctly during development
DROP TABLE IF EXISTS reviews, order_items, adoption_requests, orders, pets, products, stores, users;

-- 1. USERS TABLE (Handles Admin, Customer, and Vendor roles)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('customer', 'admin', 'vendor') DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. STORES TABLE (For Vendors)
CREATE TABLE IF NOT EXISTS stores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vendor_id INT NOT NULL UNIQUE,
    store_name VARCHAR(150) NOT NULL,
    store_description TEXT,
    logo_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vendor_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. PRODUCTS TABLE (Now linked to a Store/Vendor)
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vendor_id INT NOT NULL,
    name VARCHAR(200) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL, -- e.g. Food, Toy, Accessory
    image_url VARCHAR(255),
    stock INT DEFAULT 0,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vendor_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. PETS TABLE (Now linked to a Store/Vendor)
CREATE TABLE IF NOT EXISTS pets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vendor_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    breed VARCHAR(100) NOT NULL,
    age VARCHAR(50) NOT NULL,
    gender ENUM('Male', 'Female', 'Unknown') NOT NULL,
    health_status VARCHAR(200),
    vaccination BOOLEAN DEFAULT FALSE,
    is_available BOOLEAN DEFAULT TRUE,
    price DECIMAL(10, 2) DEFAULT 0.00,
    image_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vendor_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 5. ORDERS TABLE (Customer's overall order)
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    status ENUM('Pending', 'Shipped', 'Delivered', 'Cancelled') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 6. ORDER ITEMS (Maps products to orders and tracks which vendor sold them)
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    vendor_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (vendor_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 7. REVIEWS TABLE (Customer product reviews)
CREATE TABLE IF NOT EXISTS reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    rating INT NOT NULL CHECK(rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 8. ADOPTION REQUESTS TABLE
CREATE TABLE IF NOT EXISTS adoption_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    pet_id INT NOT NULL,
    reason TEXT,
    status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
);

-- SEEDING ADMIN (Password: admin123 generated via bcrypt in backend ideally, keeping simple hash placeholder)
INSERT IGNORE INTO users (id, name, email, password, role) VALUES 
(1, 'Super Admin', 'admin@petly.com', '$2a$10$xyz...', 'admin'),
(2, 'Test Vendor', 'vendor@petly.com', '$2a$10$xyz...', 'vendor');

INSERT IGNORE INTO stores (id, vendor_id, store_name, store_description) VALUES
(1, 2, 'Petly Official Store', 'The original premium pet store.');

-- DUMMY DATA SEEDING (Mapped to vendor_id 2)
INSERT IGNORE INTO pets (id, vendor_id, name, breed, age, gender, health_status, vaccination, is_available, price, image_url)
VALUES 
(1, 2, 'Buddy', 'Golden Retriever', '6 Months', 'Male', 'Healthy', TRUE, TRUE, 150.00, 'https://images.unsplash.com/photo-1544568100-847a948585b9'),
(2, 2, 'Luna', 'Persian Cat', '1 Year', 'Female', 'Healthy, Neutered', TRUE, TRUE, 80.00, 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba');

INSERT IGNORE INTO products (id, vendor_id, name, price, description, category, image_url, stock)
VALUES 
(1, 2, 'Premium Dog Kibble', 45.99, 'High protein dog food.', 'Food', 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119', 50),
(2, 2, 'Cat Squeaky Toy', 9.99, 'Interactive toy for cats.', 'Toy', 'https://images.unsplash.com/photo-1526336024174-e58f5cdd8e13', 100);
