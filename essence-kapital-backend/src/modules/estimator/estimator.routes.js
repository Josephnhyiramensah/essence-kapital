const express = require('express');
const router = express.Router();

const { protect } = require('../../middleware/auth');
const { checkPermission } = require('../../middleware/acl');
const { uploadImage } = require('../../middleware/upload');
const { logAction } = require('../../middleware/audit_log');
const { EstimatorTemplate, EstimateResult } = require('./estimator.model');

// GET /api/v1/estimator/templates  —  public
router.get('/templates', async function (req, res, next) {
  try {
    const templates = await EstimatorTemplate.find({ is_active: true })
      .sort('sort_order');
    res.json({ success: true, data: templates });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/estimator/calculate  —  public — runs the estimate
router.post('/calculate', async function (req, res, next) {
  try {
    const { template_id, width, height, length, quantity = 1,
            customer_name, customer_phone, customer_email } = req.body;

    const template = await EstimatorTemplate.findById(template_id);
    if (!template) {
      return res.status(404).json({ success: false, message: 'Estimator template not found' });
    }

    // Calculate based on template pricing formula
    let area = 0;
    let estimated_price = template.base_price;

    if (template.price_per_sqm && width && height) {
      area = (Number(width) * Number(height)) / 10000; // cm² to m²
      estimated_price += template.price_per_sqm * area * Number(quantity);
    }

    if (template.price_per_length && length) {
      estimated_price += template.price_per_length * Number(length) * Number(quantity);
    }

    estimated_price += template.installation_fee * Number(quantity);

    // Round to 2 decimal places
    estimated_price = Math.round(estimated_price * 100) / 100;

    // Save the estimate as a lead
    const result = await EstimateResult.create({
      template: template._id,
      template_name: template.name,
      customer_name,
      customer_phone,
      customer_email,
      inputs: { width, height, length, quantity },
      estimated_price,
    });

    res.json({
      success: true,
      data: {
        template_name: template.name,
        estimated_price,
        currency: 'GHS',
        disclaimer: template.disclaimer || 'Final price confirmed after site visit.',
        result_id: result._id,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/estimator/results  —  admin views all estimate leads
router.get(
  '/results',
  protect,
  checkPermission('estimator', 'read'),
  async function (req, res, next) {
    try {
      const results = await EstimateResult.find()
        .populate('template', 'name category')
        .sort({ createdAt: -1 });
      res.json({ success: true, data: results });
    } catch (err) {
      next(err);
    }
  }
);

// Admin CRUD for templates
router.post(
  '/templates',
  protect,
  checkPermission('estimator', 'create'),
  uploadImage.single('image'),
  logAction('estimator', 'create'),
  async function (req, res, next) {
    try {
      const data = { ...req.body };
      if (req.file) data.image = req.file.path;
      const template = await EstimatorTemplate.create(data);
      res.status(201).json({ success: true, data: template });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/templates/:id',
  protect,
  checkPermission('estimator', 'update'),
  uploadImage.single('image'),
  async function (req, res, next) {
    try {
      const data = { ...req.body };
      if (req.file) data.image = req.file.path;
      const template = await EstimatorTemplate.findByIdAndUpdate(
        req.params.id, data, { new: true }
      );
      res.json({ success: true, data: template });
    } catch (err) {
      next(err);
    }
  }
);

router.delete(
  '/templates/:id',
  protect,
  checkPermission('estimator', 'delete'),
  logAction('estimator', 'delete'),
  async function (req, res, next) {
    try {
      await EstimatorTemplate.findByIdAndDelete(req.params.id);
      res.json({ success: true, message: 'Template deleted' });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;