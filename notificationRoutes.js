// backend/routes/notificationRoutes.js

import express from 'express';

import Notification from '../models/Notification.js'; // Add this import at the top

import {
  getUserNotifications,
  markAsRead,
  markAllAsRead,
} from '../controllers/notificationController.js';

import { protectUser  } from '../middleware/authMiddleware.js';

const router = express.Router();




// Notifications count endpoint
router.get('/count', async (req, res) => {
  try {
    const count = await Notification.countDocuments();
    res.json({ count });
  } catch (err) {
    res.status(500).json({ count: 0, error: err.message });
  }
});





// Get all notifications for logged-in user
router.get('/', protectUser , getUserNotifications);

// Mark one notification as read
router.put('/:id/read', protectUser , markAsRead);

// Mark all notifications as read
router.put('/read-all', protectUser , markAllAsRead);

export default router;
