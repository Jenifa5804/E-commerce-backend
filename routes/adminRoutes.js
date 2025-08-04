const express = require('express');
const router = express.Router();

// Import admin controller functions
const {
  registerAdmin,
  loginAdmin,
  updateAdminPassword
} = require('../controllers/adminController');

// Import auth and role middlewares
const auth = require('../middlewares/authMiddleware');
const authorizeRole = require('../middlewares/roleMiddleware');

// ✅ Admin registration with welcome email
router.post('/register', registerAdmin);

// ✅ Admin login
router.post('/login', loginAdmin);

// ✅ Protected route: Only accessible by Admin
router.get('/dashboard', auth, authorizeRole('admin'), (req, res) => {
  res.json({ message: '👩‍💼 Welcome Admin Dashboard' });
});

// ✅ Admin password update with confirmation email
router.put('/update-password', updateAdminPassword);

module.exports = router;
