const express = require('express');
const router = express.Router();
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct } = require('../controllers/product.controller');

router.get('/', authenticate, getAllProducts);
router.get('/:id', authenticate, getProductById);
router.post('/', authenticate, authorize(1, 2), createProduct);
router.put('/:id', authenticate, authorize(1, 2), updateProduct);
router.delete('/:id', authenticate, authorize(1), deleteProduct);

module.exports = router;