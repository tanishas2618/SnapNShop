const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const User = require('../models/User');
const { v4: uuidv4 } = require('uuid');

// @desc    Create order from cart (escrow payment)
// @route   POST /api/orders
exports.createOrder = async (req, res) => {
  try {
    const { deliverySlot, shippingAddress, paymentMethod = 'escrow' } = req.body;

    // Get cart
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    // Verify all products and stock
    const orderItems = [];
    let totalAmount = 0;

    for (const cartItem of cart.items) {
      const product = await Product.findById(cartItem.product);
      if (!product || !product.isActive) {
        return res.status(400).json({ success: false, message: `Product "${cartItem.name}" is unavailable` });
      }
      if (product.stock < cartItem.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for "${product.name}"` });
      }

      orderItems.push({
        product: product._id,
        productName: product.name,
        productImage: product.images[0] || '',
        seller: product.seller,
        sellerName: product.sellerName,
        quantity: cartItem.quantity,
        price: product.price
      });

      totalAmount += product.price * cartItem.quantity;

      // Reduce stock
      product.stock -= cartItem.quantity;
      await product.save();
    }

    // Create order — payment held in escrow
    const order = await Order.create({
      buyer: req.user.id,
      buyerName: req.user.name,
      items: orderItems,
      totalAmount,
      status: 'paid_escrow', // immediately goes to escrow on checkout
      deliverySlot,
      shippingAddress,
      paymentMethod,
      escrowHeld: true,
      transactionId: 'TXN-' + uuidv4().toUpperCase().slice(0, 12)
    });

    // Clear cart after order
    await Cart.findOneAndUpdate({ user: req.user.id }, { items: [] });

    res.status(201).json({
      success: true,
      order,
      message: `Order placed! ₹${totalAmount} held in escrow until delivery is confirmed.`
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get buyer's orders
// @route   GET /api/orders/my
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ buyer: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get seller's incoming orders
// @route   GET /api/orders/seller
exports.getSellerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ 'items.seller': req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    // Only buyer, involved seller, or admin can view
    const isBuyer = order.buyer.toString() === req.user.id;
    const isSeller = order.items.some(i => i.seller && i.seller.toString() === req.user.id);
    if (!isBuyer && !isSeller && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Buyer confirms delivery → releases escrow to seller
// @route   PUT /api/orders/:id/confirm-delivery
exports.confirmDelivery = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (order.buyer.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Only the buyer can confirm delivery' });
    }

    if (order.status !== 'paid_escrow' && order.status !== 'delivered') {
      return res.status(400).json({ success: false, message: 'Order is not in deliverable state' });
    }

    // Release escrow payment to each seller
    const sellerAmounts = {};
    for (const item of order.items) {
      const sellerId = item.seller.toString();
      const amount = item.price * item.quantity;
      sellerAmounts[sellerId] = (sellerAmounts[sellerId] || 0) + amount;
    }

    for (const [sellerId, amount] of Object.entries(sellerAmounts)) {
      await User.findByIdAndUpdate(sellerId, {
        $inc: { escrowBalance: amount, totalEarnings: amount }
      });
    }

    order.status = 'completed';
    order.escrowHeld = false;
    order.escrowReleasedAt = Date.now();
    order.deliveryConfirmedAt = Date.now();
    await order.save();

    res.json({
      success: true,
      order,
      message: 'Delivery confirmed! Payment released to seller(s).'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Seller marks order as delivered
// @route   PUT /api/orders/:id/mark-delivered
exports.markDelivered = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const isSeller = order.items.some(i => i.seller && i.seller.toString() === req.user.id);
    if (!isSeller && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (order.status !== 'paid_escrow') {
      return res.status(400).json({ success: false, message: 'Order must be in paid escrow state' });
    }

    order.status = 'delivered';
    await order.save();

    res.json({ success: true, order, message: 'Order marked as delivered. Awaiting buyer confirmation.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const isBuyer = order.buyer.toString() === req.user.id;
    if (!isBuyer && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (['completed', 'delivered'].includes(order.status)) {
      return res.status(400).json({ success: false, message: 'Cannot cancel a completed/delivered order' });
    }

    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }

    order.status = 'cancelled';
    order.cancelReason = req.body.reason || 'Cancelled by user';
    await order.save();

    res.json({ success: true, order, message: 'Order cancelled and refunded.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get seller revenue summary
// @route   GET /api/orders/seller/revenue
exports.getSellerRevenue = async (req, res) => {
  try {
    const orders = await Order.find({
      'items.seller': req.user.id,
      status: { $in: ['paid_escrow', 'delivered', 'completed'] }
    });

    let totalRevenue = 0;
    let escrowHeld = 0;
    let released = 0;

    for (const order of orders) {
      for (const item of order.items) {
        if (item.seller && item.seller.toString() === req.user.id) {
          const amount = item.price * item.quantity;
          totalRevenue += amount;
          if (order.status === 'completed') released += amount;
          else escrowHeld += amount;
        }
      }
    }

    const seller = await User.findById(req.user.id);

    res.json({
      success: true,
      revenue: {
        total: totalRevenue,
        escrowHeld,
        released,
        walletBalance: seller.escrowBalance,
        totalEarnings: seller.totalEarnings,
        orderCount: orders.length
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
