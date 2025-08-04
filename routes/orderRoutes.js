const express = require('express');
const router = express.Router();

const {
  placeOrder,
  getOrdersForCustomer,
  getAllOrdersForAdmin,
  getOrderById,
  updateOrderStatus,
  getOrdersForDeliveryBoy,
  getOrderStatus,
  cancelOrder 
} = require('../controllers/orderController');

const protect = require('../middlewares/authMiddleware');
const authorizeRole = require('../middlewares/roleMiddleware');

// ✅ Place a new order (Customer)
router.post('/', protect, authorizeRole('customer'), placeOrder);

// ✅ Get all orders for the logged-in customer
router.get('/customer', protect, authorizeRole('customer'), getOrdersForCustomer);

// ✅ Get all orders for admin
router.get('/admin', protect, authorizeRole('admin'), getAllOrdersForAdmin);

// ✅ Get orders for delivery boy
router.get('/delivery', protect, authorizeRole('delivery'), getOrdersForDeliveryBoy);

// ✅ Get a specific order by ID (Admin only)
router.get('/:id', protect, authorizeRole('admin'), getOrderById);

// ✅ Update order status by ID (Admin only)
router.put('/:id/status', protect, authorizeRole('admin'), updateOrderStatus);

router.get('/:id/status', protect, getOrderStatus);

router.put('/:id/cancel', protect, authorizeRole('customer'), cancelOrder);

module.exports = router;
