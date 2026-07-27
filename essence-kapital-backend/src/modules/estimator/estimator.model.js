const mongoose = require('mongoose');

// Admin configures these pricing templates
// Public uses them to get instant estimates
const estimatorTemplateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      // e.g. "Aluminum Sliding Window", "Pergola", "Casement Door"
    },
    category: {
      type: String,
      // e.g. "Windows & Doors", "Pergolas", "Railings"
    },
    description: { type: String },
    image: { type: String },
    is_active: { type: Boolean, default: true },

    // Pricing formula inputs
    price_per_sqm: { type: Number, default: 0 },
    price_per_length: { type: Number, default: 0 },
    base_price: { type: Number, default: 0 },
    installation_fee: { type: Number, default: 0 },

    // What inputs does this estimator need from the customer?
    requires_width: { type: Boolean, default: true },
    requires_height: { type: Boolean, default: true },
    requires_quantity: { type: Boolean, default: true },
    requires_length: { type: Boolean, default: false },

    min_width: { type: Number },   // validation
    min_height: { type: Number },
    max_width: { type: Number },
    max_height: { type: Number },

    notes: { type: String }, // shown to customer e.g. "Includes frame and installation"
    disclaimer: { type: String }, // e.g. "Final price may vary after site visit"

    sort_order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Store each estimate customers generate (useful for lead tracking)
const estimateResultSchema = new mongoose.Schema(
  {
    template: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EstimatorTemplate',
    },
    template_name: { type: String }, // snapshot
    customer_name: { type: String },
    customer_phone: { type: String },
    customer_email: { type: String },
    inputs: {
      width: { type: Number },
      height: { type: Number },
      length: { type: Number },
      quantity: { type: Number, default: 1 },
    },
    estimated_price: { type: Number },
    converted_to_quote: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const EstimatorTemplate = mongoose.model('EstimatorTemplate', estimatorTemplateSchema);
const EstimateResult = mongoose.model('EstimateResult', estimateResultSchema);

module.exports = { EstimatorTemplate, EstimateResult };