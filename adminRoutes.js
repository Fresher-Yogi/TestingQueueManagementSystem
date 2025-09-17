// backend/routes/adminRoutes.js

import express from 'express';
import User from '../models/User.js'; // adjust path if needed


import {
  getDashboardStats,
  getQueueOverview,
  addService,
  updateService,
  deleteService,
  generateReports,
  adminSettings,
} from '../controllers/adminController.js';

import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();




// GET /api/admin/users/count
router.get('/users/count', async (req, res) => {
  try {
    const count = await User.countDocuments();
    res.json({ count });
  } catch (err) {
    res.status(500).json({ count: 0, error: err.message });
  }
});





// Protect all routes with admin middleware
router.use(protectAdmin);

// Dashboard stats
router.get('/dashboard', getDashboardStats);

// Queue overview
router.get('/queues', getQueueOverview);

// Services CRUD
router.post('/services', addService);
router.put('/services/:id', updateService);
router.delete('/services/:id', deleteService);

// Reports
router.get('/reports', generateReports);

// Admin settings update
router.put('/settings', adminSettings);




export default router;
