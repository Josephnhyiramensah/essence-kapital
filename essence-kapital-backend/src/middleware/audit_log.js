/**
 * Audit Log Middleware
 * Wrap any route with this to automatically record
 * who did what and when.
 *
 * Usage in routes:
 * router.delete('/:id', protect, logAction('order', 'delete'), deleteOrder)
 */
function logAction(resource, action) {
  return async function (req, res, next) {
    // Store original json method
    const originalJson = res.json.bind(res);

    // Override res.json to intercept the response
    res.json = async function (data) {
      // Only log if action succeeded (2xx status)
      if (res.statusCode >= 200 && res.statusCode < 300) {
        try {
          const AuditLog = require('../modules/audit_log/audit_log.model');
          await AuditLog.create({
            user: req.user ? req.user._id : null,
            user_name: req.user ? req.user.name : 'System',
            user_role: req.user ? req.user.role : 'system',
            resource,
            action,
            resource_id: req.params.id || null,
            ip_address: req.ip,
            details: action === 'delete' ? `Deleted ${resource} ${req.params.id}` : null,
          });
        } catch (err) {
          // Never let audit log failure break the actual response
          console.error('Audit log error:', err.message);
        }
      }
      return originalJson(data);
    };

    next();
  };
}

module.exports = { logAction };