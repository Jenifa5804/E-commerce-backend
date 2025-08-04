const express = require('express');
const router = express.Router();
const {
  addProduct,
  getAllProducts,
  getProductById,
  updateProductById,
  deleteProductById
} = require('../controllers/productController');

const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRole = require('../middlewares/roleMiddleware');

// Admin only: Add new product
router.post('/', authMiddleware, authorizeRole('admin'), addProduct);

// Public: Get all products
router.get('/', getAllProducts);

// Public: Get one product by ID
router.get('/:id', getProductById);

// Admin only: Update product
router.put('/:id', authMiddleware, authorizeRole('admin'), updateProductById);

// Admin only: Delete product
router.delete('/:id', authMiddleware, authorizeRole('admin'), deleteProductById);

module.exports = router;
