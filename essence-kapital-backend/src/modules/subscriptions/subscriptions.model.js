const mongoose = require('mongoose');

// Admin creates plans, customers subscribe
const planSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      // e.g. "AC Basic Maintenance", "Premium Annual Inspection"
    },
    description: { type: String },
    services_included: [{ type: String }],
    // e.g. ["2x AC service visits", "Annual aluminum inspection", "Priority support"]
    price: { type: Number, required: true },
    billing_cycle: {
      type: String,
      enum: ['monthly', 'quarterly', 'annually'],
      default: 'annually',
    },
    is_active: { type: Boolean, default: true },
    sort_order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const subscriptionSchema = new mongoose.Schema(
  {
    plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SubscriptionPlan',
      required: true,
    },
    plan_name: { type: String },      // snapshot
    plan_price: { type: Number },     // snapshot

    client_name: { type: String, required: true },
    client_phone: { type: String, required: true },
    client_email: { type: String },
    client_address: { type: String },

    status: {
      type: String,
      enum: ['Active', 'Expired', 'Cancelled', 'Pending Payment'],
      default: 'Pending Payment',
    },

    start_date: { type: Date },
    end_date: { type: Date },
    next_service_date: { type: Date },

    payment_method: {
      type: String,
      enum: ['MoMo', 'Bank', 'Cash'],
    },
    payment_confirmed: { type: Boolean, default: false },
    payment_reference: { type: String },

    // Service visit history
    service_visits: [
      {
        date: { type: Date },
        technician: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        notes: { type: String },
        completed: { type: Boolean, default: false },
      },
    ],

    notes: { type: String },
  },
  { timestamps: true }
);

const SubscriptionPlan = mongoose.model('SubscriptionPlan', planSchema);
const Subscription = mongoose.model('Subscription', subscriptionSchema);

module.exports = { SubscriptionPlan, Subscription };