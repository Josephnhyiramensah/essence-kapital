const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema(
  {
    invoice_number: {
      type: String,
      unique: true,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      default: null,
    },
    // Manual invoice (not from shop order)
    client_name: { type: String, required: true },
    client_phone: { type: String },
    client_email: { type: String },
    client_address: { type: String },

    items: [
      {
        description: { type: String, required: true },
        quantity: { type: Number, default: 1 },
        unit_price: { type: Number, required: true },
        total: { type: Number },
      },
    ],

    subtotal: { type: Number, default: 0 },
    tax_rate: { type: Number, default: 0 },
    tax_amount: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, default: 0 },

    currency: { type: String, default: 'GHS' },

    status: {
      type: String,
      enum: ['Draft', 'Sent', 'Paid', 'Overdue', 'Cancelled'],
      default: 'Draft',
    },

    due_date: { type: Date },
    paid_at: { type: Date },
    notes: { type: String },

    generated_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    pdf_url: { type: String }, // Cloudinary URL of generated PDF
  },
  { timestamps: true }
);

// Auto-generate invoice number
invoiceSchema.pre('save', async function () {
  if (!this.invoice_number) {
    const count = await mongoose.model('Invoice').countDocuments();
    this.invoice_number = 'EK-INV-' + String(count + 1001).padStart(5, '0');
  }
  // Calculate totals
  this.subtotal = this.items.reduce(function (sum, item) {
    item.total = item.quantity * item.unit_price;
    return sum + item.total;
  }, 0);
  this.tax_amount = Math.round(this.subtotal * (this.tax_rate / 100) * 100) / 100;
  this.total = this.subtotal + this.tax_amount - this.discount;
});

module.exports = mongoose.model('Invoice', invoiceSchema);