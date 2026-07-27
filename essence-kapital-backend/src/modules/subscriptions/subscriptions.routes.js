const express = require('express');
const router = express.Router();

const { protect } = require('../../middleware/auth');
const { checkPermission } = require('../../middleware/acl');
const { logAction } = require('../../middleware/audit_log');
const { SubscriptionPlan, Subscription } = require('./subscriptions.model');

// GET /api/v1/subscriptions/plans  —  public
router.get('/plans', async function (req, res, next) {
  try {
    const plans = await SubscriptionPlan.find({ is_active: true }).sort('sort_order');
    res.json({ success: true, data: plans });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/subscriptions  —  public — customer subscribes
router.post('/', async function (req, res, next) {
  try {
    const plan = await SubscriptionPlan.findById(req.body.plan);
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Plan not found' });
    }

    const subscription = await Subscription.create({
      ...req.body,
      plan_name: plan.name,
      plan_price: plan.price,
    });

    res.status(201).json({
      success: true,
      message: 'Subscription request received. We will contact you to confirm payment.',
      data: subscription,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/subscriptions  —  admin views all
router.get(
  '/',
  protect,
  checkPermission('subscriptions', 'read'),
  async function (req, res, next) {
    try {
      const { status } = req.query;
      const filter = {};
      if (status) filter.status = status;

      const subscriptions = await Subscription.find(filter)
        .populate('plan', 'name billing_cycle')
        .sort({ createdAt: -1 });

      res.json({ success: true, data: subscriptions });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/v1/subscriptions/:id/status  —  staff updates status
router.patch(
  '/:id/status',
  protect,
  checkPermission('subscriptions', 'update_status'),
  logAction('subscriptions', 'update_status'),
  async function (req, res, next) {
    try {
      const sub = await Subscription.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
      );
      if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found' });
      res.json({ success: true, data: sub });
    } catch (err) {
      next(err);
    }
  }
);

// Admin plan management
router.post(
  '/plans',
  protect,
  checkPermission('subscriptions', 'create'),
  logAction('subscriptions', 'create'),
  async function (req, res, next) {
    try {
      const plan = await SubscriptionPlan.create(req.body);
      res.status(201).json({ success: true, data: plan });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/plans/:id',
  protect,
  checkPermission('subscriptions', 'update'),
  async function (req, res, next) {
    try {
      const plan = await SubscriptionPlan.findByIdAndUpdate(
        req.params.id, req.body, { new: true }
      );
      res.json({ success: true, data: plan });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;