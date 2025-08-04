const mongoose = require('mongoose');

const deliveryBoySchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  phone: { type: String, unique: true, required: true },
  vehicleDetails: { type: String },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['delivery'],
    default: 'delivery'
  }
}, { timestamps: true });

module.exports = mongoose.model('DeliveryBoy', deliveryBoySchema);
