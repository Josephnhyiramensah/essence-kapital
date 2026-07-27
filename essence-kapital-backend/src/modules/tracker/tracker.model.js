const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const stageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    // e.g. 'Quoted', 'Deposit Paid', 'Materials Sourced',
    //      'Fabrication', 'Installation', 'Completed'
  },
  description: { type: String },
  is_completed: { type: Boolean, default: false },
  completed_at: { type: Date },
  completed_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes: { type: String },     // internal staff notes per stage
  media: [{ type: String }],   // progress photos for this stage
});

const projectTrackerSchema = new mongoose.Schema(
  {
    // Public tracking link — customer uses this to check progress
    tracking_code: {
      type: String,
      unique: true,
      default: function () {
        return 'EKT-' + uuidv4().split('-')[0].toUpperCase();
      },
    },
    client_name: { type: String, required: true },
    client_phone: { type: String, required: true },
    client_email: { type: String },

    project_title: { type: String, required: true },
    project_type: { type: String },  // Aluminum Windows, Pergola, etc.
    description: { type: String },
    location: { type: String },

    // Link to an actual order if placed through the shop
    linked_order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      default: null,
    },

    // Link to a quote request
    linked_quote: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'QuoteRequest',
      default: null,
    },

    estimated_start: { type: Date },
    estimated_completion: { type: Date },
    actual_completion: { type: Date },

    stages: [stageSchema],

    overall_status: {
      type: String,
      enum: ['Pending', 'In Progress', 'On Hold', 'Completed', 'Cancelled'],
      default: 'Pending',
    },

    // Admin can toggle whether client gets notified on stage update
    notify_client: { type: Boolean, default: true },

    assigned_to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ProjectTracker', projectTrackerSchema);