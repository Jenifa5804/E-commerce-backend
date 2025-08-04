const Customer = require('../models/Customer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register Customer
exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, address } = req.body;

    const existingUser = await Customer.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: 'Customer already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);

    const newCustomer = new Customer({
      name,
      email,
      phone,
      password: hashedPassword,
      address
    });

    await newCustomer.save();

    res.status(201).json({ message: '✅ Customer registered successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Login Customer
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const customer = await Customer.findOne({ email });
    if (!customer)
      return res.status(400).json({ message: 'Invalid email' });

    const isMatch = await bcrypt.compare(password, customer.password);
    if (!isMatch)
      return res.status(400).json({ message: 'Invalid password' });

    const token = jwt.sign(
      { id: customer._id, role: 'customer' },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      token,
      user: {
        id: customer._id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
