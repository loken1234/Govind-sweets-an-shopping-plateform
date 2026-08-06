const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  sku: { type: String, required: true },
  size_label: { type: String, required: true }, // e.g. "250g", "500g", "1kg"
  price: { type: Number, required: true },
  sale_price: { type: Number, required: true },
  stock: { type: Number, default: 0 },
  images: [{ type: String }],
  status: { type: Number, enum: [0, 1], default: 1 },
});

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, default: '' },
    category_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    brand_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', required: true },
    main_image: { type: String, default: '' },
    is_featured: { type: Boolean, default: false },
    is_trending: { type: Boolean, default: false },
    is_new_arrival: { type: Boolean, default: false },
    status: { type: Number, enum: [0, 1], default: 1 },
    meta_title: { type: String, default: '' },
    meta_description: { type: String, default: '' },
    meta_keywords: { type: String, default: '' },
    variants: [variantSchema],
  },
  { timestamps: true }
);

// Create text index for search
productSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Product', productSchema);
