const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const { sendSuccess, sendError } = require('../utils/response');

// POST /api/customer/register
const register = async (req, res) => {
  try {
    const { name, email, phone, gender, occupation, pincode, city, state, password, password_confirmation } = req.body;

    if (!name || !email || !phone || !password)
      return sendError(res, 'Name, email, phone and password are required', 400);

    if (password_confirmation && password !== password_confirmation)
      return sendError(res, 'Passwords do not match', 400);

    if (password.length < 6)
      return sendError(res, 'Password must be at least 6 characters', 400);

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) return sendError(res, 'Email already registered', 409);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      phone,
      gender: gender || 'male',
      occupation: occupation || '',
      pincode: pincode || '',
      city: city || '',
      state: state || '',
      password,
    });

    return sendSuccess(res, 'Registration successful! Please login.', { id: user._id, name: user.name, email: user.email }, 201);
  } catch (error) {
    console.error('Registration error:', error);
    return sendError(res, error.message || 'Registration failed', 400);
  }
};

// POST /api/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return sendError(res, 'Email and password are required', 400);

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.matchPassword(password)))
      return sendError(res, 'Invalid email or password', 401);

    if (user.status === 'inactive')
      return sendError(res, 'Your account has been deactivated', 403);

    const token = generateToken(user._id, user.role);
    return sendSuccess(res, 'Login successful', {
      token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role },
    });
  } catch (error) {
    console.error('Login error:', error);
    return sendError(res, error.message || 'Login failed', 400);
  }
};

// POST /api/logout
const logout = async (req, res) => {
  return sendSuccess(res, 'Logged out successfully');
};

// POST /api/forgot-password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return sendError(res, 'Email is required', 400);
    await User.findOne({ email: email.toLowerCase() });
    return sendSuccess(res, 'If an account with that email exists, a reset link has been sent.');
  } catch (error) {
    return sendError(res, error.message || 'Forgot password failed', 400);
  }
};

// GET /api/customer/profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    return sendSuccess(res, 'Profile fetched', user);
  } catch (error) {
    return sendError(res, error.message || 'Profile fetch failed', 400);
  }
};

// PUT /api/customer/profile
const updateProfile = async (req, res) => {
  try {
    const { name, phone, gender, occupation, pincode, city, state } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, gender, occupation, pincode, city, state },
      { new: true, runValidators: true }
    ).select('-password');
    return sendSuccess(res, 'Profile updated successfully', user);
  } catch (error) {
    return sendError(res, error.message || 'Profile update failed', 400);
  }
};

module.exports = { register, login, logout, forgotPassword, getProfile, updateProfile };
