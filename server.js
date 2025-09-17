






// Changes with the help of Copilot by yogi
// import app from './app.js';

// app.listen(PORT || 5000, () => {
//   console.log(`🚀 Server running on port ${PORT || 5000}`);
// });




// backend/server.js
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import dotenv from 'dotenv';  

import connectDB from './config/db.js';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import queueRoutes from './routes/queueRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';


import { PORT } from './config/config.js';

// Load environment variables from .env file
dotenv.config();

// Connect to MongoDB
console.log('Connecting to MongoDB...');
connectDB();
console.log('MongoDB connection attempted, starting server...');


// const express = require('express');
// const PORT = 5000;          //3000

// // Dummy data for demonstration
// let users = [{id: 1, name: 'Test User'}];
// let queues = [{id: 1, active: true}];
// let notifications = [{id: 1, message: 'Welcome!'}];

// // API endpoint: Total users count
// app.get('/api/users/count', (req, res) => {
//   res.json({ count: users.length });
// });

// // API endpoint: Active queues count
// app.get('/api/queues/active-count', (req, res) => {
//   res.json({ count: queues.filter(q => q.active).length });
// });

// // API endpoint: Average wait time (dummy)
// app.get('/api/queues/avg-wait-time', (req, res) => {
//   res.json({ avgWaitTime: 15 });
// });

// // API endpoint: Notifications count
// app.get('/api/notifications/count', (req, res) => {
//   res.json({ count: notifications.length });
// });

// // Serve frontend files (adjust path as needed)
// app.use(express.static('../queue-management-system-final'));

// app.listen(PORT, () => {
  //   console.log(`Server running at http://localhost:${PORT}`);
// });



// // __dirname workaround for ES modules
 const __filename = fileURLToPath(import.meta.url);
 const __dirname = path.dirname(__filename);
 
 const app = express();


// // Middleware
app.use(helmet()); // Security headers
app.use(cors()); // Enable CORS for all origins (configure if needed)
app.use(compression()); // Compress responses
app.use(express.json()); // Parse JSON request bodies
app.use(morgan('dev')); // HTTP request logger

// // API Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/notifications', notificationRoutes);




// // 404 handler for unknown API routes
// app.use('/api/*', (req, res) => {
//   res.status(404).json({ success: false, message: 'API endpoint not found' });
// });



app.use(/^\/api(\/|$)/, (req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found' });
});


// Serve static frontend files and assets from root folder (queue-management-system/)
app.use(express.static(path.join(__dirname, '../')));

// // SPA fallback: serve index.html for all other routes (non-API)
// app.get('/*', (req, res) => {
//   res.sendFile(path.join(__dirname, '../index.html'));
// });
app.use((req, res, next) => {
  // Agar request /api se start nahi hoti, tabhi index.html serve karo
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, '../index.html'));
  } else {
    next();
  }
});



// Global error handler middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  const statusCode = err.status || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});



// Start server
app.listen(PORT || 5000, () => {
  console.log(`🚀 Server running on port ${PORT || 5000}`);
});
