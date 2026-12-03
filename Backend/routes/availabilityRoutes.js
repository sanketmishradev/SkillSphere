const express = require('express');
const router = express.Router();
const { setAvailability, getAvailability, bookSlot } = require('../controllers/availabilityController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('freelancer'), setAvailability);
router.get('/:freelancerId', getAvailability);
router.put('/:id/book/:slotId', protect, authorize('client'), bookSlot);

module.exports = router;