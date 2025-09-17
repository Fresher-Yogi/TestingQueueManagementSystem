// backend/controllers/notificationController.js

import Notification from '../models/Notification.js';

/**
 * Create a notification for a user
 * @param {String} userId - User ObjectId string
 * @param {String} message - Notification message
 * @param {String} type - One of "info", "success", "warning", "error"
 * @returns {Promise<Notification>} Created notification document
 */
export const createNotification = async (userId, message, type = 'info') => {
  try {
    const notification = new Notification({
      userId,
      message,
      type,
      isRead: false,
    });
    await notification.save();
    return notification;
  } catch (error) {
    console.error('createNotification error:', error);
    throw error;
  }
};

/**
 * Get all notifications of logged-in user, sorted by createdAt DESC
 * Returns both unread and read notifications separately
 */
export const getUserNotifications = async (req, res) => {
  try {
    const userId = req.user._id;

    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    const unread = notifications.filter((n) => !n.isRead);
    const read = notifications.filter((n) => n.isRead);

    res.json({
      success: true,
      data: {
        unread,
        read,
      },
    });
  } catch (error) {
    console.error('getUser Notifications error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * Mark a single notification as read by ID
 */
export const markAsRead = async (req, res) => {
  try {
    const userId = req.user._id;
    const notificationId = req.params.id;

    const notification = await Notification.findOne({
      _id: notificationId,
      userId,
    });

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    if (notification.isRead) {
      return res.json({ success: true, message: 'Notification already marked as read' });
    }

    notification.isRead = true;
    await notification.save();

    res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    console.error('markAsRead error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * Mark all notifications of logged-in user as read
 */
export const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user._id;

    await Notification.updateMany({ userId, isRead: false }, { isRead: true });

    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    console.error('markAllAsRead error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
