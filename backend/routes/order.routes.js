const express = require('express');
const router = express.Router();
const { checkoutSummary, placeOrder, createRazorpayOrder, verifyRazorpayPayment, getOrder } = require('../controllers/order.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);
router.post('/checkout-summary', checkoutSummary);
router.post('/place', placeOrder);
router.post('/razorpay/create', createRazorpayOrder);
router.post('/razorpay/verify', verifyRazorpayPayment);
router.get('/:id', getOrder);

module.exports = router;
