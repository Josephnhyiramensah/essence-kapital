const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    user_name: {
      type: String,
      default: 'System',
    },
    user_role: {
      type: String,
      default: 'system',
    },
    resource: {
      type: String,
      required: true,
      // e.g. 'order', 'product', 'user', 'settings', 'promo'
    },
    action: {
      type: String,
      required: true,
      // e.g. 'create', 'update', 'delete', 'login', 'generate_invoice'
    },
    resource_id: {
      type: String,
      default: null, // the ID of the record that was affected
    },
    ip_address: {
      type: String,
    },
    details: {
      type: String, // optional extra description
    },
  },
  {
    timestamps: true,
  }
);

// Auto-delete logs older than 90 days to keep DB clean
auditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

module.exports = mongoose.model('AuditLog', auditLogSchema);