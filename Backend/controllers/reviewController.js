const Review = require('../models/Review');
const Gig = require('../models/Gig');

// @desc   Submit a review
// @route  POST /api/reviews
exports.submitReview = async (req, res) => {
  try {
    const { gigId, reviewedUserId, rating, comment } = req.body;

    if (!gigId || !reviewedUserId || !rating) {
      return res.status(400).json({ message: 'Please provide gigId, reviewedUserId and rating' });
    }

    const gig = await Gig.findById(gigId);
    if (!gig) {
      return res.status(404).json({ message: 'Gig not found' });
    }

    // Check if a review already exists for this gig by this reviewer
    const alreadyReviewed = await Review.findOne({
      gig: gigId,
      reviewer: req.user._id,
    });

    if (alreadyReviewed) {
      return res.status(400).json({ message: 'You have already reviewed this gig' });
    }

    const review = await Review.create({
      gig: gigId,
      reviewer: req.user._id,
      reviewedUser: reviewedUserId,
      rating,
      comment,
    });

    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Get all reviews for a user (with weighted average rating)
// @route  GET /api/reviews/user/:userId
exports.getReviewsForUser = async (req, res) => {
  try {
    const reviews = await Review.find({ reviewedUser: req.params.userId })
      .populate('reviewer', 'name email')
      .populate('gig', 'title')
      .sort({ createdAt: -1 });

    if (reviews.length === 0) {
      return res.status(200).json({ reviews: [], averageRating: 0, totalReviews: 0 });
    }

    // Weighted average — recent reviews count slightly more
    const totalWeight = reviews.reduce((sum, _, index) => sum + (index + 1), 0);
    const weightedSum = reviews.reduce((sum, review, index) => {
      const weight = reviews.length - index; // most recent gets highest weight
      return sum + review.rating * weight;
    }, 0);

    const averageRating = (weightedSum / totalWeight).toFixed(1);

    res.status(200).json({
      reviews,
      averageRating: Number(averageRating),
      totalReviews: reviews.length,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Get all reviews for a gig
// @route  GET /api/reviews/gig/:gigId
exports.getReviewsForGig = async (req, res) => {
  try {
    const reviews = await Review.find({ gig: req.params.gigId })
      .populate('reviewer', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};