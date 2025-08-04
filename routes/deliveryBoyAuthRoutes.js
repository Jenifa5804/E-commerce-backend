const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/deliveryBoyAuthController');

// 🚚 Register a new DeliveryBoy
// POST http://localhost:5000/api/deliveryboys/register
router.post('/register', register);

// 🚚 Login DeliveryBoy
// POST http://localhost:5000/api/deliveryboys/login
router.post('/login', login);

module.exports = router;
