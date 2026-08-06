const Product = require('../models/Product');
const Category = require('../models/Category');
const Brand = require('../models/Brand');
const Slider = require('../models/Slider');
const { sendSuccess, sendError } = require('../utils/response');

// GET /api/products
const getProducts = async (req, res) => {
  try {
    const {
      page = 1, limit = 12, search = '', category_id = '',
      brand_id = '', is_featured, is_trending, is_new_arrival, sort = 'newest'
    } = req.query;

    const query = { status: 1 };

    // Case-insensitive regex search across name and description
    if (search && search.trim() !== '') {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { description: regex }];
    }

    if (category_id) query.category_id = category_id;
    if (brand_id) query.brand_id = brand_id;
    if (is_featured === 'true') query.is_featured = true;
    if (is_trending === 'true') query.is_trending = true;
    if (is_new_arrival === 'true') query.is_new_arrival = true;

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { 'variants.0.sale_price': 1 };
    if (sort === 'price_desc') sortOption = { 'variants.0.sale_price': -1 };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category_id', 'name slug')
      .populate('brand_id', 'name slug')
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit));

    return sendSuccess(res, 'Products fetched', {
      products,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    console.error('getProducts error:', error);
    return sendError(res, error.message || 'Failed to fetch products', 400);
  }
};

// GET /api/products/:id
const getProductById = async (req, res) => {
  try {
    const product = await Product.findOne({
      $or: [{ _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }, { slug: req.params.id }],
      status: 1,
    })
      .populate('category_id', 'name slug')
      .populate('brand_id', 'name slug');

    if (!product) return sendError(res, 'Product not found', 404);
    return sendSuccess(res, 'Product fetched', product);
  } catch (error) {
    return sendError(res, error.message || 'Failed to fetch product', 400);
  }
};

// GET /api/categories
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ status: 1 }).sort({ name: 1 });
    return sendSuccess(res, 'Categories fetched', categories);
  } catch (error) {
    return sendError(res, error.message || 'Failed to fetch categories', 400);
  }
};

// GET /api/brands
const getBrands = async (req, res) => {
  try {
    const brands = await Brand.find({ status: 1 }).sort({ name: 1 });
    return sendSuccess(res, 'Brands fetched', brands);
  } catch (error) {
    return sendError(res, error.message || 'Failed to fetch brands', 400);
  }
};

// GET /api/sliders
const getSliders = async (req, res) => {
  try {
    const sliders = await Slider.find({ status: 1 });
    return sendSuccess(res, 'Sliders fetched', sliders);
  } catch (error) {
    return sendError(res, error.message || 'Failed to fetch sliders', 400);
  }
};

module.exports = { getProducts, getProductById, getCategories, getBrands, getSliders };
