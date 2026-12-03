const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  toggleSuspendUser,
  verifyFreelancer,
  getAllGigsAdmin,
  getAnalytics,
  toggleApproveGig,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/users', protect, authorize('admin'), getAllUsers);
router.put('/users/:id/suspend', protect, authorize('admin'), toggleSuspendUser);
router.put('/users/:id/verify', protect, authorize('admin'), verifyFreelancer);
router.get('/gigs', protect, authorize('admin'), getAllGigsAdmin);
router.get('/analytics', protect, authorize('admin'), getAnalytics);
router.put('/gigs/:id/approve', protect, authorize('admin'), toggleApproveGig);

module.exports = router;