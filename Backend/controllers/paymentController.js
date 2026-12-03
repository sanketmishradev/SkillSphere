const razorpay = require('../config/razorpay');
const crypto = require('crypto');
const Payment = require('../models/Payment');
const createNotification = require('../utils/notificationHelper');

// @desc   Create a Razorpay order (client initiates payment)
// @route  POST /api/payments/create-order
exports.createOrder = async (req, res) => {
  try {
    const { gigId, freelancerId, amount, milestoneTitle } = req.body;

    if (!gigId || !freelancerId || !amount) {
      return res.status(400).json({ message: 'Please provide gigId, freelancerId and amount' });
    }

    const options = {
      amount: amount * 100, // Razorpay paise mein leta hai (₹1 = 100 paise)
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    const payment = await Payment.create({
      gig: gigId,
      client: req.user._id,
      freelancer: freelancerId,
      amount,
      razorpayOrderId: order.id,
      milestoneTitle: milestoneTitle || 'Full payment',
    });

    res.status(201).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      paymentRecordId: payment._id,
      key: process.env.RAZORPAY_KEY_ID, // frontend ko checkout ke liye chahiye hoga
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Verify payment after user pays (Razorpay callback)
// @route  POST /api/payments/verify
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, paymentRecordId } = req.body;

    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({ message: 'Payment verification failed' });
    }

    const payment = await Payment.findByIdAndUpdate(
      paymentRecordId,
      {
        razorpayPaymentId: razorpay_payment_id,
        status: 'paid',
      },
      { new: true }
    );

    // Notify freelancer
    await createNotification(
      payment.freelancer,
      'payment_received',
      `You received a payment of ₹${payment.amount} for "${payment.milestoneTitle}"`,
      payment._id
    );

    res.status(200).json({ message: 'Payment verified successfully', payment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Get transaction history for logged-in user
// @route  GET /api/payments/history
exports.getTransactionHistory = async (req, res) => {
  try {
    const payments = await Payment.find({
      $or: [{ client: req.user._id }, { freelancer: req.user._id }],
    })
      .populate('gig', 'title')
      .populate('client', 'name email')
      .populate('freelancer', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};