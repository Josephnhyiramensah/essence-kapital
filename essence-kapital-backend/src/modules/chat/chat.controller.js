const { ChatConversation, ChatMessage } = require('./chat.model')

// ── VISITOR sends a message (or starts conversation) ─────────────────
exports.visitorSendMessage = async function (req, res, next) {
  try {
    const { visitor_id, visitor_name, visitor_phone, visitor_email, content } = req.body

    if (!visitor_id || !content || !visitor_name || !visitor_phone) {
      return res.status(400).json({ success: false, message: 'Missing required fields' })
    }

    // Find or create conversation
    let conv = await ChatConversation.findOne({ visitor_id })
    if (!conv) {
      conv = await ChatConversation.create({
        visitor_id,
        visitor_name,
        visitor_phone,
        visitor_email: visitor_email || '',
      })
    }

    // Create message
    const message = await ChatMessage.create({
      conversation: conv._id,
      sender_type: 'visitor',
      sender_name: visitor_name,
      content,
    })

    // Update conversation
    conv.last_message_at = new Date()
    conv.last_message_preview = content.slice(0, 80)
    conv.unread_by_admin += 1
    conv.status = 'active'
    await conv.save()

    res.status(201).json({
      success: true,
      data: { message, conversation_id: conv._id },
    })
  } catch (err) {
    next(err)
  }
}

// ── VISITOR fetches their own conversation messages ──────────────────
exports.visitorGetMessages = async function (req, res, next) {
  try {
    const { visitor_id } = req.params
    const conv = await ChatConversation.findOne({ visitor_id })
    if (!conv) return res.json({ success: true, data: { messages: [], conversation: null } })

    const messages = await ChatMessage.find({ conversation: conv._id }).sort({ createdAt: 1 })

    // Mark admin messages as read by visitor
    await ChatMessage.updateMany(
      { conversation: conv._id, sender_type: 'admin', read: false },
      { read: true }
    )
    conv.unread_by_visitor = 0
    await conv.save()

    res.json({ success: true, data: { messages, conversation: conv } })
  } catch (err) {
    next(err)
  }
}

// ── ADMIN: list all conversations ────────────────────────────────────
exports.adminGetConversations = async function (req, res, next) {
  try {
    const conversations = await ChatConversation.find({})
      .sort({ last_message_at: -1 })
      .limit(100)

    res.json({ success: true, data: conversations })
  } catch (err) {
    next(err)
  }
}

// ── ADMIN: get messages of a specific conversation ───────────────────
exports.adminGetMessages = async function (req, res, next) {
  try {
    const { id } = req.params
    const conv = await ChatConversation.findById(id)
    if (!conv) return res.status(404).json({ success: false, message: 'Conversation not found' })

    const messages = await ChatMessage.find({ conversation: id }).sort({ createdAt: 1 })

    // Mark visitor messages as read by admin
    await ChatMessage.updateMany(
      { conversation: id, sender_type: 'visitor', read: false },
      { read: true }
    )
    conv.unread_by_admin = 0
    await conv.save()

    res.json({ success: true, data: { messages, conversation: conv } })
  } catch (err) {
    next(err)
  }
}

// ── ADMIN sends reply ────────────────────────────────────────────────
exports.adminSendReply = async function (req, res, next) {
  try {
    const { id } = req.params
    const { content } = req.body

    if (!content) return res.status(400).json({ success: false, message: 'Message content required' })

    const conv = await ChatConversation.findById(id)
    if (!conv) return res.status(404).json({ success: false, message: 'Conversation not found' })

    const message = await ChatMessage.create({
      conversation: id,
      sender_type: 'admin',
      sender_name: req.user?.name || 'Support',
      content,
    })

    conv.last_message_at = new Date()
    conv.last_message_preview = content.slice(0, 80)
    conv.unread_by_visitor += 1
    await conv.save()

    res.status(201).json({ success: true, data: message })
  } catch (err) {
    next(err)
  }
}

// ── ADMIN: resolve conversation ──────────────────────────────────────
exports.adminResolve = async function (req, res, next) {
  try {
    const { id } = req.params
    const conv = await ChatConversation.findByIdAndUpdate(
      id,
      { status: 'resolved' },
      { new: true }
    )
    res.json({ success: true, data: conv })
  } catch (err) {
    next(err)
  }
}

// ── ADMIN: delete conversation ───────────────────────────────────────
exports.adminDelete = async function (req, res, next) {
  try {
    const { id } = req.params
    await ChatMessage.deleteMany({ conversation: id })
    await ChatConversation.findByIdAndDelete(id)
    res.json({ success: true, message: 'Conversation deleted' })
  } catch (err) {
    next(err)
  }
}

// ── ADMIN: get unread count for badge ────────────────────────────────
exports.adminGetUnreadCount = async function (req, res, next) {
  try {
    const total = await ChatConversation.aggregate([
      { $group: { _id: null, total: { $sum: '$unread_by_admin' } } },
    ])
    res.json({ success: true, data: { count: total[0]?.total || 0 } })
  } catch (err) {
    next(err)
  }
}