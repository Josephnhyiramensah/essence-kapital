const express = require('express');
const router = express.Router();

const { protect } = require('../../middleware/auth');
const { checkPermission } = require('../../middleware/acl');
const { logAction } = require('../../middleware/audit_log');
const { Promo, PromoUsage } = require('./promos.model');

// POST /api/v1/promos/validate  —  public — customer checks if code is valid
router.post('/validate', async function (req, res, next) {
  try {
    const { code, cart_total } = req.body;

    const promo = await Promo.findOne({
      code: code.toUpperCase(),
      is_active: true,
    });

    if (!promo) {
      return res.status(404).json({ success: false, message: 'Invalid promo code' });
    }

    // Check expiry
    if (promo.expires_at && new Date() > promo.expires_at) {
      return res.status(400).json({ success: false, message: 'This promo code has expired' });
    }

    // Check usage limit
    if (promo.max_uses !== null && promo.used_count >= promo.max_uses) {
      return res.status(400).json({ success: false, message: 'This promo code has reached its usage limit' });
    }

    // Check minimum order
    if (cart_total < promo.minimum_order) {
      return res.status(400).json({
        success: false,
        message: `Minimum order of GHS ${promo.minimum_order} required for this code`,
      });
    }

    // Calculate discount
    let discount = 0;
    if (promo.type === 'PERCENTAGE') {
      discount = Math.round((cart_total * promo.value) / 100 * 100) / 100;
    } else if (promo.type === 'FIXED_AMOUNT') {
      discount = Math.min(promo.value, cart_total);
    } else if (promo.type === 'FREE_DELIVERY') {
      discount = 0; // handled on frontend — delivery fee set to 0
    }

    res.json({
      success: true,
      data: {
        code: promo.code,
        type: promo.type,
        value: promo.value,
        discount_amount: discount,
        free_delivery: promo.type === 'FREE_DELIVERY',
        description: promo.description,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/promos  —  admin views all promos
router.get(
  '/',
  protect,
  checkPermission('promos', 'read'),
  async function (req, res, next) {
    try {
      const promos = await Promo.find()
        .populate('created_by', 'name')
        .sort({ createdAt: -1 });
      res.json({ success: true, data: promos });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/promos/:id/usage  —  admin sees usage history of a promo
router.get(
  '/:id/usage',
  protect,
  checkPermission('promos', 'read'),
  async function (req, res, next) {
    try {
      const usage = await PromoUsage.find({ promo: req.params.id })
        .populate('order', 'order_number customer_name total')
        .sort({ createdAt: -1 });
      res.json({ success: true, data: usage });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/v1/promos  —  admin creates promo
router.post(
  '/',
  protect,
  checkPermission('promos', 'create'),
  logAction('promos', 'create'),
  async function (req, res, next) {
    try {
      const promo = await Promo.create({
        ...req.body,
        created_by: req.user._id,
      });
      res.status(201).json({ success: true, data: promo });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/v1/promos/:id
router.patch(
  '/:id',
  protect,
  checkPermission('promos', 'update'),
  logAction('promos', 'update'),
  async function (req, res, next) {
    try {
      const promo = await Promo.findByIdAndUpdate(
        req.params.id, req.body, { new: true }
      );
      res.json({ success: true, data: promo });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/v1/promos/:id  —  superadmin only
router.delete(
  '/:id',
  protect,
  checkPermission('promos', 'delete'),
  logAction('promos', 'delete'),
  async function (req, res, next) {
    try {
      await Promo.findByIdAndDelete(req.params.id);
      res.json({ success: true, message: 'Promo code deleted' });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;