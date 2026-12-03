const Progress = require('../models/Progress');

// @desc   Create or update progress for a gig
// @route  POST /api/progress/:gigId
exports.updateProgress = async (req, res) => {
  try {
    const { completionPercentage, deadline } = req.body;

    let progress = await Progress.findOne({ gig: req.params.gigId });

    if (progress) {
      if (completionPercentage !== undefined) progress.completionPercentage = completionPercentage;
      if (deadline) progress.deadline = deadline;
      await progress.save();
    } else {
      progress = await Progress.create({
        gig: req.params.gigId,
        completionPercentage: completionPercentage || 0,
        deadline,
      });
    }

    res.status(200).json(progress);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Add a progress log entry
// @route  POST /api/progress/:gigId/log
exports.addLog = async (req, res) => {
  try {
    const { note, fileUrl } = req.body;

    const progress = await Progress.findOne({ gig: req.params.gigId });
    if (!progress) {
      return res.status(404).json({ message: 'Progress record not found. Create one first.' });
    }

    progress.logs.push({ note, fileUrl });
    await progress.save();

    res.status(200).json(progress);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Get progress for a gig
// @route  GET /api/progress/:gigId
exports.getProgress = async (req, res) => {
  try {
    const progress = await Progress.findOne({ gig: req.params.gigId });
    if (!progress) {
      return res.status(404).json({ message: 'Progress not found' });
    }
    res.status(200).json(progress);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};