const express = require('express');
const router = express.Router();
const { updateProgress, addLog, getProgress } = require('../controllers/progressController');
const { protect } = require('../middleware/authMiddleware');

router.post('/:gigId', protect, updateProgress);
router.post('/:gigId/log', protect, addLog);
router.get('/:gigId', protect, getProgress);

module.exports = router;