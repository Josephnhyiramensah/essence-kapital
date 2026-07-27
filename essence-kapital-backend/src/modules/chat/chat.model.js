const mongoose = require('mongoose')

// One conversation per visitor (identified by visitor_id stored client-side)
const chatConversationSchema = new mongoose.Schema(
  {
    visitor_id: { type: String, required: true, unique: true, index: true },
    visitor_name: { type: String, required: true },
    visitor_phone: { type: String, required: true },
    visitor_email: { type: String },
    status: { type: String, enum: ['active', 'resolved'], default: 'active' },
    last_message_at: { type: Date, default: Date.now },
    last_message_preview: { type: String },
    unread_by_admin: { type: Number, default: 0 },
    unread_by_visitor: { type: Number, default: 0 },
  },
  { timestamps: true }
)

const chatMessageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ChatConversation',
      required: true,
      index: true,
    },
    sender_type: { type: String, enum: ['visitor', 'admin'], required: true },
    sender_name: { type: String, required: true },
    content: { type: String, required: true },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
)

const ChatConversation = mongoose.model('ChatConversation', chatConversationSchema)
const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema)

module.exports = { ChatConversation, ChatMessage }