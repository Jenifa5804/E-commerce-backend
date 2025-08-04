const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer",
    required: true,
  },
  deliveryBoy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "DeliveryBoy",
    required: false,
  },
  quantity: {
    type: Number,
    required: true,
  },
  totalPrice: {
    type: Number
  },
  paymentMethod: {
    type: String,
    enum: ["COD", "ONLINE"],
    required: true,
  },
  paymentStatus: {
    type: String,
    enum: ["Paid", "Not Paid"],
    default: "Not Paid", // Changed based on Razorpay/COD
  },
  status: {
    type: String,
    enum: ["Pending", "Delivered","Cancelled"],
    default: "Pending",
  },
  deliveryAddress: {
    type: String,
    required: true,
  },
  deliveryDate: {
    type: Date,
  },
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
