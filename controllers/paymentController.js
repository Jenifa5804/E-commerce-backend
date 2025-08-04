const Razorpay = require('razorpay');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Product = require('../models/product'); // ✅ Add this at top
const crypto = require('crypto');
require('dotenv').config();

// ✅ Razorpay Instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ✅ Create Payment Order

exports.createRazorpayOrder = async (req, res) => {
  try {
    console.log("👤 Authenticated customer ID:", req.user?.id);

    const {
      product,
      deliveryBoy,
      quantity,
      paymentMethod,
      deliveryDate,
      deliveryAddress
    } = req.body;

    // ✅ Step 1: Get product price dynamically
    const productData = await Product.findById(product);
    if (!productData) {
      return res.status(404).json({ error: "Product not found" });
    }
    
    const totalPrice = productData.price * quantity;

    // Step 1: Create Order in DB
    const newOrder = new Order({
      product,
      customer: req.user.id,
      deliveryBoy,
      quantity,
      totalPrice,
      paymentMethod,
      deliveryDate,
      deliveryAddress,
      paymentStatus: 'Not Paid',
      status: 'Pending'
    });

    const savedOrder = await newOrder.save(); // ✅ Save to MongoDB

    // Step 2: Create Razorpay order
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });

    const options = {
      amount: totalPrice * 100, // in paise
      currency: "INR",
      receipt: `receipt_order_${Date.now()}`
    };

    const razorpayOrder = await razorpay.orders.create(options);

    // Step 3: Send order info + dbOrderId to frontend
    res.status(200).json({
      ...razorpayOrder,
      dbOrderId: savedOrder._id  // 👈 Very important
    });

  } catch (err) {
    console.error("❌ Error in createRazorpayOrder:", err.message);
    res.status(400).json({ error: err.message });
  }
};


// ✅ Verify Payment
exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderId // 👈 your DB Order _id
    } = req.body;
    console.log("🔐 Received orderId for verification:", req.body.orderId);


    const generated_signature = crypto
  .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET) // ✅ Correct key
  .update(razorpay_order_id + '|' + razorpay_payment_id)
  .digest('hex');

    if (generated_signature !== razorpay_signature) {
      return res.status(400).json({ message: '❌ Invalid payment signature' });
    }

    // ✅ Signature valid → update paymentStatus
    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { paymentStatus: 'Paid' },
      { new: true }
    );

    if (!updatedOrder) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({ message: '✅ Payment verified', order: updatedOrder });
    console.log("🔐 Updating order to paid:", orderId);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.payExistingOrder = async (req, res) => {
  try {
    const { orderId } = req.body;

    console.log("🔍 Looking up existing order:", orderId);

    const order = await Order.findById(orderId).populate("product");
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const totalPrice = order.totalPrice;

    const options = {
      amount: totalPrice * 100, // in paise
      currency: "INR",
      receipt: `receipt_existing_order_${Date.now()}`
    };

    const razorpayOrder = await razorpay.orders.create(options);

    res.status(200).json({
      ...razorpayOrder,
      dbOrderId: order._id
    });

  } catch (err) {
    console.error("❌ Error in payExistingOrder:", err.message);
    res.status(500).json({ error: err.message });
  }
};
