const express = require('express');
const router = express.Router();

const {
  registerCustomer,
  loginCustomer,
  updateCustomerPassword
} = require('../controllers/customerController'); // All controllers in one file

const auth = require('../middlewares/authMiddleware');
const authorizeRole = require('../middlewares/roleMiddleware');

// ✅ Customer Registration with Welcome Email
router.post('/register', registerCustomer);

// ✅ Customer Login (returns JWT token)
router.post('/login', loginCustomer);

// 🔐 Protected: Get Customer Profile
router.get('/profile', auth, authorizeRole('customer'), (req, res) => {
  res.send('🧑‍💼 Customer profile accessed!');
});

// 🔐 Protected: Update Password (sends confirmation email)
router.put('/update-password', auth, authorizeRole('customer'), updateCustomerPassword);

module.exports = router;
