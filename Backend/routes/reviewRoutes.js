const express = require('express');
const router = express.Router();
const {
  submitReview,
  getReviewsForUser,
  getReviewsForGig,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, submitReview);
router.get('/user/:userId', getReviewsForUser);
router.get('/gig/:gigId', getReviewsForGig);

module.exports = router;