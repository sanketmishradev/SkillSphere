const Dispute = require('../models/Dispute');

exports.createDispute = async (req, res) => {
  try {
    const { gigId, against, reason, evidence } = req.body;

    const dispute = await Dispute.create({
      gig: gigId,
      raisedBy: req.user._id,
      against,
      reason,
      evidence,
    });

    res.status(201).json(dispute);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllDisputes = async (req, res) => {
  try {
    const disputes = await Dispute.find()
      .populate('raisedBy', 'name email')
      .populate('against', 'name email')
      .populate('gig', 'title')
      .sort({ createdAt: -1 });

    res.status(200).json(disputes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.resolveDispute = async (req, res) => {
  try {
    const { status, resolutionNote } = req.body;

    const dispute = await Dispute.findByIdAndUpdate(
      req.params.id,
      { status, resolutionNote },
      { new: true }
    );

    res.status(200).json(dispute);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};