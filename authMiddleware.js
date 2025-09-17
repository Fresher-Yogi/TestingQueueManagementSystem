// backend/middleware/authMiddleware.js

import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Admin from '../models/Admin.js';
import { JWT_SECRET } from '../config/config.js';

/**
 * Verify JWT token and attach user/admin to req
 */
export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization || req.headers.Authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    req.userRole = decoded.role;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

/**
 * Protect route for normal users only
 */
export const protectUser  = async (req, res, next) => {
  verifyToken(req, res, async () => {
    if (req.userRole !== 'user') {
      return res.status(403).json({ success: false, message: 'User  access only' });
    }
    try {
      const user = await User.findById(req.userId).select('-password');
      if (!user) {
        return res.status(401).json({ success: false, message: 'User  not found' });
      }
      req.user = user;
      next();
    } catch (error) {
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  });
};

/**
 * Protect route for admin only
 */
export const protectAdmin = async (req, res, next) => {
  verifyToken(req, res, async () => {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access only' });
    }
    try {
      const admin = await Admin.findById(req.userId).select('-password');
      if (!admin) {
        return res.status(401).json({ success: false, message: 'Admin not found' });
      }
      req.admin = admin;
      next();
    } catch (error) {
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  });
};

/**
 * Middleware to check if user is admin (alternative)
 */
export const isAdmin = (req, res, next) => {
  if (req.userRole === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Admins only.' });
  }
};

// export default {
//   verifyToken,
//   protectUser ,
//   protectAdmin,
//   isAdmin,
// };



// backend/middleware/errorMiddleware.js
export const notFound= (req, res, next) => {
  res.status(404);
  res.json({ success: false, message: `Route ${req.originalUrl} not found` });
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);
  res.json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
};

// module.exports = { notFound, errorHandler };



// exports = { notFound, errorHandler };
