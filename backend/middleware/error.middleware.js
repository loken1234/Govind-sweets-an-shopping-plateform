const { sendError } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
  console.error('❌ Error:', err.message);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return sendError(res, 'Validation Error', 400, errors);
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return sendError(res, `${field} already exists`, 409);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') return sendError(res, 'Invalid token', 401);
  if (err.name === 'TokenExpiredError') return sendError(res, 'Token expired', 401);

  // Mongoose CastError (invalid ObjectId)
  if (err.name === 'CastError') return sendError(res, 'Resource not found', 404);

  // Default
  return sendError(res, err.message || 'Internal Server Error', err.statusCode || 500);
};

module.exports = errorHandler;
