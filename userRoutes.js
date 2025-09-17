import express from 'express';

// User controller functions (yeh file mein hone chahiye)
import {
  getUserProfile,
  updateUserProfile,
  getUserTickets,      // Agar user ke tickets dikhane hain
  deleteUserAccount    // Agar user apna account delete kar sake
} from '../controllers/userController.js';

// Auth middleware (yeh file mein hone chahiye)
import { protectUser } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get logged-in user's profile
router.get('/profile', protectUser, getUserProfile);

// Update logged-in user's profile
router.put('/profile', protectUser, updateUserProfile);

// Get all tickets of logged-in user
router.get('/tickets', protectUser, getUserTickets);

// Delete user account
router.delete('/delete', protectUser, deleteUserAccount);

export default router;