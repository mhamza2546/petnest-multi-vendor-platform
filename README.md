# Petly 🐾 — Premium Multi-Vendor Pet E-Commerce & Adoption Platform

[![Node.js](https://img.shields.io/badge/Backend-Express.js-blue.svg)](https://expressjs.com/)
[![React](https://img.shields.io/badge/Frontend-React.js%20(Vite)-cyan.svg)](https://react.dev/)
[![MySQL](https://img.shields.io/badge/Database-MySQL-orange.svg)](https://www.mysql.com/)
[![Gemini AI](https://img.shields.io/badge/AI-Gemini%20Chatbot-purple.svg)](https://deepmind.google/technologies/gemini/)

**Petly** is a state-of-the-art, professional-grade Final Year Project (FYP) codebase. It is built as a highly responsive, modern, multi-vendor web application that seamlessly bridges pet adoption, an online e-commerce marketplace for premium pet products, and advanced AI-driven pet care assistance.

---

## 🚀 Key Features

### 🐾 1. Pet Adoption Hub
- **Dynamic Listings**: Filterable browse view for adoptable/buyable pets sorted by breed, age, price, and gender.
- **Detailed Profiles**: Displays health, vaccination, and sterilization status.
- **Adoption Request Portal**: Structured adoption forms with backend status tracking (`Pending`, `Approved`, `Rejected`).

### 🛒 2. Multi-Vendor E-Commerce Marketplace
- **Storefronts**: Registered vendors can build their customized stores, upload products, and set inventory counts.
- **Category Filtration**: Shop filters for Food, Toys, Accessories, and Health items.
- **Cart & Secure Checkout**: Comprehensive order placement workflow mapping individual order items directly to corresponding vendor inventories.

### 🤖 3. Gemini AI Pet Chatbot
- **Intelligent Virtual Assistant**: Directly integrated with **Google Gemini AI API** to answer questions on pet care, diet, training, and emergency guidelines dynamically.

### 📅 4. Vet Appointment Scheduler
- Book and manage appointments with certified veterinary professionals.

### 💊 5. Medication & Health Tracker
- Log and schedule pet medications, reminders, and health checklists.

### 📈 6. Advanced Management Dashboards
- **Admin Dashboard**: Full control over users, stores, flag listings, and approval workflows.
- **Vendor Dashboard**: Dedicated space to manage inventory, track order items, and process adoption forms.
- **Customer Dashboard**: Track past orders, active adoption requests, and wishlists.

---

## 🛠️ Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React (v18), Vite, React Router DOM, Bootstrap 5 |
| **Backend** | Node.js, Express.js, JWT, BcryptJS, Nodemail, Multer |
| **Database** | MySQL (Connection pooled via `mysql2`) |
| **AI Integration** | Google Gemini Developer API |

---

## 📁 System Architecture

```text
petly/
├── database/            # MySQL Database schema definition (.sql)
├── backend/             # Express.js REST API
│   ├── config/          # MySQL Database Connection Pooling
│   ├── controllers/     # Business logic & Database queries
│   ├── middlewares/     # Authentication & File-upload middlewares
│   ├── routes/          # Express route endpoints mapping
│   ├── uploads/         # Static storage for product/pet images
│   └── server.js        # Entry point for Backend
└── frontend/            # React + Vite Frontend
    ├── src/             # Pages, reusable UI components, styling
    └── index.html       # HTML root container
```

---

## ⚙️ Quick Installation & Setup

### 📋 Prerequisites
- **Node.js** (v16.x or higher)
- **XAMPP / WampServer** (for MySQL Database)

### 1. Database Setup
1. Open XAMPP Control Panel and start **Apache** and **MySQL**.
2. Go to **phpMyAdmin** (`http://localhost/phpmyadmin`).
3. Create a database named `petly_db` or let the automatic script run it.
4. Run the initialization command from the root folder:
   ```bash
   node backend/init-db.js
   ```
   *This automatically parses `database/schema.sql`, creates the tables, and seeds dummy records.*

### 2. Configure Environment Variables (`.env`)
Create a `.env` file in the `backend/` folder and configure the following variables:
```env
PORT=5000
NODE_ENV=development

# MySQL DB Settings
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=petly_db

# Auth
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=30d

# Gemini API Key (Required for Chatbot)
GEMINI_API_KEY=AIzaSy...your_gemini_api_key...
```

Create a `.env` file in the `frontend/` folder:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 3. Launch Development Servers
From the root folder, run:
```bash
npm run dev
```
This triggers `concurrently` to launch both development environments synchronously:
- **Backend API**: [http://localhost:5000](http://localhost:5000)
- **Frontend App**: [http://localhost:5173](http://localhost:5173)

---

## 🔑 Demo Credentials
- **Admin**: `admin@petly.com` | `admin123`
- **Vendor**: `vendor@petly.com` | `vendor123`
- **Customer**: Create a new account on the Signup Page!
