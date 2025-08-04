const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const DeliveryBoy = require('../models/DeliveryBoy');

// REGISTER
exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, vehicleDetails } = req.body;

    const existingUser = await DeliveryBoy.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newDeliveryBoy = new DeliveryBoy({
      name,
      email,
      phone,
      vehicleDetails,
      password: hashedPassword
    });

    await newDeliveryBoy.save();

    res.status(201).json({ message: '✅ Registration successful' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const deliveryUser = await DeliveryBoy.findOne({ email });
    if (!deliveryUser)
      return res.status(400).json({ message: 'Invalid email' });

    const isMatch = await bcrypt.compare(password, deliveryUser.password);
    if (!isMatch)
      return res.status(400).json({ message: 'Invalid password' });

    const token = jwt.sign(
      { id: deliveryUser._id, role: 'delivery' },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      token,
      user: {
        id: deliveryUser._id,
        name: deliveryUser.name,
        email: deliveryUser.email,
        phone: deliveryUser.phone,
        vehicleDetails: deliveryUser.vehicleDetails
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
