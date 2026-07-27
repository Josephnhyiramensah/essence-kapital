const express = require('express');
const router = express.Router();

const { protect } = require('../../middleware/auth');
const { checkPermission } = require('../../middleware/acl');
const { logAction } = require('../../middleware/audit_log');
const { sendEmail, orderConfirmationTemplate } = require('../../config/email');
const Order = require('./orders.model');
const { Promo, PromoUsage } = require('../promos/promos.model');

// ════════════════════════════════════════════════════════════════
//  PUBLIC ROUTES
// ════════════════════════════════════════════════════════════════

// POST /api/v1/orders  — customer places order
router.post('/', async function (req, res, next) {
  try {
    const data = { ...req.body };

    // Validate and apply promo code if provided
    if (data.promo_code) {
      const promo = await Promo.findOne({
        code: data.promo_code.toUpperCase(),
        is_active: true,
      });

      if (promo) {
        let discount = 0;

        if (promo.type === 'PERCENTAGE') {
          discount = Math.round((data.subtotal * promo.value) / 100 * 100) / 100;
        } else if (promo.type === 'FIXED_AMOUNT') {
          discount = Math.min(promo.value, data.subtotal);
        } else if (promo.type === 'FREE_DELIVERY') {
          data.delivery_fee = 0;
        }

        data.promo_discount = discount;
        data.discount = (data.discount || 0) + discount;

        // Increment promo usage count
        await Promo.findByIdAndUpdate(promo._id, { $inc: { used_count: 1 } });
      }
    }

    // Recalculate total
    data.total = (data.subtotal || 0)
      + (data.delivery_fee || 0)
      + (data.tax_amount || 0)
      - (data.discount || 0);

    const order = await Order.create(data);

    // Record promo usage
    if (data.promo_code && order.promo_discount > 0) {
      await PromoUsage.create({
        promo: (await Promo.findOne({ code: data.promo_code.toUpperCase() }))?._id,
        order: order._id,
        customer_name: order.customer_name,
        customer_phone: order.phone,
        discount_applied: order.promo_discount,
      });
    }

    // Send confirmation email (non-blocking)
    if (order.email) {
      sendEmail({
        to: order.email,
        subject: `Order Confirmed — ${order.order_number} | Essence Kapital`,
        html: orderConfirmationTemplate(order),
      }).catch(function (e) { console.error('Email error:', e.message); });
    }

    res.status(201).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
});

// ════════════════════════════════════════════════════════════════
//  ADMIN ROUTES
// ════════════════════════════════════════════════════════════════

// GET /api/v1/orders  — admin views all orders with filters
router.get(
  '/',
  protect,
  checkPermission('orders', 'read'),
  async function (req, res, next) {
    try {
      const {
        status, payment_method, payment_confirmed,
        from, to,
        page = 1, limit = 30,
      } = req.query;

      const filter = {};
      if (status) filter.status = status;
      if (payment_method) filter.payment_method = payment_method;
      if (payment_confirmed !== undefined) {
        filter.payment_confirmed = payment_confirmed === 'true';
      }
      if (from || to) {
        filter.createdAt = {};
        if (from) filter.createdAt.$gte = new Date(from);
        if (to) filter.createdAt.$lte = new Date(to);
      }

      const orders = await Order.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit));

      const total = await Order.countDocuments(filter);

      // Summary stats for dashboard
      const stats = await Order.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            revenue: { $sum: '$total' },
          },
        },
      ]);

      res.json({ success: true, data: orders, total, page: Number(page), stats });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/orders/analytics  — daily/monthly/weekly grouping
router.get(
  '/analytics',
  protect,
  checkPermission('orders', 'read'),
  async function (req, res, next) {
    try {
      const daily = await Order.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
            revenue: { $sum: '$total' },
          },
        },
        { $sort: { _id: -1 } },
        { $limit: 30 },
      ]);

      const weekly = await Order.aggregate([
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              week: { $week: '$createdAt' },
            },
            count: { $sum: 1 },
            revenue: { $sum: '$total' },
          },
        },
        { $sort: { '_id.year': -1, '_id.week': -1 } },
        { $limit: 12 },
      ]);

      const monthly = await Order.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            count: { $sum: 1 },
            revenue: { $sum: '$total' },
          },
        },
        { $sort: { _id: -1 } },
        { $limit: 12 },
      ]);

      res.json({ success: true, data: { daily, weekly, monthly } });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/orders/:id
router.get(
  '/:id',
  protect,
  checkPermission('orders', 'read'),
  async function (req, res, next) {
    try {
      const order = await Order.findById(req.params.id);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }
      res.json({ success: true, data: order });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/v1/orders/:id/status  — staff updates order status
router.patch(
  '/:id/status',
  protect,
  checkPermission('orders', 'update_status'),
  logAction('orders', 'update_status'),
  async function (req, res, next) {
    try {
      const { status, payment_confirmed, payment_reference, note } = req.body;

      const order = await Order.findById(req.params.id);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }

      if (status) order.status = status;
      if (payment_confirmed !== undefined) order.payment_confirmed = payment_confirmed;
      if (payment_reference) order.payment_reference = payment_reference;

      // Append to history
      order.status_history.push({
        status: status || order.status,
        changed_by: req.user._id,
        changed_at: new Date(),
        note: note || '',
      });

      await order.save();
      res.json({ success: true, data: order });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/v1/orders/:id  — superadmin only
router.delete(
  '/:id',
  protect,
  checkPermission('orders', 'delete'),
  logAction('orders', 'delete'),
  async function (req, res, next) {
    try {
      await Order.findByIdAndDelete(req.params.id);
      res.json({ success: true, message: 'Order deleted' });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;