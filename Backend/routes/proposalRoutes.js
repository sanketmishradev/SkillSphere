const express = require('express');
const router = express.Router();
const {
  submitProposal,
  getProposalsForGig,
  getMyProposals,
  acceptProposal,
  rejectProposal,
  negotiateProposal,
  acceptNegotiation,
  declineNegotiation,
} = require('../controllers/proposalController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/:gigId', protect, authorize('freelancer'), submitProposal);
router.get('/gig/:gigId', protect, authorize('client'), getProposalsForGig);
router.get('/me', protect, authorize('freelancer'), getMyProposals);
router.put('/:id/accept', protect, authorize('client'), acceptProposal);
router.put('/:id/reject', protect, authorize('client'), rejectProposal);
router.put('/:id/negotiate', protect, authorize('client'), negotiateProposal);
router.put('/:id/accept-negotiation', protect, authorize('freelancer'), acceptNegotiation);
router.put('/:id/decline-negotiation', protect, authorize('freelancer'), declineNegotiation);

module.exports = router;