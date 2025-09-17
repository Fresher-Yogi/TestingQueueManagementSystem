// backend/config/config.js

import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

/**
 * Application-level constants and configuration.
 * Values are read from environment variables with sensible defaults.
 */

export const PORT = process.env.PORT || 5000;

export const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_here';

export const DB_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/queue-management-system';
