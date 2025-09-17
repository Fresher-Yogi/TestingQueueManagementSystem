// backend/utils/validation.js

import validator from 'validator';

// Email validation function


// const validator = require('validator');

export function validateEmail(email) {
  return validator.isEmail(email);
}

export function validatePassword(password) {
  return typeof password === 'string' && password.length >= 6;
}

export function validateLoginInput({ email, password }) {
  const errors = [];
  if (!email || !validateEmail(email)) errors.push('Invalid email format');
  if (!password || !validatePassword(password)) errors.push('Password must be at least 6 characters');
  return errors;
}

export function validateRegisterInput({ email, password, name }) {
  const errors = validateLoginInput({ email, password });
  if (!name || name.trim().length === 0) errors.push('Name is required');
  return errors;
}

export function validateServiceInput({ name }) {
  const errors = [];
  if (!name || name.trim().length === 0) errors.push('Service name is required');
  if (name && name.length > 100) errors.push('Service name must be less than 100 characters');
  return errors;
}

export function validateQueueRequest({ serviceId }) {
  const errors = [];
  if (!serviceId) errors.push('Service ID is required');
  return errors;
}

// module.exports = {
//   validateEmail,
//   validatePassword,
//   validateLoginInput,
//   validateRegisterInput,
//   validateServiceInput,
//   validateQueueRequest,
// };
