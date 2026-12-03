const express = require('express');
const router = express.Router();
const {
  sendMessage,
  getChatHistory,
  markAsRead,
} = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, sendMessage);
router.get('/:userId', protect, getChatHistory);
router.put('/:userId/read', protect, markAsRead);

module.exports = router;