const Gig = require('../models/Gig');
const createNotification = require('../utils/notificationHelper');

// @desc   Create a new gig
// @route  POST /api/gigs
exports.createGig = async (req, res) => {
  try {
    const { title, description, category, skillsRequired, budget, milestones, location } = req.body;

    if (!title || !description || !budget) {
      return res.status(400).json({ message: 'Please provide title, description and budget' });
    }

    // Basic fraud detection checks
    let isApproved = true;
    let flagReason = '';

    if (!budget.min || budget.min <= 0 || budget.min > budget.max) {
      isApproved = false;
      flagReason = 'Invalid budget range';
    } else if (description.length < 10) {
      isApproved = false;
      flagReason = 'Description too short (possible spam)';
    } else {
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const recentGigsCount = await Gig.countDocuments({
        client: req.user._id,
        createdAt: { $gte: oneDayAgo },
      });
      if (recentGigsCount >= 5) {
        isApproved = false;
        flagReason = 'Too many gigs posted in 24 hours (possible spam)';
      }
    }

    const gig = await Gig.create({
      client: req.user._id,
      title,
      description,
      category,
      skillsRequired,
      budget,
      milestones,
      location,
      isApproved,
      flagReason,
    });

    res.status(201).json(gig);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Get all gigs (with advanced filters)
// @route  GET /api/gigs
exports.getAllGigs = async (req, res) => {
  try {
    const { category, status, skill, location, minBudget, maxBudget, search } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (status) filter.status = status;
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (skill) filter.skillsRequired = { $in: [new RegExp(skill, 'i')] };

    if (minBudget || maxBudget) {
      filter['budget.min'] = {};
      if (minBudget) filter['budget.min'].$gte = Number(minBudget);
      if (maxBudget) filter['budget.max'] = { $lte: Number(maxBudget) };
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const gigs = await Gig.find(filter)
      .populate('client', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(gigs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Get single gig by ID
// @route  GET /api/gigs/:id
exports.getGigById = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id)
      .populate('client', 'name email')
      .populate('applicants.freelancer', 'name email');

    if (!gig) {
      return res.status(404).json({ message: 'Gig not found' });
    }

    res.status(200).json(gig);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Apply to a gig (freelancer)
// @route  POST /api/gigs/:id/apply
exports.applyToGig = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);

    if (!gig) {
      return res.status(404).json({ message: 'Gig not found' });
    }

    const alreadyApplied = gig.applicants.find(
      (a) => a.freelancer.toString() === req.user._id.toString()
    );

    if (alreadyApplied) {
      return res.status(400).json({ message: 'You have already applied to this gig' });
    }

    gig.applicants.push({ freelancer: req.user._id });
    await gig.save();

    // Notify the client
    await createNotification(
      gig.client,
      'new_proposal',
      `${req.user.name} applied to your gig "${gig.title}"`,
      gig._id
    );

    res.status(200).json({ message: 'Applied successfully', gig });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Update gig (client only)
// @route  PUT /api/gigs/:id
exports.updateGig = async (req, res) => {
  try {
    let gig = await Gig.findById(req.params.id);

    if (!gig) {
      return res.status(404).json({ message: 'Gig not found' });
    }

    if (gig.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this gig' });
    }

    gig = await Gig.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });

    res.status(200).json(gig);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Get recommended gigs for logged-in freelancer (based on skill match)
// @route  GET /api/gigs/recommended
exports.getRecommendedGigs = async (req, res) => {
  try {
    const Profile = require('../models/Profile');
    const profile = await Profile.findOne({ user: req.user._id });

    if (!profile || !profile.skills || profile.skills.length === 0) {
      return res.status(400).json({ message: 'Please add skills to your profile first' });
    }

    const userSkills = profile.skills.map((s) => s.name.toLowerCase());

    const openGigs = await Gig.find({ status: 'open' }).populate('client', 'name email');

    const scoredGigs = openGigs.map((gig) => {
      const gigSkills = gig.skillsRequired.map((s) => s.toLowerCase());
      const matchCount = gigSkills.filter((skill) => userSkills.includes(skill)).length;
      const matchScore = gigSkills.length > 0 ? (matchCount / gigSkills.length) * 100 : 0;

      return { gig, matchScore: Math.round(matchScore) };
    });

    const recommended = scoredGigs
      .filter((item) => item.matchScore > 0)
      .sort((a, b) => b.matchScore - a.matchScore);

    res.status(200).json(recommended);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};