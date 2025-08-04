// models/paymentModel.js

const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  razorpay_order_id: { type: String, required: true },
  razorpay_payment_id: { type: String },
  razorpay_signature: { type: String },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  status: { type: String, enum: ['Paid', 'Not Paid'], default: 'Not Paid' },
  orderRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' }, // 👈 link to order
}, { timestamps: true });

module.exports = mongoose.model('paymentModel', paymentSchema);
