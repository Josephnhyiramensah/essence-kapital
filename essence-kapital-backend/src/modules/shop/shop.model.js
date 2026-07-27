const mongoose = require('mongoose');
const slugify = require('slugify');

// ── Shop Category ─────────────────────────────────────────────────────────────
const shopCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
    },
    slug: { type: String, unique: true },
    description: { type: String },
    icon: { type: String },
    cover_image: { type: String },
    is_active: { type: Boolean, default: true },
    sort_order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

shopCategorySchema.pre('save', function () {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
});

// ── Pricing Rule (embedded in Product) ───────────────────────────────────────
const pricingRuleSchema = new mongoose.Schema({
  pricing_type: {
    type: String,
    enum: ['FIXED', 'PER_LENGTH', 'PER_SQM', 'QUOTE_ONLY', 'RANGE'],
    required: true,
  },
  base_price: { type: Number, default: 0 },
  min_price: { type: Number },   // for RANGE
  max_price: { type: Number },   // for RANGE
  unit_label: { type: String },  // e.g. "per 6m length", "per m²"
  notes: { type: String },
});

// ── Product ───────────────────────────────────────────────────────────────────
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    slug: { type: String, unique: true },
    sku: { type: String, unique: true, sparse: true, index: true },

    description: { type: String },
    short_description: { type: String },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ShopCategory',
      required: true,
    },

    pricing: {
      type: pricingRuleSchema,
      required: true,
    },

    // Images — first is always thumbnail
images: [{ type: String }],
videos: [{ type: String }],
thumbnail: { type: String },

    is_active: { type: Boolean, default: true },
    is_featured: { type: Boolean, default: false },

    tags: [{ type: String }],
    sort_order: { type: Number, default: 0 },

    // Set by review controller — never updated manually
    ratings_average: { type: Number, default: 0, min: 0, max: 5 },
    ratings_count: { type: Number, default: 0 },

    // Track views
    views: { type: Number, default: 0 },

    // SEO
    meta_title: { type: String },
    meta_description: { type: String },
  },
  { timestamps: true }
);

productSchema.pre('save', async function () {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true })
      + '-' + Date.now();
  }
  // Auto-generate SKU if not provided
  if (!this.sku) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('Product').countDocuments();
    this.sku = 'EK-' + year + '-' + String(count + 1).padStart(4, '0');
  }
});

// ── Review ────────────────────────────────────────────────────────────────────
const reviewSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    reviewer_name: { type: String, required: true },
    reviewer_email: { type: String },
    rating: {
      type: Number,
      required: true,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    comment: { type: String },
    is_approved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const ShopCategory = mongoose.model('ShopCategory', shopCategorySchema);
const Product = mongoose.model('Product', productSchema);
const Review = mongoose.model('Review', reviewSchema);

module.exports = { ShopCategory, Product, Review };