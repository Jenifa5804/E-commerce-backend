const Admin = require('../models/Admin');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Admin register
exports.register = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) return res.status(400).json({ message: 'Admin already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newAdmin = new Admin({ name, email, phone, password: hashedPassword });
    await newAdmin.save();

    res.status(201).json({ message: '✅ Admin registered successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Admin login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(400).json({ message: 'Invalid email' });

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid password' });

    const token = jwt.sign(
        { id: admin._id, role: 'admin' },  // ✅ use the actual variable returned from DB
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );



    res.json({
      token,
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
