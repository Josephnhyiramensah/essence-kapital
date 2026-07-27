const { can } = require('../config/permissions');

function checkPermission(resource, action) {
  return function (req, res, next) {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
    }

    if (!can(req.user.role, resource, action)) {
      return res.status(403).json({
        success: false,
        message: `Your role '${req.user.role}' does not have '${action}' permission on '${resource}'`,
      });
    }

    next();
  };
}

module.exports = { checkPermission };