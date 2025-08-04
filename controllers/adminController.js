const Admin = require('../models/Admin');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');

// ✅ Admin Registration with Welcome Email
exports.registerAdmin = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    const existing = await Admin.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'Admin already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newAdmin = new Admin({ name, email, phone, password: hashedPassword});
    await newAdmin.save();

    // 🔔 Add this
    const emailResult = await sendEmail(
  newAdmin.email,
  '🎯 Welcome Admin – Shopping App',
  `
    <h3>Welcome aboard, ${newAdmin.name}! 🎉</h3>
    <p>We're excited to have you join as an <strong>Admin</strong> on our Shopping App platform.</p>
    <p>You now have access to manage products, orders, and user accounts with ease.</p>
    <hr>
    <p style="font-style: italic;">If you did not sign up for this account, please contact our support team immediately.</p>
    <br>
    <p>Regards,<br><strong>Team Jenifa</strong></p>
  `
);


    console.log('📧 Email result:', emailResult); // Should log to terminal

    res.status(201).json({ message: 'Admin registered successfully', admin: newAdmin });
  } catch (err) {
    console.error('❌ Admin registration error:', err.message);
    res.status(500).json({ error: err.message });
  }
};

// ✅ Admin Login
exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(400).json({ message: 'Invalid email' });

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid password' });

    const token = jwt.sign(
      { id: admin._id, role: 'admin' },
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

// ✅ Update admin password with confirmation email
exports.updateAdminPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(404).json({ message: 'Admin not found' });

    admin.password = await bcrypt.hash(newPassword, 10);
    await admin.save();

    // Send confirmation email
    await sendEmail(
      admin.email,
      '🔐 Admin Password Changed',
      `<p>Hello ${admin.name},</p>
       <p>Your admin account password has been updated successfully.</p>
       <p>If you didn’t request this change, please alert the support team immediately.</p>
       <br/><p>Thanks,<br/>Team Jenifa</p>`
    );

    res.json({ message: 'Admin password updated and email sent' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

