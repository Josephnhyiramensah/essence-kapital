const mongoose = require('mongoose')

const legalPageSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      enum: ['privacy-policy', 'terms-conditions', 'refund-policy', 'cookie-policy'],
    },
    title: { type: String, required: true },
    content: { type: String, default: '' },
    updated_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
)

module.exports = mongoose.model('LegalPage', legalPageSchema)