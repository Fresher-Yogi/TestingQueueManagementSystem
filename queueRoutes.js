// backend/routes/queueRoutes.js

import express from 'express';
import {
  createTicket,
  getUserTickets,
  getQueueStatus,
  callNext,
  completeTicket,
  cancelTicket,
} from '../controllers/queueController.js';

import { protectUser , protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();




// ...existing code...
// GET /api/queue/avg-wait-time
router.get('/avg-wait-time', async (req, res) => {
  try {
    // Example: calculate average from all queues
    const queues = await Queue.find({ active: true });
    const avgWaitTime =
      queues.length > 0
        ? Math.round(
            queues.reduce((sum, q) => sum + (q.waitTime || 0), 0) / queues.length
          )
        : 0;
    res.json({ avgWaitTime });
  } catch (err) {
    res.status(500).json({ avgWaitTime: 0, error: err.message });
  }
});
// ...existing code...





// Create ticket (User  protected)
router.post('/ticket', protectUser , createTicket);

// Get all tickets of logged-in user (User  protected)
router.get('/user', protectUser , getUserTickets);

// Get live queue status for a service (public)
router.get('/status/:serviceId', getQueueStatus);

// Call next ticket (Admin protected)
router.put('/next/:serviceId', protectAdmin, callNext);

// Complete ticket (Admin protected)
router.put('/complete/:ticketId', protectAdmin, completeTicket);

// Cancel ticket (User  protected)
router.put('/cancel/:ticketId', protectUser , cancelTicket);



export default router;
