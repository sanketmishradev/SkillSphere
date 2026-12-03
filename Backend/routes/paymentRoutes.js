const express = require('express');
const router = express.Router();
const {
  createOrder,
  verifyPayment,
  getTransactionHistory,
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/create-order', protect, authorize('client'), createOrder);
router.post('/verify', protect, verifyPayment);
router.get('/history', protect, getTransactionHistory);

module.exports = router;