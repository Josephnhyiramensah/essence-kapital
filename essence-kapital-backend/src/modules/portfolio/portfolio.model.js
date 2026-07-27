const mongoose = require('mongoose');
const slugify = require('slugify');

// ── Project Category ──────────────────────────────────────────────────────────
const projectCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
    },
    slug: { type: String, unique: true },
    description: { type: String },
    cover_image: { type: String },
    sort_order: { type: Number, default: 0 },
    is_active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

projectCategorySchema.pre('save', function () {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
});

// ── Project ───────────────────────────────────────────────────────────────────
const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
    },
    slug: { type: String, unique: true },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProjectCategory',
      required: true,
    },

    description: { type: String },
    scope: { type: String },         // What work was done
    client: { type: String },        // Client name (optional)
    location: { type: String },      // e.g. "East Legon, Accra"
    duration: { type: String },      // e.g. "3 weeks"

    completion_date: { type: Date },

    // Images — first image is always the thumbnail
    images: [{ type: String }],
videos: [{ type: String }],
thumbnail: { type: String },

    // Video walkthrough (optional)
    video_url: { type: String },

    is_published: { type: Boolean, default: false },
    is_featured: { type: Boolean, default: false },

    // SEO
    meta_title: { type: String },
    meta_description: { type: String },

    sort_order: { type: Number, default: 0 },

    // Track views (public page hit counter)
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

projectSchema.pre('save', function () {
  if (this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, strict: true })
      + '-' + Date.now();
  }
});

const ProjectCategory = mongoose.model('ProjectCategory', projectCategorySchema);
const Project = mongoose.model('Project', projectSchema);

module.exports = { ProjectCategory, Project };