const express = require('express');
const router = express.Router();
const { register, login, logout, forgotPassword, getProfile, updateProfile } = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/customer/register', register);
router.post('/login', login);
router.post('/logout', protect, logout);
router.post('/forgot-password', forgotPassword);
router.get('/customer/profile', protect, getProfile);
router.put('/customer/profile', protect, updateProfile);

module.exports = router;
