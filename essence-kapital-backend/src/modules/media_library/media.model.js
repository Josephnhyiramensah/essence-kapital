const mongoose = require('mongoose');

const mediaAssetSchema = new mongoose.Schema(
  {
    file_url: {
      type: String,
      required: true,
    },
    public_id: {
      type: String, // Cloudinary public_id — needed to delete the file
    },
    type: {
      type: String,
      enum: ['IMAGE', 'VIDEO'],
      required: true,
    },
    thumbnail_url: {
      type: String, // Auto-generated for videos
    },
    alt_text: {
      type: String,
      default: '',
    },
    folder: {
      type: String,
      default: 'general', // general / products / portfolio / ads
    },
    uploaded_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('MediaAsset', mediaAssetSchema);