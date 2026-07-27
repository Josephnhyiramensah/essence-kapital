const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema(
  {
    client_name: {
      type: String,
      required: [true, 'Client name is required'],
      trim: true,
    },
    client_title: {
      type: String, // e.g. "Property Developer, Accra"
    },
    client_photo: {
      type: String, // Cloudinary URL
    },
    message: {
      type: String,
      required: [true, 'Testimonial message is required'],
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 5,
    },
    project_type: {
      type: String,
      // e.g. "Aluminum Windows", "Pergola Installation"
    },
    is_approved: {
      type: Boolean,
      default: false, // admin must approve before it shows publicly
    },
    is_featured: {
      type: Boolean,
      default: false, // featured ones show on homepage
    },
    sort_order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Testimonial', testimonialSchema);