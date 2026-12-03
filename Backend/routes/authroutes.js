const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getProfile,
  verifyEmail,
  forgotPassword,
  resetPassword,
  deleteAccount,
  verifyOTP,
  toggle2FA,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', protect, getProfile);
router.get('/verify-email/:token', verifyEmail);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.delete('/delete-account', protect, deleteAccount);
router.post('/verify-otp', verifyOTP);
router.put('/toggle-2fa', protect, toggle2FA);

module.exports = router;