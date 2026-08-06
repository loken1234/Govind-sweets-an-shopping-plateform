const { verifyToken } = require('../utils/jwt');
const User = require('../models/User');
const { sendError } = require('../utils/response');

const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) return sendError(res, 'Not authorized, no token', 401);

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return sendError(res, 'User not found', 401);
    if (user.status === 'inactive') return sendError(res, 'Account is inactive', 403);

    req.user = user;
    next();
  } catch (error) {
    return sendError(res, 'Not authorized, token failed', 401);
  }
};

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  return sendError(res, 'Admin access required', 403);
};

module.exports = { protect, adminOnly };
