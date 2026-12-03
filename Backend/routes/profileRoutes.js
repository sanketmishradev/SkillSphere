const express = require('express');
const router = express.Router();
const {
  createOrUpdateProfile,
  getMyProfile,
  getProfileByUserId,
  uploadFile,
} = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

router.post('/', protect, createOrUpdateProfile);
router.get('/me', protect, getMyProfile);
router.post('/upload', protect, upload.single('file'), uploadFile);
router.get('/:userId', getProfileByUserId);

module.exports = router;