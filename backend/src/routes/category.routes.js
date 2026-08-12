const express = require('express');
const router = express.Router();
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const { getAllCategories, createCategory, updateCategory, deleteCategory } = require('../controllers/category.controller');

router.get('/', authenticate, getAllCategories);
router.post('/', authenticate, authorize(1), createCategory);
router.put('/:id', authenticate, authorize(1), updateCategory);
router.delete('/:id', authenticate, authorize(1), deleteCategory);

module.exports = router;
