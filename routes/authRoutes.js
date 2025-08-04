const express = require('express');
const router = express.Router();

const {
  registerAdmin,
  updateAdminPassword,
  loginAdmin
} = require('../controllers/adminController');

// Route definitions
router.post('/register', registerAdmin);
router.post('/login', loginAdmin);
router.put('/update-password', updateAdminPassword); // optional

module.exports = router;
