const DeliveryBoy = require('../models/DeliveryBoy');
const sendEmail = require('../utils/sendEmail');
const bcrypt = require('bcryptjs');

// ✅ Register new delivery boy with welcome email
exports.registerDeliveryBoy = async (req, res) => {
  try {
    const { name, email, phone, password, vehicleDetails } = req.body;

    // Check if delivery boy already exists
    const existing = await DeliveryBoy.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'Delivery boy already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const deliveryBoy = new DeliveryBoy({ name, email, phone, password: hashedPassword, vehicleDetails });
    await deliveryBoy.save();

    // Send welcome email
    const emailResult = await sendEmail(
      deliveryBoy.email,
      '🚚 Welcome to Jenifa Shopping App – Delivery Team',
      `
        <h2>Hello ${deliveryBoy.name},</h2>
        <p>Thank you for joining our <strong>Delivery Team</strong> at <strong>Jenifa Shopping App</strong>! 🎉</p>
        <p>We are excited to have you as part of our logistics network. Your role is vital in ensuring customer happiness through fast and reliable deliveries.</p>
        <br/>
        <p>📦 You can now log in to your account and view your assigned delivery orders.</p>
        <br/>
        <p>Let's make shopping seamless and joyful together!</p>
        <p><strong>Best regards,<br/>Team Jenifa</strong></p>
      `
    );

    console.log('📧 Email result:', emailResult);

    res.status(201).json({ message: 'Delivery boy registered successfully', deliveryBoy });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Get all delivery boys
exports.getAllDeliveryBoys = async (req, res) => {
  try {
    const boys = await DeliveryBoy.find();
    res.json(boys);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Get delivery boy by ID
exports.getDeliveryBoyById = async (req, res) => {
  try {
    const boy = await DeliveryBoy.findById(req.params.id);
    if (!boy) return res.status(404).json({ message: 'Delivery boy not found' });
    res.json(boy);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Update DeliveryBoy password with confirmation email
exports.updateDeliveryBoyPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    const deliveryBoy = await DeliveryBoy.findOne({ email });
    if (!deliveryBoy) {
      return res.status(404).json({ message: 'Delivery boy not found' });
    }

    deliveryBoy.password = await bcrypt.hash(newPassword, 10);
    await deliveryBoy.save();

    // Send confirmation email
    await sendEmail(
      deliveryBoy.email,
      '🔐 Password Updated - Jenifa Shopping App',
      `
        <h3>Hello ${deliveryBoy.name},</h3>
        <p>Your password has been <strong>successfully updated</strong>.</p>
        <p>If this wasn't you, please reset your password immediately or contact support.</p>
        <br/>
        <p>Best regards,<br/>Team Jenifa</p>
      `
    );

    res.json({ message: 'Password updated and email sent to delivery boy' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

