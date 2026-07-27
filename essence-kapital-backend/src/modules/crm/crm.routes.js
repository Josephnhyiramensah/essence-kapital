const express = require('express');
const router = express.Router();

const { protect } = require('../../middleware/auth');
const { checkPermission } = require('../../middleware/acl');
const { logAction } = require('../../middleware/audit_log');
const { sendEmail, quoteRequestTemplate } = require('../../config/email');
const { QuoteRequest, ContactMessage, Conversation, Message } = require('./crm.model');

// ════════════════════════════════════════════════════════════════
//  QUOTE REQUESTS
// ════════════════════════════════════════════════════════════════

// POST /api/v1/crm/quotes  — public
router.post('/quotes', async function (req, res, next) {
  try {
    const quote = await QuoteRequest.create(req.body);

    // Notify admin
    const notifyEmail = process.env.EMAIL_USER;
    sendEmail({
      to: notifyEmail,
      subject: `New Quote Request from ${quote.full_name} | Essence Kapital`,
      html: quoteRequestTemplate(quote),
    }).catch(function (e) { console.error('Email error:', e.message); });

    res.status(201).json({
      success: true,
      message: 'Quote request submitted. We will contact you shortly.',
      data: quote,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/crm/quotes  — admin
router.get(
  '/quotes',
  protect,
  checkPermission('quotes', 'read'),
  async function (req, res, next) {
    try {
      const { status, page = 1, limit = 20 } = req.query;
      const filter = {};
      if (status) filter.status = status;

      const quotes = await QuoteRequest.find(filter)
        .populate('assigned_to', 'name')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit));

      const total = await QuoteRequest.countDocuments(filter);
      res.json({ success: true, data: quotes, total });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/v1/crm/quotes/:id  — staff updates quote status/notes
router.patch(
  '/quotes/:id',
  protect,
  checkPermission('quotes', 'update_status'),
  logAction('crm', 'update_quote'),
  async function (req, res, next) {
    try {
      const quote = await QuoteRequest.findByIdAndUpdate(
        req.params.id,
        { ...req.body, is_read: true },
        { new: true }
      );
      if (!quote) {
        return res.status(404).json({ success: false, message: 'Quote not found' });
      }
      res.json({ success: true, data: quote });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/v1/crm/quotes/:id
router.delete(
  '/quotes/:id',
  protect,
  checkPermission('quotes', 'delete'),
  logAction('crm', 'delete_quote'),
  async function (req, res, next) {
    try {
      await QuoteRequest.findByIdAndDelete(req.params.id);
      res.json({ success: true, message: 'Quote deleted' });
    } catch (err) {
      next(err);
    }
  }
);

// ════════════════════════════════════════════════════════════════
//  CONTACT MESSAGES
// ════════════════════════════════════════════════════════════════

// POST /api/v1/crm/contact  — public
router.post('/contact', async function (req, res, next) {
  try {
    const msg = await ContactMessage.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Message sent. We will get back to you soon.',
      data: msg,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/crm/contact  — admin
router.get(
  '/contact',
  protect,
  checkPermission('contact_messages', 'read'),
  async function (req, res, next) {
    try {
      const messages = await ContactMessage.find().sort({ createdAt: -1 });
      res.json({ success: true, data: messages });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/v1/crm/contact/:id/read
router.patch(
  '/contact/:id/read',
  protect,
  checkPermission('contact_messages', 'mark_read'),
  async function (req, res, next) {
    try {
      const msg = await ContactMessage.findByIdAndUpdate(
        req.params.id,
        { is_read: true },
        { new: true }
      );
      res.json({ success: true, data: msg });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/v1/crm/contact/:id
router.delete(
  '/contact/:id',
  protect,
  checkPermission('contact_messages', 'delete'),
  logAction('crm', 'delete_message'),
  async function (req, res, next) {
    try {
      await ContactMessage.findByIdAndDelete(req.params.id);
      res.json({ success: true, message: 'Message deleted' });
    } catch (err) {
      next(err);
    }
  }
);

// ════════════════════════════════════════════════════════════════
//  CHAT CONVERSATIONS
// ════════════════════════════════════════════════════════════════

// POST /api/v1/crm/conversations  — public (customer starts a chat)
router.post('/conversations', async function (req, res, next) {
  try {
    const conversation = await Conversation.create(req.body);
    res.status(201).json({ success: true, data: conversation });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/crm/conversations  — admin
router.get(
  '/conversations',
  protect,
  checkPermission('crm', 'read'),
  async function (req, res, next) {
    try {
      const { status } = req.query;
      const filter = {};
      if (status) filter.status = status;

      const conversations = await Conversation.find(filter)
        .populate('assigned_to', 'name')
        .sort({ last_message_at: -1 });

      res.json({ success: true, data: conversations });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/v1/crm/conversations/:id  — close or assign
router.patch(
  '/conversations/:id',
  protect,
  checkPermission('crm', 'close'),
  async function (req, res, next) {
    try {
      const conversation = await Conversation.findByIdAndUpdate(
        req.params.id, req.body, { new: true }
      );
      res.json({ success: true, data: conversation });
    } catch (err) {
      next(err);
    }
  }
);

// ── Messages inside a conversation ───────────────────────────────────────────

// GET /api/v1/crm/conversations/:id/messages  — public & admin
router.get('/conversations/:id/messages', async function (req, res, next) {
  try {
    const messages = await Message.find({
      conversation: req.params.id,
    }).sort('createdAt');

    // Mark all customer messages as read
    await Message.updateMany(
      { conversation: req.params.id, sender: 'CUSTOMER', is_read: false },
      { is_read: true }
    );

    res.json({ success: true, data: messages });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/crm/conversations/:id/messages  — public & admin
router.post('/conversations/:id/messages', async function (req, res, next) {
  try {
    const msg = await Message.create({
      ...req.body,
      conversation: req.params.id,
    });

    // Update conversation timestamp
    await Conversation.findByIdAndUpdate(req.params.id, {
      last_message_at: new Date(),
    });

    res.status(201).json({ success: true, data: msg });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/v1/crm/conversations/:id
router.delete(
  '/conversations/:id',
  protect,
  checkPermission('crm', 'delete'),
  logAction('crm', 'delete_conversation'),
  async function (req, res, next) {
    try {
      await Conversation.findByIdAndDelete(req.params.id);
      await Message.deleteMany({ conversation: req.params.id });
      res.json({ success: true, message: 'Conversation deleted' });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;