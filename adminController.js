// backend/controllers/adminController.js

import User from '../models/User.js';
import Queue from '../models/Queue.js';
import Service from '../models/Service.js';
import Admin from '../models/Admin.js';
import { createNotification } from './notificationController.js';
import mongoose from 'mongoose';

/**
 * Get dashboard stats:
 * total users, total tickets issued, active queues, completed queues
 */
export const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalTickets = await Queue.countDocuments();
    const activeQueues = await Queue.countDocuments({ status: 'active' });
    const completedQueues = await Queue.countDocuments({ status: 'completed' });

    res.json({
      success: true,
      data: {
        totalUsers,
        totalTickets,
        activeQueues,
        completedQueues,
      },
    });
  } catch (error) {
    console.error('getDashboardStats error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * Manage services CRUD:
 * - add: POST /api/admin/services
 * - update: PUT /api/admin/services/:id
 * - delete: DELETE /api/admin/services/:id
 */
export const addService = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Service name is required' });
    }

    // Check duplicate name
    const existing = await Service.findOne({ name: name.trim() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Service name already exists' });
    }

    const service = new Service({ name: name.trim(), description: description || '' });
    await service.save();

    res.status(201).json({ success: true, data: service });
  } catch (error) {
    console.error('addService error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Service name is required' });
    }

    // Check duplicate name excluding current service
    const existing = await Service.findOne({ name: name.trim(), _id: { $ne: id } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Service name already exists' });
    }

    const service = await Service.findById(id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    service.name = name.trim();
    service.description = description || '';
    await service.save();

    res.json({ success: true, data: service });
  } catch (error) {
    console.error('updateService error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const deleteService = async (req, res) => {
  try {
    const { id } = req.params;

    const service = await Service.findById(id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    // Optional: check if service has active tickets before deleting
    const activeTickets = await Queue.countDocuments({ serviceId: id, status: { $in: ['waiting', 'active'] } });
    if (activeTickets > 0) {
      return res.status(400).json({ success: false, message: 'Cannot delete service with active tickets' });
    }

    await service.deleteOne();

    res.json({ success: true, message: 'Service deleted' });
  } catch (error) {
    console.error('deleteService error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * Get queue overview:
 * Returns current queue length per service and waiting time estimates
 */
export const getQueueOverview = async (req, res) => {
  try {
    // Aggregate queue counts by service and status
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    // Get all services
    const services = await Service.find().lean();

    // Aggregate counts per service
    const queueData = await Queue.aggregate([
      { $match: { createdAt: { $gte: startOfDay }, status: { $in: ['waiting', 'active'] } } },
      {
        $group: {
          _id: { serviceId: '$serviceId', status: '$status' },
          count: { $sum: 1 },
          avgWaitTimeMs: { $avg: { $subtract: [new Date(), '$createdAt'] } },
        },
      },
    ]);

    // Map serviceId to data
    const overview = services.map((service) => {
      const waitingData = queueData.find(
        (q) => q._id.serviceId.toString() === service._id.toString() && q._id.status === 'waiting'
      );
      const activeData = queueData.find(
        (q) => q._id.serviceId.toString() === service._id.toString() && q._id.status === 'active'
      );

      // Estimate waiting time in minutes (avg wait time of active + waiting tickets)
      const avgWaitMs = (waitingData?.avgWaitTimeMs || 0) + (activeData?.avgWaitTimeMs || 0);
      const avgWaitMinutes = avgWaitMs > 0 ? Math.round(avgWaitMs / 60000) : 0;

      return {
        serviceId: service._id,
        serviceName: service.name,
        waitingCount: waitingData?.count || 0,
        activeCount: activeData?.count || 0,
        estimatedWaitTimeMinutes: avgWaitMinutes,
      };
    });

    res.json({ success: true, data: overview });
  } catch (error) {
    console.error('getQueueOverview error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * Generate reports:
 * Returns daily/weekly/monthly ticket stats grouped by service
 * Query params: from=YYYY-MM-DD, to=YYYY-MM-DD
 */
export const generateReports = async (req, res) => {
  try {
    const { from, to } = req.query;

    let fromDate = from ? new Date(from) : new Date(new Date().setDate(new Date().getDate() - 30)); // default last 30 days
    let toDate = to ? new Date(to) : new Date();

    // Normalize toDate to end of day
    toDate.setHours(23, 59, 59, 999);

    // Aggregate tickets grouped by service and day
    const reports = await Queue.aggregate([
      {
        $match: {
          createdAt: { $gte: fromDate, $lte: toDate },
          status: { $in: ['completed', 'active', 'waiting', 'canceled'] },
        },
      },
      {
        $lookup: {
          from: 'services',
          localField: 'serviceId',
          foreignField: '_id',
          as: 'service',
        },
      },
      { $unwind: '$service' },
      {
        $group: {
          _id: {
            serviceId: '$serviceId',
            serviceName: '$service.name',
            day: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          },
          ticketsIssued: { $sum: 1 },
          completedCount: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          waitingCount: { $sum: { $cond: [{ $eq: ['$status', 'waiting'] }, 1, 0] } },
          canceledCount: { $sum: { $cond: [{ $eq: ['$status', 'canceled'] }, 1, 0] } },
          activeCount: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } },
          avgWaitTimeMs: {
            $avg: {
              $cond: [
                { $eq: ['$status', 'completed'] },
                { $subtract: ['$updatedAt', '$createdAt'] },
                null,
              ],
            },
          },
        },
      },
      {
        $sort: { '_id.day': 1, '_id.serviceName': 1 },
      },
    ]);

    // Format avgWaitTime to minutes string
    const formattedReports = reports.map((r) => ({
      service: r._id.serviceName,
      date: r._id.day,
      ticketsIssued: r.ticketsIssued,
      completedCount: r.completedCount,
      waitingCount: r.waitingCount,
      canceledCount: r.canceledCount,
      activeCount: r.activeCount,
      avgWaitTime: r.avgWaitTimeMs ? `${Math.round(r.avgWaitTimeMs / 60000)}m` : 'N/A',
    }));

    res.json({ success: true, data: formattedReports });
  } catch (error) {
    console.error('generateReports error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * Admin settings update:
 * Update admin profile, password, preferences
 */
export const adminSettings = async (req, res) => {
  try {
    const adminId = req.admin._id;
    const { username, email, password, preferences } = req.body;

    const admin = await Admin.findById(adminId);
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }

    if (username) {
      // Check duplicate username
      const existing = await Admin.findOne({ username: username.trim(), _id: { $ne: adminId } });
      if (existing) {
        return res.status(400).json({ success: false, message: 'Username already taken' });
      }
      admin.username = username.trim();
    }

    if (email) {
      // Check duplicate email
      const existingEmail = await Admin.findOne({ email: email.toLowerCase(), _id: { $ne: adminId } });
      if (existingEmail) {
        return res.status(400).json({ success: false, message: 'Email already in use' });
      }
      admin.email = email.toLowerCase();
    }

    if (password) {
      admin.password = password; // Will be hashed by pre-save hook in Admin model
    }

    if (preferences) {
      admin.preferences = preferences; // Assuming preferences is a field in Admin schema (optional)
    }

    await admin.save();

    res.json({
      success: true,
      data: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        preferences: admin.preferences || {},
      },
    });
  } catch (error) {
    console.error('adminSettings error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
