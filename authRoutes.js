// backend/routes/authRoutes.js

import express from 'express';
import {
  registerUser ,
  loginUser ,
  registerAdmin,
  loginAdmin,
} from '../controllers/authController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// User registration
router.post('/register', registerUser );

// User login
router.post('/login', loginUser );

// Admin registration - restricted, protect with admin middleware
// For initial setup, you may disable protectAdmin or create admin manually
router.post('/admin/register', protectAdmin, registerAdmin);

// Admin login
router.post('/admin/login', loginAdmin);

export default router;
