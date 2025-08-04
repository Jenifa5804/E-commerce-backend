const express = require('express');
const router = express.Router();

// ✅ Import controller functions
const { registerDeliveryBoy, updateDeliveryBoyPassword } = require('../controllers/deliveryBoyController');
const { login } = require('../controllers/deliveryAuthController');

// ✅ Import middlewares
const auth = require('../middlewares/authMiddleware');
const authorizeRole = require('../middlewares/roleMiddleware');

// ✅ Delivery Boy Registration
router.post('/register', registerDeliveryBoy);

// ✅ Delivery Boy Login
router.post('/login', login);

// ✅ Protected route for Delivery Boys
router.get('/deliveries', auth, authorizeRole('delivery'), (req, res) => {
  res.send('🚚 DeliveryBoy route accessed!');
});

// ✅ Password Update for Delivery Boy with email confirmation
router.put('/update-password', auth, authorizeRole('delivery'), updateDeliveryBoyPassword);

module.exports = router;



