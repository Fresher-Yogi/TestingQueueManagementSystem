// backend/controllers/queueController.js

import Queue from '../models/Queue.js';
import Service from '../models/Service.js';
import { generateTicketQR } from '../utils/generateQR.js';
import { createNotification } from './notificationController.js'; // Import notification function

/**
 * Create a new ticket for a user selecting a service
 * Generates ticketNumber (auto-increment per service per day) and QR code
 */
export const createTicket = async (req, res) => {
  try {
    const userId = req.user._id;
    const { serviceId } = req.body;

    if (!serviceId) {
      return res.status(400).json({ success: false, message: 'Service ID is required' });
    }

    // Validate service exists
    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    // Get next ticket number for this service today
    const ticketNumber = await Queue.getNextTicketNumber(serviceId);

    // Create ticket document
    const ticket = new Queue({
      serviceId,
      userId,
      ticketNumber,
      status: 'waiting',
    });

    await ticket.save();

    // Generate QR code with ticket info
    const qrPath = await generateTicketQR({
      serviceId: service._id.toString(),
      ticketNumber,
      userId: userId.toString(),
    });

    // Create notification for ticket creation
    await createNotification(
      userId,
      `Your ticket #${ticketNumber} has been generated for service "${service.name}".`,
      'success'
    );

    res.status(201).json({
      success: true,
      data: {
        ticket: {
          id: ticket._id,
          serviceId: ticket.serviceId,
          userId: ticket.userId,
          ticketNumber: ticket.ticketNumber,
          status: ticket.status,
          createdAt: ticket.createdAt,
          qrCodePath: qrPath,
        },
      },
    });
  } catch (error) {
    console.error('createTicket error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * Get all tickets of the logged-in user
 */
export const getUserTickets = async (req, res) => {
  try {
    const userId = req.user._id;

    const tickets = await Queue.find({ userId })
      .populate('serviceId', 'name description')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: tickets.map((t) => ({
        id: t._id,
        service: t.serviceId,
        ticketNumber: t.ticketNumber,
        status: t.status,
        createdAt: t.createdAt,
      })),
    });
  } catch (error) {
    console.error('getUser Tickets error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * Get live queue status for a service
 * Returns counts of tickets by status and next ticket info
 */
export const getQueueStatus = async (req, res) => {
  try {
    const { serviceId } = req.params;

    // Validate service exists
    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    // Count tickets by status for this service and today
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const counts = await Queue.aggregate([
      {
        $match: {
          serviceId: service._id,
          createdAt: { $gte: startOfDay },
          status: { $in: ['waiting', 'active'] },
        },
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // Format counts
    const statusCounts = {
      waiting: 0,
      active: 0,
    };
    counts.forEach((c) => {
      statusCounts[c._id] = c.count;
    });

    // Find next ticket to call (lowest ticketNumber with status 'waiting')
    const nextTicket = await Queue.findOne({
      serviceId: service._id,
      status: 'waiting',
      createdAt: { $gte: startOfDay },
    })
      .sort({ ticketNumber: 1 })
      .select('ticketNumber userId status createdAt')
      .lean();

    res.json({
      success: true,
      data: {
        service: {
          id: service._id,
          name: service.name,
        },
        counts: statusCounts,
        nextTicket,
      },
    });
  } catch (error) {
    console.error('getQueueStatus error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * Admin only: Call next ticket for a service
 * Marks the next waiting ticket as active
 */
export const callNext = async (req, res) => {
  try {
    const { serviceId } = req.params;

    // Validate service exists
    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    // Check if there is already an active ticket for this service today
    const activeTicket = await Queue.findOne({
      serviceId: service._id,
      status: 'active',
      createdAt: { $gte: startOfDay },
    });

    if (activeTicket) {
      return res.status(400).json({ success: false, message: 'There is already an active ticket' });
    }

    // Find next waiting ticket
    const nextTicket = await Queue.findOne({
      serviceId: service._id,
      status: 'waiting',
      createdAt: { $gte: startOfDay },
    }).sort({ ticketNumber: 1 });

    if (!nextTicket) {
      return res.status(404).json({ success: false, message: 'No waiting tickets found' });
    }

    // Update ticket status to active
    nextTicket.status = 'active';
    await nextTicket.save();

    // Notify the user that their ticket is now active
    await createNotification(
      nextTicket.userId,
      `Your ticket #${nextTicket.ticketNumber} is now active.`,
      'info'
    );

    res.json({
      success: true,
      data: {
        ticketId: nextTicket._id,
        ticketNumber: nextTicket.ticketNumber,
        status: nextTicket.status,
      },
    });
  } catch (error) {
    console.error('callNext error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * Admin only: Mark active ticket as completed
 */
export const completeTicket = async (req, res) => {
  try {
    const { ticketId } = req.params;

    const ticket = await Queue.findById(ticketId);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    if (ticket.status !== 'active') {
      return res.status(400).json({ success: false, message: 'Only active tickets can be completed' });
    }

    ticket.status = 'completed';
    await ticket.save();

    // Notify user ticket is completed
    await createNotification(
      ticket.userId,
      `Your ticket #${ticket.ticketNumber} is completed.`,
      'success'
    );

    res.json({
      success: true,
      data: {
        ticketId: ticket._id,
        status: ticket.status,
      },
    });
  } catch (error) {
    console.error('completeTicket error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * User can cancel their ticket if not completed or canceled yet
 */
export const cancelTicket = async (req, res) => {
  try {
    const userId = req.user._id;
    const { ticketId } = req.params;

    const ticket = await Queue.findById(ticketId);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    if (ticket.userId.toString() !== userId.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this ticket' });
    }

    if (['completed', 'canceled'].includes(ticket.status)) {
      return res.status(400).json({ success: false, message: 'Ticket already completed or canceled' });
    }

    ticket.status = 'canceled';
    await ticket.save();

    // Notify user ticket is canceled
    await createNotification(
      userId,
      `Your ticket #${ticket.ticketNumber} has been canceled.`,
      'warning'
    );

    res.json({
      success: true,
      data: {
        ticketId: ticket._id,
        status: ticket.status,
      },
    });
  } catch (error) {
    console.error('cancelTicket error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
