const mongoose = require('mongoose');

// ── Quote Request ──────────────────────────────────────────────────────────────
const quoteSchema = new mongoose.Schema(
  {
    full_name: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    email: { type: String },
    service_type: {
      type: String,
      enum: [
        'Civil & Structural Engineering',
        'Building Construction & Renovation',
        'Aluminum Fabrication & Installation',
        'Pergolas, Louvers & Facades',
        'Air Conditioning',
        'Project Management',
        'Custom Engineering Solutions',
        'Other',
      ],
    },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'Quoted', 'Won', 'Lost'],
      default: 'New',
    },
    admin_notes: { type: String },
    assigned_to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    is_read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// ── Contact Message ────────────────────────────────────────────────────────────
const contactSchema = new mongoose.Schema(
  {
    full_name: { type: String, required: true, trim: true },
    phone: { type: String },
    email: { type: String },
    subject: { type: String },
    message: { type: String, required: true },
    is_read: { type: Boolean, default: false },
    replied: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// ── Chat Conversation ──────────────────────────────────────────────────────────
const conversationSchema = new mongoose.Schema(
  {
    channel: {
      type: String,
      enum: ['WEB', 'WHATSAPP'],
      default: 'WEB',
    },
    customer_name: { type: String, required: true },
    phone: { type: String },
    email: { type: String },
    status: {
      type: String,
      enum: ['Open', 'Closed'],
      default: 'Open',
    },
    last_message_at: { type: Date, default: Date.now },
    assigned_to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

// ── Chat Message ───────────────────────────────────────────────────────────────
const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
    },
    sender: {
      type: String,
      enum: ['CUSTOMER', 'ADMIN'],
      required: true,
    },
    message_text: { type: String, required: true },
    is_read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const QuoteRequest = mongoose.model('QuoteRequest', quoteSchema);
const ContactMessage = mongoose.model('ContactMessage', contactSchema);
const Conversation = mongoose.model('Conversation', conversationSchema);
const Message = mongoose.model('Message', messageSchema);

module.exports = { QuoteRequest, ContactMessage, Conversation, Message };