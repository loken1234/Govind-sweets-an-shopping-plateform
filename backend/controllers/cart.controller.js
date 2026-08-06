const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { sendSuccess, sendError } = require('../utils/response');

const DELIVERY_CHARGE = 50;
const FREE_DELIVERY_THRESHOLD = 499;
const TAX_RATE = 0.05;

const calculateTotals = (items) => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const delivery_charge = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + delivery_charge + tax;
  return { subtotal, delivery_charge, tax, total };
};

const populateCart = async (userId) => {
  const cart = await Cart.findOne({ user_id: userId }).populate({
    path: 'items.product_id',
    select: 'name main_image variants slug',
  });
  return cart;
};

// GET /api/cart
const getCart = async (req, res, next) => {
  try {
    const cart = await populateCart(req.user._id);
    if (!cart || cart.items.length === 0) {
      return sendSuccess(res, 'Cart fetched', { items: [], subtotal: 0, delivery_charge: 0, tax: 0, total: 0 });
    }
    const totals = calculateTotals(cart.items);
    return sendSuccess(res, 'Cart fetched', { items: cart.items, ...totals });
  } catch (error) {
    next(error);
  }
};

// POST /api/cart/add
const addToCart = async (req, res, next) => {
  try {
    const { product_id, variant_index, quantity = 1 } = req.body;
    if (!product_id && variant_index === undefined) return sendError(res, 'product_id and variant_index are required', 400);

    const product = await Product.findById(product_id);
    if (!product) return sendError(res, 'Product not found', 404);

    const variant = product.variants[variant_index];
    if (!variant) return sendError(res, 'Variant not found', 404);
    if (variant.stock < quantity) return sendError(res, 'Insufficient stock', 409);

    let cart = await Cart.findOne({ user_id: req.user._id });
    if (!cart) cart = new Cart({ user_id: req.user._id, items: [] });

    const existingIndex = cart.items.findIndex(
      (item) => item.product_id.toString() === product_id && item.variant_index === variant_index
    );

    if (existingIndex > -1) {
      const newQty = cart.items[existingIndex].quantity + quantity;
      if (newQty > 10) return sendError(res, 'Maximum quantity is 10', 400);
      if (variant.stock < newQty) return sendError(res, 'Insufficient stock', 409);
      cart.items[existingIndex].quantity = newQty;
    } else {
      cart.items.push({ product_id, variant_index, quantity, price: variant.sale_price });
    }

    await cart.save();
    const updatedCart = await populateCart(req.user._id);
    const totals = calculateTotals(updatedCart.items);
    return sendSuccess(res, 'Item added to cart', { items: updatedCart.items, ...totals });
  } catch (error) {
    next(error);
  }
};

// PUT /api/cart/update/:itemId
const updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity < 1) return sendError(res, 'Valid quantity is required', 400);
    if (quantity > 10) return sendError(res, 'Maximum quantity is 10', 400);

    const cart = await Cart.findOne({ user_id: req.user._id });
    if (!cart) return sendError(res, 'Cart not found', 404);

    const item = cart.items.id(req.params.itemId);
    if (!item) return sendError(res, 'Cart item not found', 404);

    const product = await Product.findById(item.product_id);
    const variant = product?.variants[item.variant_index];
    if (variant && variant.stock < quantity) return sendError(res, 'Insufficient stock', 409);

    item.quantity = quantity;
    await cart.save();
    const updatedCart = await populateCart(req.user._id);
    const totals = calculateTotals(updatedCart.items);
    return sendSuccess(res, 'Cart updated', { items: updatedCart.items, ...totals });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/cart/remove/:itemId
const removeCartItem = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user_id: req.user._id });
    if (!cart) return sendError(res, 'Cart not found', 404);

    cart.items = cart.items.filter((item) => item._id.toString() !== req.params.itemId);
    await cart.save();
    const updatedCart = await populateCart(req.user._id);
    const totals = updatedCart?.items.length ? calculateTotals(updatedCart.items) : { subtotal: 0, delivery_charge: 0, tax: 0, total: 0 };
    return sendSuccess(res, 'Item removed', { items: updatedCart?.items || [], ...totals });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/cart/clear
const clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user_id: req.user._id }, { items: [] });
    return sendSuccess(res, 'Cart cleared', { items: [], subtotal: 0, delivery_charge: 0, tax: 0, total: 0 });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart };
