// ============================================================
// Smart Fruit Shop Manager - Main Server File
// This is the entry point for the backend application
// ============================================================

// Load environment variables from .env file
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');

// Initialize Express app
const app = express();

// Connect to MongoDB database
connectDB();

// ============================================================
// Middleware Setup
// ============================================================

// Enable CORS (Cross-Origin Resource Sharing) for frontend requests
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// Parse JSON request bodies (allows us to read req.body)
app.use(express.json());

// Parse URL-encoded request bodies (for form submissions)
app.use(express.urlencoded({ extended: true }));

// HTTP request logger (only in development mode)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ============================================================
// API Routes
// ============================================================

app.use('/api/auth', require('./routes/auth'));        // Login / Register
app.use('/api/shop', require('./routes/shop'));        // Shop profile
app.use('/api/income', require('./routes/income'));    // Sales / Income
app.use('/api/expenses', require('./routes/expense')); // Expenses
app.use('/api/reports', require('./routes/reports'));  // Reports & GST

// Health check endpoint — useful for checking if server is running
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Smart Fruit Shop API is running 🍎' });
});

// Handle 404 — route not found
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler — catches errors thrown in any route
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

// ============================================================
// Start Server
// ============================================================

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
