const Order = require('../models/Order');
const product = require('../models/product'); 
const sendEmail = require('../utils/sendEmail');
const Customer = require('../models/Customer');
const asyncHandler = require('express-async-handler'); // ✅ Required to handle async errors

// ✅ 1. Place a new order (Customer only)
exports.placeOrder = async (req, res) => {
  try {
    const {
      product:productId,
      deliveryBoy,
      status,
      paymentMethod,
      deliveryDate,
      quantity,
      totalPrice,
      deliveryAddress
    } = req.body;

    const customerId = req.user.id;
    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    const order = new Order({
      product: productId,
      customer: customerId,
      deliveryBoy,
      status: status || 'Pending',
      paymentMethod,
      deliveryDate,
      quantity,
      totalPrice,
      deliveryAddress,
      paymentStatus: paymentMethod === 'COD' ? 'Paid' : 'Not Paid'
    });

    await order.save();

    const populatedOrder = await Order.findById(order._id)
      .populate({ path: 'product', model: 'Product' }) // ✅

      .populate('customer');

    // ✅ Send confirmation email
    await exports.sendOrderConfirmationEmail(customer, populatedOrder);

    res.status(201).json({
      message: 'Order placed successfully',
      order: populatedOrder
    });
  } catch (err) {
    console.error("❌ Order placement error:", err.message);
    res.status(500).json({ error: err.message });
  }
};

// ✅ 2. Send order confirmation email
exports.sendOrderConfirmationEmail = async (customer, order) => {
  try {
    await sendEmail(
      customer.email,
      '🧾 Order Confirmation - Jenifa Shopping App',
      `
        <h2>Hello ${customer.name},</h2>
        <p>Thank you for your order!</p>
        <p>Your order ID <strong>${order._id}</strong> has been placed successfully.</p>
        <p>Product: ${order.product.name}<br/>Quantity: ${order.quantity}<br/>Total: ₹${order.totalPrice}</p>
        <p>We will notify you once your order is shipped.</p>
        <p>Best regards,<br/>Team Jenifa</p>
      `
    );
  } catch (err) {
    console.error('❌ Email send error:', err.message);
  }
};

// ✅ 3. Get all orders for a customer
exports.getOrdersForCustomer = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user.id })
      .populate('product deliveryBoy');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ 4. Get all orders for admin
exports.getAllOrdersForAdmin = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('product customer deliveryBoy');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ 5. Get order by ID (admin)
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('product customer deliveryBoy');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ 6. Update order status (admin)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!updatedOrder) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(updatedOrder);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ 7. Cancel order (Customer only)
exports.cancelOrder = async (req, res) => {
  try {
    const orderId = req.params.id;
    const order = await Order.findById(orderId).populate('customer');

    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.customer._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to cancel this order' });
    }

    order.status = 'Cancelled';
    await order.save();

    await exports.sendOrderCancellationEmail(order.customer, order);

    res.json({ message: 'Order cancelled successfully', order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ 8. Send cancellation email
exports.sendOrderCancellationEmail = async (customer, order) => {
  try {
    await sendEmail(
      customer.email,
      '❌ Order Cancelled - Jenifa Shopping App',
      `
        <h2>Hello ${customer.name},</h2>
        <p>Your order with ID <strong>${order._id}</strong> has been cancelled.</p>
        <p>If this wasn't you, please contact our support team.</p>
        <p>Regards,<br/>Team Jenifa</p>
      `
    );
  } catch (err) {
    console.error('❌ Failed to send cancellation email:', err.message);
  }
};

// ✅ 9. Get orders assigned to delivery boy
exports.getOrdersForDeliveryBoy = async (req, res) => {
  try {
    const orders = await Order.find({ deliveryBoy: req.user.id })
      .populate('product customer');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ 10. Get order status by order ID (secure)
exports.getOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const isOwnerOrAdminOrDelivery =
    req.user.role === 'admin' ||
    req.user._id.toString() === order.customer.toString() ||
    req.user._id.toString() === order.deliveryBoy?.toString();

  if (!isOwnerOrAdminOrDelivery) {
    res.status(403);
    throw new Error('Not authorized to view this order');
  }

  res.json({ status: order.status });
});
