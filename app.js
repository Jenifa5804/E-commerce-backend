const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const errorMiddleware = require('./middlewares/errorMiddleware');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

// Initialize app
const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // To parse JSON request bodies

// Import Routes
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const customerRoutes = require('./routes/customerRoutes');
const deliveryBoyRoutes = require('./routes/deliveryBoyRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');

// Mount Routes
app.use('/api/auth', authRoutes);                   // Optional common auth
app.use('/api/admins', adminRoutes);                // Admin login/register routes
app.use('/api/customers', customerRoutes);          // Customer login/register/profile
app.use('/api/deliveryboys', deliveryBoyRoutes);    // DeliveryBoy login/register
app.use('/api/products', productRoutes);            // Product CRUD
app.use('/api/orders', orderRoutes);                // Orders
app.use('/api/payments', paymentRoutes);


// Test API
app.get('/', (req, res) => {
  res.send('🚀 API is running...');
});

// Global Error Handler
app.use(errorMiddleware); // Always after all routes

// ✅ Export the app correctly
module.exports = app;
