const Proposal = require('../models/Proposal');
const Gig = require('../models/Gig');
const createNotification = require('../utils/notificationHelper');

// @desc   Submit a proposal (freelancer)
// @route  POST /api/proposals/:gigId
exports.submitProposal = async (req, res) => {
  try {
    const { description, bidAmount, estimatedDays } = req.body;

    if (!description || !bidAmount || !estimatedDays) {
      return res.status(400).json({ message: 'Please provide description, bidAmount and estimatedDays' });
    }

    const gig = await Gig.findById(req.params.gigId);
    if (!gig) {
      return res.status(404).json({ message: 'Gig not found' });
    }

    const alreadySubmitted = await Proposal.findOne({
      gig: req.params.gigId,
      freelancer: req.user._id,
    });

    if (alreadySubmitted) {
      return res.status(400).json({ message: 'You have already submitted a proposal for this gig' });
    }

    const proposal = await Proposal.create({
      gig: req.params.gigId,
      freelancer: req.user._id,
      description,
      bidAmount,
      estimatedDays,
    });

    res.status(201).json(proposal);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Get all proposals for a gig (client views)
// @route  GET /api/proposals/gig/:gigId
exports.getProposalsForGig = async (req, res) => {
  try {
    const proposals = await Proposal.find({ gig: req.params.gigId })
      .populate('freelancer', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(proposals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Get logged-in freelancer's own proposals
// @route  GET /api/proposals/me
exports.getMyProposals = async (req, res) => {
  try {
    const proposals = await Proposal.find({ freelancer: req.user._id })
      .populate('gig', 'title budget status')
      .sort({ createdAt: -1 });

    res.status(200).json(proposals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Accept a proposal (client)
// @route  PUT /api/proposals/:id/accept
exports.acceptProposal = async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);
    if (!proposal) {
      return res.status(404).json({ message: 'Proposal not found' });
    }

    proposal.status = 'accepted';
    await proposal.save();

    const gig = await Gig.findById(proposal.gig);
    if (gig) {
      const applicant = gig.applicants.find(
        (a) => a.freelancer.toString() === proposal.freelancer.toString()
      );
      if (applicant) {
        applicant.status = 'accepted';
      } else {
        gig.applicants.push({ freelancer: proposal.freelancer, status: 'accepted' });
      }
      gig.status = 'in-progress';
      await gig.save();
    }

    await createNotification(
      proposal.freelancer,
      'proposal_accepted',
      'Your proposal has been accepted!',
      proposal._id
    );

    res.status(200).json({ message: 'Proposal accepted', proposal });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Reject a proposal (client)
// @route  PUT /api/proposals/:id/reject
exports.rejectProposal = async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);
    if (!proposal) {
      return res.status(404).json({ message: 'Proposal not found' });
    }

    proposal.status = 'rejected';
    await proposal.save();

    res.status(200).json({ message: 'Proposal rejected', proposal });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Negotiate a proposal (client sends counter-offer)
// @route  PUT /api/proposals/:id/negotiate
exports.negotiateProposal = async (req, res) => {
  try {
    const { negotiatedAmount } = req.body;

    if (!negotiatedAmount) {
      return res.status(400).json({ message: 'Please provide negotiatedAmount' });
    }

    const proposal = await Proposal.findById(req.params.id);
    if (!proposal) {
      return res.status(404).json({ message: 'Proposal not found' });
    }

    proposal.status = 'negotiating';
    proposal.negotiatedAmount = negotiatedAmount;
    await proposal.save();

    res.status(200).json({ message: 'Counter-offer sent', proposal });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Freelancer accepts the client's counter-offer
// @route  PUT /api/proposals/:id/accept-negotiation
exports.acceptNegotiation = async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);
    if (!proposal) {
      return res.status(404).json({ message: 'Proposal not found' });
    }

    if (proposal.status !== 'negotiating') {
      return res.status(400).json({ message: 'This proposal is not under negotiation' });
    }

    proposal.bidAmount = proposal.negotiatedAmount;
    proposal.status = 'accepted';
    await proposal.save();

    const gig = await Gig.findById(proposal.gig);
    if (gig) {
      const applicant = gig.applicants.find(
        (a) => a.freelancer.toString() === proposal.freelancer.toString()
      );
      if (applicant) {
        applicant.status = 'accepted';
      } else {
        gig.applicants.push({ freelancer: proposal.freelancer, status: 'accepted' });
      }
      gig.status = 'in-progress';
      await gig.save();
    }

    res.status(200).json({ message: 'Counter-offer accepted', proposal });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Freelancer declines the client's counter-offer
// @route  PUT /api/proposals/:id/decline-negotiation
exports.declineNegotiation = async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);
    if (!proposal) {
      return res.status(404).json({ message: 'Proposal not found' });
    }

    if (proposal.status !== 'negotiating') {
      return res.status(400).json({ message: 'This proposal is not under negotiation' });
    }

    proposal.status = 'rejected';
    await proposal.save();

    res.status(200).json({ message: 'Counter-offer declined', proposal });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};