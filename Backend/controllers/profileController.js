const Profile = require('../models/Profile');

// @desc   Create or update profile
// @route  POST /api/profile
exports.createOrUpdateProfile = async (req, res) => {
  try {
    const {
      bio,
      skills,
      portfolio,
      resumeUrl,
      certifications,
      workExperience,
      hourlyRate,
      location,
    } = req.body;

    const profileFields = {
      user: req.user._id,
      bio,
      skills,
      portfolio,
      resumeUrl,
      certifications,
      workExperience,
      hourlyRate,
      location,
    };

    let profile = await Profile.findOne({ user: req.user._id });

    if (profile) {
      profile = await Profile.findOneAndUpdate(
        { user: req.user._id },
        { $set: profileFields },
        { new: true }
      );
      return res.status(200).json(profile);
    }

    profile = await Profile.create(profileFields);
    res.status(201).json(profile);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Get logged-in user's profile
// @route  GET /api/profile/me
exports.getMyProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id }).populate(
      'user',
      'name email role'
    );

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    res.status(200).json(profile);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Get any user's profile by user ID (public)
// @route  GET /api/profile/:userId
exports.getProfileByUserId = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.params.userId }).populate(
      'user',
      'name email role'
    );

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    res.status(200).json(profile);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Upload resume or portfolio image
// @route  POST /api/profile/upload
exports.uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    res.status(200).json({
      message: 'File uploaded successfully',
      fileUrl: req.file.path,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};