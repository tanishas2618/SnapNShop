const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  productName: String,
  productImage: String,
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  sellerName: String,
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true }
});

const orderSchema = new mongoose.Schema({
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  buyerName: String,
  items: [orderItemSchema],
  totalAmount: {
    type: Number,
    required: true
  },
  // Escrow payment status
  // pending → paid_escrow → delivered → completed (payment released)
  status: {
    type: String,
    enum: ['pending', 'paid_escrow', 'delivered', 'completed', 'cancelled', 'refunded'],
    default: 'pending'
  },
  // Delivery slot selection
  deliverySlot: {
    date: { type: String }, // e.g. "2024-12-25"
    timeSlot: { type: String } // e.g. "10:00 AM - 12:00 PM"
  },
  shippingAddress: {
    street: String,
    city: String,
    state: String,
    pincode: String,
    phone: String
  },
  // Escrow tracking
  escrowHeld: { type: Boolean, default: false },
  escrowReleasedAt: { type: Date },
  paymentMethod: { type: String, default: 'escrow' },
  // Transaction id (simulated)
  transactionId: String,
  // Delivery confirmation
  deliveryConfirmedAt: { type: Date },
  // Cancellation
  cancelReason: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

orderSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Order', orderSchema);
