const express = require('express');
const router = express.Router();
const { getFreelancerAnalytics } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/freelancer', protect, authorize('freelancer'), getFreelancerAnalytics);

module.exports = router;