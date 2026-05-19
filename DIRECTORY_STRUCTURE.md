# Project Directory Structure 📁

For a Professional FYP Grade, maintaining a clean, modular structure is critical. Here is the recommended layout for both your React Frontend and Express Backend.

## 1. Backend Structure (Node.js & Express.js)

```text
backend/
├── config/              # Configuration files
│   └── db.js            # MySQL Database connection configuration (mysql2)
├── controllers/         # Business logic for route endpoints
│   ├── authController.js
│   ├── productController.js
│   ├── petController.js
│   └── adoptionController.js
├── middlewares/         # Custom middlewares (auth, validation, error handling)
│   ├── authMiddleware.js
│   └── errorMiddleware.js
├── models/              # Database models (if using ORM) or SQL queries
│   ├── productModel.js
│   └── petModel.js
├── routes/              # Express route definitions
│   ├── authRoutes.js
│   ├── productRoutes.js
│   ├── petRoutes.js
│   └── adoptionRoutes.js
├── utils/               # Utility helper functions
│   └── emailService.js  # Logic to send email notifications
├── .env                 # Environment variables (DB credentials, API keys)
├── .gitignore           # Ignored files (node_modules, .env)
├── server.js            # Entry point of the Express application
└── package.json         # Backend dependencies
```

## 2. Frontend Structure (React.js + Vite)

```text
frontend/
├── public/              # Static public assets (Favicon, manifest)
├── src/
│   ├── assets/          # Images, SVGs, and global CSS (Bootstrap overrides)
│   │   ├── images/
│   │   └── styles.css
│   ├── components/      # Reusable UI components
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   ├── PetCategoryCircle.jsx
│   │   ├── ProductCard.jsx
│   │   └── TestimonialCard.jsx
│   ├── pages/           # High-level route components
│   │   ├── Home.jsx
│   │   ├── Shop.jsx
│   │   ├── PetAdoption.jsx
│   │   ├── Checkout.jsx
│   │   ├── UserDashboard.jsx
│   │   └── AdminDashboard.jsx
│   ├── services/        # Centralized API calls (Axios or Fetch)
│   │   ├── api.js       # Reusable base API functions
│   │   ├── product.service.js
│   │   └── auth.service.js
│   ├── context/         # React Context API (Global state: Auth, Cart)
│   │   └── AppContext.jsx
│   ├── hooks/           # Custom React hooks
│   │   └── useCart.js
│   ├── App.jsx          # Main App component with routing setup
│   └── main.jsx         # React application entry point
├── .env                 # Frontend env variables (e.g., VITE_API_URL)
├── index.html           # HTML template
├── package.json         # Frontend dependencies
└── vite.config.js       # Vite configuration
```
