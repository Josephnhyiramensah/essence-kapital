const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../../middleware/auth')
const controller = require('./chat.controller')

// PUBLIC visitor routes — no auth needed (visitor identifies via visitor_id)
router.post('/visitor/message', controller.visitorSendMessage)
router.get('/visitor/:visitor_id', controller.visitorGetMessages)

// ADMIN routes
router.get('/conversations', protect, authorize('staff', 'admin', 'superadmin'), controller.adminGetConversations)
router.get('/unread-count', protect, authorize('staff', 'admin', 'superadmin'), controller.adminGetUnreadCount)
router.get('/conversations/:id', protect, authorize('staff', 'admin', 'superadmin'), controller.adminGetMessages)
router.post('/conversations/:id/reply', protect, authorize('staff', 'admin', 'superadmin'), controller.adminSendReply)
router.patch('/conversations/:id/resolve', protect, authorize('admin', 'superadmin'), controller.adminResolve)
router.delete('/conversations/:id', protect, authorize('admin', 'superadmin'), controller.adminDelete)

module.exports = router