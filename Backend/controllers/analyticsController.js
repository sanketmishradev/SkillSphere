const Gig = require('../models/Gig');
const Proposal = require('../models/Proposal');
const Payment = require('../models/Payment');
const Review = require('../models/Review');

// @desc   Get freelancer's own analytics
// @route  GET /api/analytics/freelancer
exports.getFreelancerAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;

    const totalApplications = await Gig.countDocuments({ 'applicants.freelancer': userId });
    const totalProposals = await Proposal.countDocuments({ freelancer: userId });
    const acceptedProposals = await Proposal.countDocuments({ freelancer: userId, status: 'accepted' });

    const payments = await Payment.find({ freelancer: userId, status: 'paid' });
    const totalEarnings = payments.reduce((sum, p) => sum + p.amount, 0);

    const reviews = await Review.find({ reviewedUser: userId });
    const avgRating =
      reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : 0;

    res.status(200).json({
      totalApplications,
      totalProposals,
      acceptedProposals,
      totalEarnings,
      totalReviews: reviews.length,
      averageRating: Number(avgRating),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};