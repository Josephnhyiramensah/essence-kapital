const mongoose = require('mongoose');

const promoSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    description: { type: String },
    type: {
      type: String,
      enum: ['PERCENTAGE', 'FIXED_AMOUNT', 'FREE_DELIVERY'],
      required: true,
    },
    value: {
      type: Number,
      default: 0,
      // For PERCENTAGE: e.g. 10 means 10% off
      // For FIXED_AMOUNT: e.g. 50 means GHS 50 off
      // For FREE_DELIVERY: value is ignored
    },
    minimum_order: {
      type: Number,
      default: 0, // minimum cart total to use this code
    },
    max_uses: {
      type: Number,
      default: null, // null = unlimited
    },
    used_count: {
      type: Number,
      default: 0,
    },
    is_active: {
      type: Boolean,
      default: true,
    },
    expires_at: {
      type: Date,
      default: null, // null = never expires
    },
    is_referral: {
      type: Boolean,
      default: false, // true means this is a referral code
    },
    created_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

// Track which orders used which promo code
const promoUsageSchema = new mongoose.Schema(
  {
    promo: { type: mongoose.Schema.Types.ObjectId, ref: 'Promo', required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    customer_name: { type: String },
    customer_phone: { type: String },
    discount_applied: { type: Number }, // actual GHS discount given
  },
  { timestamps: true }
);

const Promo = mongoose.model('Promo', promoSchema);
const PromoUsage = mongoose.model('PromoUsage', promoUsageSchema);

module.exports = { Promo, PromoUsage };