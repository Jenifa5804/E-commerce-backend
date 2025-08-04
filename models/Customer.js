const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    unique: true,
    required: true
  },
  phone: {
    type: String,
    required: true  // ✅ Required field
  },
  password: {
    type: String,
    required: true
  },
  address: {
    type: String,
    required: true  // ✅ Required field
  }
}, { timestamps: true });

module.exports = mongoose.model('Customer', customerSchema);
