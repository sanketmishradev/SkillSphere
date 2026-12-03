const Notification = require('../models/Notification');

const createNotification = async (userId, type, message, relatedId = null) => {
  try {
    const notification = await Notification.create({
      user: userId,
      type,
      message,
      relatedId,
    });
    return notification;
  } catch (err) {
    console.error('Notification creation failed:', err.message);
  }
};

module.exports = createNotification;