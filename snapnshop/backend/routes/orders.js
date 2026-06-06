const express = require('express');
const router = express.Router();
const {
  createOrder, getMyOrders, getSellerOrders, getOrder,
  confirmDelivery, markDelivered, cancelOrder, getSellerRevenue
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/', authorize('buyer', 'admin'), createOrder);
router.get('/my', authorize('buyer', 'admin'), getMyOrders);
router.get('/seller', authorize('seller', 'admin'), getSellerOrders);
router.get('/seller/revenue', authorize('seller', 'admin'), getSellerRevenue);
router.get('/:id', getOrder);
router.put('/:id/confirm-delivery', authorize('buyer', 'admin'), confirmDelivery);
router.put('/:id/mark-delivered', authorize('seller', 'admin'), markDelivered);
router.put('/:id/cancel', cancelOrder);

module.exports = router;
