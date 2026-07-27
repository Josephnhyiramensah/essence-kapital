const mongoose = require('mongoose')

const companyProfileSchema = new mongoose.Schema(
  {
    // ── Company Info ──────────────────────────────────────────────
    name: { type: String, default: 'Essence Kapital' },
    tagline: { type: String, default: 'Engineering Precision. Aluminum Excellence.' },
    about_short: { type: String },
    address: { type: String },
    phones: [{ type: String }],
    email: { type: String },
    order_notification_email: { type: String },
    whatsapp: { type: String },
    map_link: { type: String },

    // ── Branding ──────────────────────────────────────────────────
    logo_url: { type: String },
    favicon_url: { type: String },
    primary_color: { type: String, default: '#FF5500' },

    // ── Business Hours ────────────────────────────────────────────
    business_hours: {
      monday_friday: { type: String, default: '8:00 AM – 5:00 PM' },
      saturday: { type: String, default: '9:00 AM – 2:00 PM' },
      sunday: { type: String, default: 'Closed' },
    },

    // ── Social Links ──────────────────────────────────────────────
    social_links: [
      {
        platform: { type: String },
        url: { type: String },
        is_active: { type: Boolean, default: true },
        sort_order: { type: Number, default: 0 },
      },
    ],

    // ── Shop / Order Settings ─────────────────────────────────────
    currency: { type: String, default: 'GHS' },
    currency_symbol: { type: String, default: 'GHS' },
    default_delivery_fee: { type: Number, default: 0 },
    free_delivery_threshold: { type: Number, default: 0 },
    minimum_order_amount: { type: Number, default: 0 },
    tax_rate: { type: Number, default: 0 },
    allow_guest_checkout: { type: Boolean, default: true },

    // ── Payment Methods (admin-configurable) ──────────────────────
    payment_methods: [
      {
        label: { type: String },                // e.g. "MTN MoMo", "GCB Bank"
        type: {
          type: String,
          enum: ['MOMO', 'BANK', 'CASH', 'OTHER'],
          default: 'MOMO',
        },
        account_number: { type: String },        // phone or bank account number
        account_name: { type: String },          // e.g. "Essence Kapital"
        bank_name: { type: String },             // optional, for BANK type
        is_active: { type: Boolean, default: true },
        sort_order: { type: Number, default: 0 },
      },
    ],

    // ── Team Management ───────────────────────────────────────────
    max_team_members: {
      type: Number,
      default: 4,
      min: 1,
    },

    // ── Site Controls ─────────────────────────────────────────────
    maintenance_mode: { type: Boolean, default: false },
    announcement_banner: {
      text: { type: String, default: '' },
      is_active: { type: Boolean, default: false },
      bg_color: { type: String, default: '#FF5500' },
      text_color: { type: String, default: '#ffffff' },
    },

    // ── Analytics & Tracking ──────────────────────────────────────
    ga4_measurement_id: { type: String, default: '' },
    gtm_id: { type: String, default: '' },
    meta_pixel_id: { type: String, default: '' },
    tiktok_pixel_id: { type: String, default: '' },
    hotjar_id: { type: String, default: '' },

    // ── SEO ───────────────────────────────────────────────────────
    meta_title: { type: String },
    meta_description: { type: String },
    meta_keywords: { type: String },
  },
  { timestamps: true }
)

module.exports = mongoose.model('CompanyProfile', companyProfileSchema)