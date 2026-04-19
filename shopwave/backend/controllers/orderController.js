const Order = require('../models/Order');
const User = require('../models/User');

exports.createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod, subtotal, shippingCost, total } = req.body;
    if (!items?.length) return res.status(400).json({ message: 'No order items' });

    const order = await Order.create({
      user: req.user._id, items, shippingAddress, paymentMethod,
      subtotal, shippingCost, total, paidAt: new Date(), status: 'confirmed'
    });

    // Clear user cart
    await User.findByIdAndUpdate(req.user._id, { cart: [] });

    res.status(201).json(order);
  } catch (err) { next(err); }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) { next(err); }
};

exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    res.json(order);
  } catch (err) { next(err); }
};
