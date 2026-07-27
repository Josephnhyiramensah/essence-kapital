const express = require('express')
const router = express.Router()

// ── Import all module routes ──────────────────────────────────────────────────
const authRoutes         = require('../modules/accounts/account.routes')
const settingsRoutes     = require('../modules/settings_site/settings.routes')
const shopRoutes         = require('../modules/shop/shop.routes')
const ordersRoutes       = require('../modules/orders/orders.routes')
const portfolioRoutes    = require('../modules/portfolio/portfolio.routes')
const crmRoutes          = require('../modules/crm/crm.routes')
const contentRoutes      = require('../modules/content/content.routes')
const mediaRoutes        = require('../modules/media_library/media.routes')
const trackerRoutes      = require('../modules/tracker/tracker.routes')
const estimatorRoutes    = require('../modules/estimator/estimator.routes')
const subscriptionRoutes = require('../modules/subscriptions/subscriptions.routes')
const testimonialRoutes  = require('../modules/testimonials/testimonials.routes')
const invoiceRoutes      = require('../modules/invoices/invoices.routes')
const auditRoutes        = require('../modules/audit_log/audit_log.routes')
const promoRoutes        = require('../modules/promos/promos.routes')
const chatRoutes         = require('../modules/chat/chat.routes')

// ── Mount all routes ──────────────────────────────────────────────────────────
router.use('/auth',          authRoutes)
router.use('/settings',      settingsRoutes)
router.use('/shop',          shopRoutes)
router.use('/orders',        ordersRoutes)
router.use('/portfolio',     portfolioRoutes)
router.use('/crm',           crmRoutes)
router.use('/content',       contentRoutes)
router.use('/media',         mediaRoutes)
router.use('/tracker',       trackerRoutes)
router.use('/estimator',     estimatorRoutes)
router.use('/subscriptions', subscriptionRoutes)
router.use('/testimonials',  testimonialRoutes)
router.use('/invoices',      invoiceRoutes)
router.use('/audit-log',     auditRoutes)
router.use('/promos',        promoRoutes)
router.use('/chat',          chatRoutes)

// ── 404 handler for unknown API routes ───────────────────────────────────────
router.use(function (req, res) {
  res.status(404).json({
    success: false,
    message: 'Route ' + req.originalUrl + ' not found',
  })
})

module.exports = router