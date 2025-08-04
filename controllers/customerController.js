const Customer = require('../models/Customer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');

// ✅ Register new customer with welcome email
exports.registerCustomer = async (req, res) => {
  try {
    const { name, email, phone, password, address } = req.body;

    const existing = await Customer.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'Customer already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const customer = new Customer({
      name,
      email,
      phone,
      password: hashedPassword,
      address,
    });

    await customer.save();

    // Send welcome email
    await sendEmail(
      customer.email,
      '🎉 Welcome to Jenifa Shopping App!',
      `<h2>Hello ${customer.name},</h2>
      <p>Thank you for registering with <strong>Jenifa Shopping App</strong> 🛍️.</p>
      <p>We’re excited to have you onboard! Start exploring our wide range of products and enjoy seamless shopping.</p>
      <p>Happy Shopping! 😊</p>
      <p><strong>Best regards,<br/>Team Jenifa</strong></p>`
    );

    res.status(201).json({ message: 'Customer registered successfully', customer });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Login customer and generate token
exports.loginCustomer = async (req, res) => {
  try {
    const { email, password } = req.body;

    const customer = await Customer.findOne({ email });
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    const isMatch = await bcrypt.compare(password, customer.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid password' });
    }

    const token = jwt.sign(
      { id: customer._id, role: 'customer' },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({ message: 'Login successful', token, customer });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Get all customers
exports.getAllCustomers = async (req, res) => {
  try {
    const customers = await Customer.find();
    res.json(customers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Get customer by ID
exports.getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json(customer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Delete customer by ID
exports.deleteCustomer = async (req, res) => {
  try {
    await Customer.findByIdAndDelete(req.params.id);
    res.json({ message: 'Customer deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Update customer password and send email
exports.updateCustomerPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    const customer = await Customer.findOne({ email });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    customer.password = await bcrypt.hash(newPassword, 10);
    await customer.save();

    await sendEmail(
      customer.email,
      '🔐 Your Password Has Been Updated',
      `<p>Hello ${customer.name},</p>
       <p>Your password has been successfully updated.</p>
       <p>If you did not perform this action, please reset your password immediately.</p>`
    );

    res.json({ message: 'Password updated and email sent' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
