// ✅ paymentRoutes.js
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middlewares/authMiddleware');
const { createRazorpayOrder, verifyPayment, payExistingOrder } = require('../controllers/paymentController');

router.post('/order', authMiddleware, createRazorpayOrder);  // ✅ This must be a function
router.post('/verify', authMiddleware, verifyPayment);
router.post('/pay-existing', authMiddleware, payExistingOrder);

module.exports = router;
