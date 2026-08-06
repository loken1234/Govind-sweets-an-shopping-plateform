const express = require('express');
const router = express.Router();
const { getProducts, getProductById, getCategories, getBrands, getSliders } = require('../controllers/product.controller');

router.get('/products', getProducts);
router.get('/products/:id', getProductById);
router.get('/categories', getCategories);
router.get('/brands', getBrands);
router.get('/sliders', getSliders);

module.exports = router;
