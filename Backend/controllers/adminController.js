const User = require('../models/User');
const Gig = require('../models/Gig');
const Payment = require('../models/Payment');

// @desc   Get all users
// @route  GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const Profile = require('../models/Profile');
    const users = await User.find().select('-password').sort({ createdAt: -1 });

    const usersWithVerification = await Promise.all(
      users.map(async (u) => {
        const profile = await Profile.findOne({ user: u._id }).select('isVerified');
        return {
          ...u.toObject(),
          isVerified: profile?.isVerified || false,
        };
      })
    );

    res.status(200).json(usersWithVerification);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Suspend/unsuspend a user
// @route  PUT /api/admin/users/:id/suspend
exports.toggleSuspendUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isSuspended = !user.isSuspended;
    await user.save();

    res.status(200).json({
      message: user.isSuspended ? 'User suspended' : 'User unsuspended',
      user,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Verify a freelancer
// @route  PUT /api/admin/users/:id/verify
exports.verifyFreelancer = async (req, res) => {
  try {
    const Profile = require('../models/Profile');
    const profile = await Profile.findOneAndUpdate(
      { user: req.params.id },
      { isVerified: true },
      { new: true }
    );

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    res.status(200).json({ message: 'Freelancer verified', profile });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Get all gigs (admin view - for approval/monitoring)
// @route  GET /api/admin/gigs
exports.getAllGigsAdmin = async (req, res) => {
  try {
    const gigs = await Gig.find().populate('client', 'name email').sort({ createdAt: -1 });
    res.status(200).json(gigs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Approve or flag a gig
// @route  PUT /api/admin/gigs/:id/approve
exports.toggleApproveGig = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) {
      return res.status(404).json({ message: 'Gig not found' });
    }

    gig.isApproved = !gig.isApproved;
    await gig.save();

    res.status(200).json({
      message: gig.isApproved ? 'Gig approved' : 'Gig flagged/unapproved',
      gig,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// @desc   Get platform analytics
// @route  GET /api/admin/analytics
exports.getAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalClients = await User.countDocuments({ role: 'client' });
    const totalFreelancers = await User.countDocuments({ role: 'freelancer' });
    const totalGigs = await Gig.countDocuments();
    const openGigs = await Gig.countDocuments({ status: 'open' });
    const completedGigs = await Gig.countDocuments({ status: 'completed' });

    const payments = await Payment.find({ status: 'paid' });
    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

    // Top categories
    const categoryStats = await Gig.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    res.status(200).json({
      totalUsers,
      totalClients,
      totalFreelancers,
      totalGigs,
      openGigs,
      completedGigs,
      totalRevenue,
      jobSuccessRate: totalGigs > 0 ? ((completedGigs / totalGigs) * 100).toFixed(1) : 0,
      topCategories: categoryStats,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};