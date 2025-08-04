const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const sendEmail = require('../utils/sendEmail'); // 📧 Email utility
require('dotenv').config();

// ✅ REGISTER a customer
exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, address } = req.body;

    console.log("📩 Incoming registration:", req.body);

    // Basic validation
    if (!name || !email || !phone || !password || !address) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Check for existing user
    const existingUser = await Customer.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new customer
    const newUser = new Customer({
      name,
      email,
      phone,
      password: hashedPassword,
      address
    });

    await newUser.save();

    // ✅ Send welcome email
    await sendEmail(
      email,
      '🎉 Welcome to Jenifa\'s Shopping App!',
      `Hi ${name},\n\nThank you for registering. Happy shopping with us! 🛒\n\nRegards,\nTeam Jenifa`
    );

    res.status(201).json({ message: '✅ Registration successful. Confirmation email sent.' });
  } catch (err) {
    console.error("❌ Registration error:", err);
    res.status(500).json({ error: 'Server error during registration' });
  }
};

// ✅ LOGIN a customer
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("🔐 Login attempt:", email);

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await Customer.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid email' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid password' });

    const token = jwt.sign(
      { id: user._id, role: 'customer' }, // 👥 Add role if needed
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );
    // ✅ Send login confirmation email
    await sendEmail(
      user.email,
      '🔐 Login Successful – Jenifa’s Shopping App',
      `Hi ${user.name},\n\nYou have just logged into your account.\n\nIf this wasn't you, please contact support immediately.\n\n– Team Jenifa`
    );
    
    res.status(200).json({
      message: '✅ Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address
      }
    });
  } catch (err) {
    console.error("❌ Login error:", err);
    res.status(500).json({ error: 'Server error during login' });
  }
};
