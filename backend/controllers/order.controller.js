const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Address = require('../models/Address');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const { sendSuccess, sendError } = require('../utils/response');

const DELIVERY_CHARGE = 50;
const FREE_DELIVERY_THRESHOLD = 499;
const TAX_RATE = 0.05;

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// POST /api/orders/checkout-summary
const checkoutSummary = async (req, res) => {
  try {
    const { address_id } = req.body;
    if (!address_id) return sendError(res, 'Address is required', 400);

    const address = await Address.findOne({ _id: address_id, user_id: req.user._id });
    if (!address) return sendError(res, 'Address not found', 404);

    const cart = await Cart.findOne({ user_id: req.user._id }).populate({
      path: 'items.product_id',
      select: 'name main_image variants',
    });
    if (!cart || !cart.items || cart.items.length === 0) return sendError(res, 'Cart is empty', 400);

    const items = cart.items.map((item) => {
      const variant = item.product_id?.variants?.[item.variant_index];
      return {
        product_id: item.product_id?._id,
        product_name: item.product_id?.name || 'Sweet Product',
        product_image: item.product_id?.main_image || '',
        variant_sku: variant?.sku || 'SKU-DEFAULT',
        variant_size: variant?.size_label || '250g',
        quantity: item.quantity,
        price: item.price,
        subtotal: item.price * item.quantity,
      };
    });

    const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0);
    const delivery_charge = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
    const tax = Math.round(subtotal * TAX_RATE);
    const total = subtotal + delivery_charge + tax;

    return sendSuccess(res, 'Checkout summary', { items, address, subtotal, delivery_charge, tax, total });
  } catch (error) {
    console.error('Checkout summary error:', error);
    return sendError(res, error.message || 'Failed to generate checkout summary', 400);
  }
};

// POST /api/orders/place (COD)
const placeOrder = async (req, res) => {
  try {
    const { address_id, payment_method = 'COD' } = req.body;
    if (!address_id) return sendError(res, 'Address is required', 400);

    const address = await Address.findOne({ _id: address_id, user_id: req.user._id });
    if (!address) return sendError(res, 'Address not found', 404);

    const cart = await Cart.findOne({ user_id: req.user._id }).populate({
      path: 'items.product_id',
      select: 'name main_image variants',
    });
    if (!cart || !cart.items || cart.items.length === 0) return sendError(res, 'Cart is empty', 400);

    // Validate stock and build items
    const items = [];
    for (const item of cart.items) {
      const product = item.product_id;
      if (!product) continue;
      const variant = product.variants?.[item.variant_index];
      if (variant && variant.stock < item.quantity)
        return sendError(res, `Insufficient stock for ${product.name}`, 409);
      items.push({
        product_id: product._id,
        product_name: product.name,
        product_image: product.main_image,
        variant_sku: variant?.sku || 'SKU',
        variant_size: variant?.size_label || 'Default',
        quantity: item.quantity,
        price: item.price,
        subtotal: item.price * item.quantity,
      });
    }

    const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0);
    const delivery_charge = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
    const tax = Math.round(subtotal * TAX_RATE);
    const total = subtotal + delivery_charge + tax;

    // Deduct stock
    for (const cartItem of cart.items) {
      if (cartItem.product_id) {
        await Product.findByIdAndUpdate(
          cartItem.product_id._id,
          { $inc: { [`variants.${cartItem.variant_index}.stock`]: -cartItem.quantity } }
        );
      }
    }

    const order = await Order.create({
      user_id: req.user._id,
      items,
      address: {
        name: address.name,
        phone: address.phone,
        address_line: address.address_line,
        city: address.city,
        state: address.state,
        pincode: address.pincode,
      },
      payment_method,
      subtotal,
      delivery_charge,
      tax,
      total,
    });

    // Clear cart
    await Cart.findOneAndUpdate({ user_id: req.user._id }, { items: [] });

    return sendSuccess(res, 'Order placed successfully!', {
      order_id: order._id,
      order_number: order.order_number,
      order_status: order.order_status,
      payment_method: order.payment_method,
      total: order.total,
    }, 201);
  } catch (error) {
    console.error('Place order error:', error);
    return sendError(res, error.message || 'Failed to place order', 400);
  }
};

// POST /api/orders/razorpay/create
const createRazorpayOrder = async (req, res) => {
  try {
    const { address_id } = req.body;
    if (!address_id) return sendError(res, 'Address is required', 400);

    const cart = await Cart.findOne({ user_id: req.user._id }).populate('items.product_id');
    if (!cart || !cart.items || cart.items.length === 0) return sendError(res, 'Cart is empty', 400);

    const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const delivery_charge = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
    const tax = Math.round(subtotal * TAX_RATE);
    const total = subtotal + delivery_charge + tax;

    const razorpayOrder = await razorpay.orders.create({
      amount: total * 100, // in paise
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
    });

    return sendSuccess(res, 'Razorpay order created', {
      razorpay_order_id: razorpayOrder.id,
      amount: total,
      currency: 'INR',
      key_id: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error('Razorpay order create error:', error);
    return sendError(res, error.message || 'Failed to create Razorpay order', 400);
  }
};

// POST /api/orders/razorpay/verify
const verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, address_id } = req.body;

    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpay_signature)
      return sendError(res, 'Payment verification failed', 400);

    const address = await Address.findOne({ _id: address_id, user_id: req.user._id });
    if (!address) return sendError(res, 'Address not found', 404);

    const cart = await Cart.findOne({ user_id: req.user._id }).populate('items.product_id');
    if (!cart || !cart.items || cart.items.length === 0) return sendError(res, 'Cart is empty', 400);

    const items = [];
    for (const item of cart.items) {
      const product = item.product_id;
      if (!product) continue;
      const variant = product.variants?.[item.variant_index];
      items.push({
        product_id: product._id,
        product_name: product.name,
        product_image: product.main_image,
        variant_sku: variant?.sku || 'SKU',
        variant_size: variant?.size_label || 'Default',
        quantity: item.quantity,
        price: item.price,
        subtotal: item.price * item.quantity,
      });
    }

    const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0);
    const delivery_charge = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
    const tax = Math.round(subtotal * TAX_RATE);
    const total = subtotal + delivery_charge + tax;

    for (const cartItem of cart.items) {
      if (cartItem.product_id) {
        await Product.findByIdAndUpdate(
          cartItem.product_id._id,
          { $inc: { [`variants.${cartItem.variant_index}.stock`]: -cartItem.quantity } }
        );
      }
    }

    const order = await Order.create({
      user_id: req.user._id,
      items,
      address: {
        name: address.name,
        phone: address.phone,
        address_line: address.address_line,
        city: address.city,
        state: address.state,
        pincode: address.pincode,
      },
      payment_method: 'Razorpay',
      payment_status: 'paid',
      razorpay_order_id,
      razorpay_payment_id,
      subtotal,
      delivery_charge,
      tax,
      total,
    });

    await Cart.findOneAndUpdate({ user_id: req.user._id }, { items: [] });

    return sendSuccess(res, 'Payment verified & order placed!', {
      order_id: order._id,
      order_number: order.order_number,
      total: order.total,
    }, 201);
  } catch (error) {
    console.error('Razorpay verify error:', error);
    return sendError(res, error.message || 'Payment verification failed', 400);
  }
};

// GET /api/orders/:id
const getOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user_id: req.user._id });
    if (!order) return sendError(res, 'Order not found', 404);
    return sendSuccess(res, 'Order fetched', order);
  } catch (error) {
    return sendError(res, error.message || 'Order fetch failed', 400);
  }
};

module.exports = { checkoutSummary, placeOrder, createRazorpayOrder, verifyRazorpayPayment, getOrder };
