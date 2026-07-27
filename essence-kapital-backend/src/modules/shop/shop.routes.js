const express = require('express');
const router = express.Router();

const { protect } = require('../../middleware/auth');
const { checkPermission } = require('../../middleware/acl');
const { logAction } = require('../../middleware/audit_log');
const { uploadProductImage } = require('../../middleware/upload');
const {
  getCategories, createCategory, updateCategory, deleteCategory,
  getProducts, getProduct, createProduct, updateProduct, deleteProduct,
  getReviews, createReview, approveReview, deleteReview,
} = require('./shop.controller');

// ── Categories ────────────────────────────────────────────────────────────────
router.get('/categories', getCategories);

router.post('/categories',
  protect, checkPermission('shop', 'create'),
  uploadProductImage.single('cover_image'),
  logAction('shop', 'create_category'),
  createCategory
);

router.patch('/categories/:id',
  protect, checkPermission('shop', 'update'),
  uploadProductImage.single('cover_image'),
  updateCategory
);

router.delete('/categories/:id',
  protect, checkPermission('shop', 'delete'),
  logAction('shop', 'delete_category'),
  deleteCategory
);

// ── Products ──────────────────────────────────────────────────────────────────
router.get('/products', getProducts);
router.get('/products/:slug', getProduct);

router.post('/products',
  protect, checkPermission('shop', 'create'),
  uploadProductImage.array('images', 10),
  logAction('shop', 'create_product'),
  createProduct
);

router.patch('/products/:id',
  protect, checkPermission('shop', 'update'),
  uploadProductImage.array('images', 10),
  logAction('shop', 'update_product'),
  updateProduct
);

router.delete('/products/:id',
  protect, checkPermission('shop', 'delete'),
  logAction('shop', 'delete_product'),
  deleteProduct
);

// ── Reviews ───────────────────────────────────────────────────────────────────
router.get('/products/:id/reviews', getReviews);
router.post('/products/:id/reviews', createReview);  // public

router.patch('/reviews/:id/approve',
  protect, checkPermission('shop', 'update'),
  logAction('shop', 'approve_review'),
  approveReview
);

router.delete('/reviews/:id',
  protect, checkPermission('shop', 'delete'),
  deleteReview
);

module.exports = router;