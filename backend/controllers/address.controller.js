const Address = require('../models/Address');
const { sendSuccess, sendError } = require('../utils/response');

// GET /api/addresses
const getAddresses = async (req, res, next) => {
  try {
    const addresses = await Address.find({ user_id: req.user._id }).sort({ is_default: -1, createdAt: -1 });
    return sendSuccess(res, 'Addresses fetched', addresses);
  } catch (error) {
    next(error);
  }
};

// POST /api/addresses
const addAddress = async (req, res, next) => {
  try {
    const { name, phone, address_line, city, state, pincode, is_default } = req.body;
    if (!name || !phone || !address_line || !city || !state || !pincode)
      return sendError(res, 'All address fields are required', 400);

    if (is_default) {
      await Address.updateMany({ user_id: req.user._id }, { is_default: false });
    }

    // If no address exists yet, make this default
    const count = await Address.countDocuments({ user_id: req.user._id });
    const address = await Address.create({
      user_id: req.user._id, name, phone, address_line, city, state, pincode,
      is_default: is_default || count === 0,
    });
    return sendSuccess(res, 'Address added', address, 201);
  } catch (error) {
    next(error);
  }
};

// PUT /api/addresses/:id
const updateAddress = async (req, res, next) => {
  try {
    const address = await Address.findOne({ _id: req.params.id, user_id: req.user._id });
    if (!address) return sendError(res, 'Address not found', 404);

    const { name, phone, address_line, city, state, pincode, is_default } = req.body;
    if (is_default) {
      await Address.updateMany({ user_id: req.user._id }, { is_default: false });
    }

    const updated = await Address.findByIdAndUpdate(
      req.params.id,
      { name, phone, address_line, city, state, pincode, is_default },
      { new: true }
    );
    return sendSuccess(res, 'Address updated', updated);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/addresses/:id
const deleteAddress = async (req, res, next) => {
  try {
    const address = await Address.findOne({ _id: req.params.id, user_id: req.user._id });
    if (!address) return sendError(res, 'Address not found', 404);
    await address.deleteOne();
    return sendSuccess(res, 'Address deleted');
  } catch (error) {
    next(error);
  }
};

// PATCH /api/addresses/:id/default
const setDefaultAddress = async (req, res, next) => {
  try {
    const address = await Address.findOne({ _id: req.params.id, user_id: req.user._id });
    if (!address) return sendError(res, 'Address not found', 404);
    await Address.updateMany({ user_id: req.user._id }, { is_default: false });
    address.is_default = true;
    await address.save();
    return sendSuccess(res, 'Default address updated', address);
  } catch (error) {
    next(error);
  }
};

module.exports = { getAddresses, addAddress, updateAddress, deleteAddress, setDefaultAddress };
