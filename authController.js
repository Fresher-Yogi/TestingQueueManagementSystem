// backend/controllers/authController.js

import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Admin from '../models/Admin.js';
import { JWT_SECRET } from '../config/config.js';
import { validateEmail, validatePassword } from '../utils/validation.js';

/**
 * Generate JWT token for user/admin
 * @param {Object} payload - user info
 * @returns {String} JWT token
 */
const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
};

/**
 * Register new user
 */
export const registerUser  = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate inputs
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required' });
    }
    if (!validateEmail(email)) {
      return res.status(400).json({ success: false, message: 'Invalid email format' });
    }
    if (!validatePassword(password)) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters, include uppercase, lowercase, number and special character' });
    }

    // Check if user exists
    const existingUser  = await User.findOne({ email: email.toLowerCase() });
    if (existingUser ) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    // Create user
    const user = new User({
      name,
      email: email.toLowerCase(),
      password,
      role: 'user',
    });
    await user.save();

    // Generate token
    const token = generateToken({ id: user._id, role: user.role });

    res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (error) {
    console.error('registerUser  error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * Login user
 */
export const loginUser  = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate inputs
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken({ id: user._id, role: user.role });

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (error) {
    console.error('loginUser  error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * Register new admin (restricted)
 */
export const registerAdmin = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validate inputs
    if (!username || !email || !password) {
      return res.status(400).json({ success: false, message: 'Username, email and password are required' });
    }
    if (!validateEmail(email)) {
      return res.status(400).json({ success: false, message: 'Invalid email format' });
    }
    if (!validatePassword(password)) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters, include uppercase, lowercase, number and special character' });
    }

    // Check if admin exists by username or email
    const existingAdminByUsername = await Admin.findOne({ username: username.trim() });
    if (existingAdminByUsername) {
      return res.status(400).json({ success: false, message: 'Username already taken' });
    }
    const existingAdminByEmail = await Admin.findOne({ email: email.toLowerCase() });
    if (existingAdminByEmail) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    // Create admin
    const admin = new Admin({
      username: username.trim(),
      email: email.toLowerCase(),
      password,
      role: 'admin',
    });
    await admin.save();

    // Generate token
    const token = generateToken({ id: admin._id, role: admin.role });

    res.status(201).json({
      success: true,
      data: {
        token,
        admin: {
          id: admin._id,
          username: admin.username,
          email: admin.email,
          role: admin.role,
          createdAt: admin.createdAt,
        },
      },
    });
  } catch (error) {
    console.error('registerAdmin error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * Login admin
 */
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate inputs
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await admin.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken({ id: admin._id, role: admin.role });

    res.json({
      success: true,
      data: {
        token,
        admin: {
          id: admin._id,
          username: admin.username,
          email: admin.email,
          role: admin.role,
          createdAt: admin.createdAt,
        },
      },
    });
  } catch (error) {
    console.error('loginAdmin error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
