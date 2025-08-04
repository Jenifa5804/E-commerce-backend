const DeliveryBoy = require('../models/DeliveryBoy');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register
exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, vehicleDetails } = req.body;

    const existing = await DeliveryBoy.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'DeliveryBoy already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new DeliveryBoy({
      name,
      email,
      phone,
      password: hashedPassword,
      vehicleDetails
    });

    await newUser.save();

    res.status(201).json({ message: '✅ DeliveryBoy registered successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await DeliveryBoy.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid email' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid password' });

    const token = jwt.sign({ id: user._id, role: 'delivery' }, process.env.JWT_SECRET, {
      expiresIn: '1d'
    });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        vehicleDetails: user.vehicleDetails
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
