// backend/config/db.js

import mongoose from 'mongoose';
import { DB_URI } from './config.js';

/**
 * Connect to MongoDB using Mongoose.
 * Uses the DB_URI from config.js or environment variables.
 */
const connectDB = async () => {
  try {
    await mongoose.connect(DB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1); // Exit process with failure
  }
};

export default connectDB;
