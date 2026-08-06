const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  product_name: { type: String, required: true },
  product_image: { type: String, default: '' },
  variant_sku: { type: String, required: true },
  variant_size: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  subtotal: { type: Number, required: true },
});

const orderSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    order_number: { type: String, unique: true },
    items: [orderItemSchema],
    address: {
      name: String,
      phone: String,
      address_line: String,
      city: String,
      state: String,
      pincode: String,
    },
    payment_method: { type: String, enum: ['COD', 'Razorpay'], default: 'COD' },
    payment_status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    razorpay_order_id: { type: String, default: '' },
    razorpay_payment_id: { type: String, default: '' },
    order_status: {
      type: String,
      enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    subtotal: { type: Number, required: true },
    delivery_charge: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    total: { type: Number, required: true },
  },
  { timestamps: true }
);

// Auto-generate order number before saving in Mongoose v8 async pre-save hook
orderSchema.pre('save', async function () {
  if (!this.order_number) {
    const count = await mongoose.model('Order').countDocuments();
    this.order_number = `GS-${String(count + 1).padStart(5, '0')}`;
  }
});

module.exports = mongoose.model('Order', orderSchema);
