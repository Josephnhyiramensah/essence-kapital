const mongoose = require('mongoose')

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
  },
  product_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
  },
  product_name: { type: String, required: true }, // snapshot
  thumbnail: { type: String },                     // snapshot
  pricing_type: { type: String },                  // snapshot
  unit_price: { type: Number, required: true },   // snapshot
  qty: { type: Number, default: 1, min: 1 },
  quantity: { type: Number, default: 1, min: 1 }, // accept both
  measured_value: { type: Number },                // sqm or length
  item_total: { type: Number },
  subtotal: { type: Number },                       // accept both
})

const orderSchema = new mongoose.Schema(
  {
    order_number: { type: String, unique: true },

    // Customer details
    customer_name: { type: String, required: [true, 'Customer name is required'] },
    phone: { type: String, required: [true, 'Phone number is required'] },
    email: { type: String },
    location: { type: String },
    address_details: { type: String },
    landmark: { type: String },
    notes: { type: String },

    items: [orderItemSchema],

    // Pricing breakdown
    subtotal: { type: Number, default: 0 },
    delivery_fee: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    tax_amount: { type: Number, default: 0 },
    total: { type: Number, default: 0 },

    // Promo
    promo_code: { type: String },
    promo_discount: { type: Number, default: 0 },

    // Status — supports old and new values
    status: {
      type: String,
      enum: [
        'Pending',
        'Pending Confirmation',
        'Awaiting Payment',
        'Payment Confirmed',
        'Confirmed',
        'Processing',
        'Out for Delivery',
        'Completed',
        'Cancelled',
        'Refunded',
      ],
      default: 'Pending Confirmation',
    },

    // Payment method — supports old and new values
    payment_method: {
      type: String,
      enum: [
        'CASH_ON_DELIVERY',
        'MOMO_MANUAL',
        'BANK_TRANSFER',
        'PAYSTACK',
        'MoMo',
        'Bank',
        'Cash',
        'WhatsAppConfirm',
      ],
      required: [true, 'Payment method is required'],
    },
    payment_confirmed: { type: Boolean, default: false },
    payment_reference: { type: String },
    payment_proof_url: { type: String },

    // Status change history
    status_history: [
      {
        status: { type: String },
        changed_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        changed_at: { type: Date, default: Date.now },
        note: { type: String },
      },
    ],
  },
  { timestamps: true }
)

// Auto-generate order number
orderSchema.pre('save', async function () {
  if (!this.order_number) {
    const count = await mongoose.model('Order').countDocuments()
    this.order_number = 'EK-' + String(count + 1001).padStart(5, '0')
  }

  // Auto-calculate item totals if missing
  if (this.items && this.items.length > 0) {
    this.items.forEach(function (item) {
      if (!item.qty && item.quantity) item.qty = item.quantity
      if (!item.item_total && item.unit_price && item.qty) {
        item.item_total = item.unit_price * item.qty
      }
    })
  }
})

module.exports = mongoose.model('Order', orderSchema)