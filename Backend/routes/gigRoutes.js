const express = require('express');
const router = express.Router();
const {
  createGig,
  getAllGigs,
  getGigById,
  applyToGig,
  updateGig,
  getRecommendedGigs,
} = require('../controllers/gigController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('client'), createGig);
router.get('/', getAllGigs);
router.get('/recommended', protect, authorize('freelancer'), getRecommendedGigs);
router.get('/:id', getGigById);
router.post('/:id/apply', protect, authorize('freelancer'), applyToGig);
router.put('/:id', protect, authorize('client'), updateGig);

module.exports = router;