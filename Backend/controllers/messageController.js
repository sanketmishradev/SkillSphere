const Message = require('../models/Message');

// @desc   Send a message (saves to DB)
// @route  POST /api/messages
exports.sendMessage = async (req, res) => {
  try {
    const { receiverId, content, fileUrl } = req.body;

    if (!receiverId || !content) {
      return res.status(400).json({ message: 'Please provide receiverId and content' });
    }

    const message = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      content,
      fileUrl: fileUrl || '',
    });

    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Get chat history between logged-in user and another user
// @route  GET /api/messages/:userId
exports.getChatHistory = async (req, res) => {
  try {
    const otherUserId = req.params.userId;

    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: otherUserId },
        { sender: otherUserId, receiver: req.user._id },
      ],
    }).sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc   Mark messages as read
// @route  PUT /api/messages/:userId/read
exports.markAsRead = async (req, res) => {
  try {
    await Message.updateMany(
      { sender: req.params.userId, receiver: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );

    res.status(200).json({ message: 'Messages marked as read' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};