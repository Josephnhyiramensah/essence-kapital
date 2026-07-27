const permissions = {
  staff: {
    orders:            ['read', 'update_status'],
    quotes:            ['read', 'update_status'],
    contact_messages:  ['read', 'mark_read'],
    portfolio:         ['read'],
    shop:              ['read'],
    media:             ['upload', 'read'],
    crm:               ['read', 'reply'],
    settings:          [],
    users:             [],
    tracker:           ['read', 'update'],        // can update project stages
    estimator:         ['read'],                   // view only
    subscriptions:     ['read', 'update_status'], // can process renewals
    testimonials:      ['read'],
    invoices:          ['read', 'generate'],      // can generate invoices
    audit_log:         [],                         // no access
    promos:            ['read'],
  },

  admin: {
    orders:            ['read', 'create', 'update', 'update_status'],
    quotes:            ['read', 'create', 'update', 'update_status'],
    contact_messages:  ['read', 'mark_read', 'delete'],
    portfolio:         ['read', 'create', 'update', 'delete'],
    shop:              ['read', 'create', 'update', 'delete'],
    media:             ['upload', 'read', 'delete'],
    crm:               ['read', 'reply', 'close', 'delete'],
    content:           ['read', 'create', 'update', 'delete'],
    settings:          ['read', 'update'],
    users:             ['read'],
    tracker:           ['read', 'create', 'update', 'delete'],
    estimator:         ['read', 'create', 'update', 'delete'],
    subscriptions:     ['read', 'create', 'update', 'update_status'],
    testimonials:      ['read', 'approve', 'delete'],
    invoices:          ['read', 'generate', 'send'],
    audit_log:         ['read'],                   // can view but not delete logs
    promos:            ['read', 'create', 'update'],
  },

  superadmin: {
    orders:            ['read', 'create', 'update', 'update_status', 'delete'],
    quotes:            ['read', 'create', 'update', 'update_status', 'delete'],
    contact_messages:  ['read', 'mark_read', 'delete'],
    portfolio:         ['read', 'create', 'update', 'delete'],
    shop:              ['read', 'create', 'update', 'delete'],
    media:             ['upload', 'read', 'delete'],
    crm:               ['read', 'reply', 'close', 'delete'],
    content:           ['read', 'create', 'update', 'delete'],
    settings:          ['read', 'update', 'update_limits', 'toggle_maintenance'],
    users:             ['read', 'create', 'update', 'delete', 'deactivate'],
    tracker:           ['read', 'create', 'update', 'delete'],
    estimator:         ['read', 'create', 'update', 'delete'],
    subscriptions:     ['read', 'create', 'update', 'update_status', 'delete'],
    testimonials:      ['read', 'approve', 'delete'],
    invoices:          ['read', 'generate', 'send', 'delete'],
    audit_log:         ['read', 'delete'],
    promos:            ['read', 'create', 'update', 'delete'],
  },
};

function can(role, resource, action) {
  if (!permissions[role]) return false;
  if (!permissions[role][resource]) return false;
  return permissions[role][resource].includes(action);
}

module.exports = { permissions, can };