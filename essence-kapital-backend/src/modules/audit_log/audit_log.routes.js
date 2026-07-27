const express = require('express');
const router = express.Router();

const { protect } = require('../../middleware/auth');
const { checkPermission } = require('../../middleware/acl');
const AuditLog = require('./audit_log.model');

// GET /api/v1/audit-log  —  admin and superadmin
router.get(
  '/',
  protect,
  checkPermission('audit_log', 'read'),
  async function (req, res, next) {
    try {
      const {
        user_role,
        resource,
        action,
        from,
        to,
        page = 1,
        limit = 50,
      } = req.query;

      const filter = {};
      if (user_role) filter.user_role = user_role;
      if (resource) filter.resource = resource;
      if (action) filter.action = action;
      if (from || to) {
        filter.createdAt = {};
        if (from) filter.createdAt.$gte = new Date(from);
        if (to) filter.createdAt.$lte = new Date(to);
      }

      const logs = await AuditLog.find(filter)
        .populate('user', 'name email role')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit));

      const total = await AuditLog.countDocuments(filter);

      res.json({ success: true, data: logs, total, page: Number(page) });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/v1/audit-log  —  superadmin clears logs
router.delete(
  '/',
  protect,
  checkPermission('audit_log', 'delete'),
  async function (req, res, next) {
    try {
      await AuditLog.deleteMany({});
      res.json({ success: true, message: 'All audit logs cleared' });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;