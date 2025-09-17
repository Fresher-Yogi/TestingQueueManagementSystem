// backend/models/Queue.js

import mongoose from 'mongoose';

const queueSchema = new mongoose.Schema(
  {
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    ticketNumber: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['waiting', 'active', 'completed', 'canceled'],
      default: 'waiting',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

/**
 * Auto-increment ticketNumber per service per day.
 * We implement a static method to get next ticket number before saving.
 */
queueSchema.statics.getNextTicketNumber = async function (serviceId) {
  // Get today's date at midnight
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  // Find max ticketNumber for this service created today
  const lastTicket = await this.findOne({
    serviceId,
    createdAt: { $gte: startOfDay },
  })
    .sort({ ticketNumber: -1 })
    .select('ticketNumber')
    .lean();

  return lastTicket ? lastTicket.ticketNumber + 1 : 1;
};

const Queue = mongoose.model('Queue', queueSchema);
export default Queue;
