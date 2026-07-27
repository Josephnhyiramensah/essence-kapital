const mongoose = require('mongoose');

const adBannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Banner title is required'],
    },
    subtitle: {
      type: String,
    },
    media_url: {
      type: String,
      required: [true, 'Banner image or video is required'],
    },
    media_type: {
      type: String,
      enum: ['IMAGE', 'VIDEO'],
      default: 'IMAGE',
    },
    cta_text: {
      type: String, // Button label e.g. "Get a Quote"
    },
    cta_link: {
      type: String, // Where the button links to
    },
    position: {
      type: String,
      enum: ['hero', 'sidebar', 'banner', 'popup'],
      default: 'banner',
    },
    start_date: {
      type: Date,
    },
    end_date: {
      type: Date,
    },
    is_active: {
      type: Boolean,
      default: true,
    },
    sort_order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AdBanner', adBannerSchema);