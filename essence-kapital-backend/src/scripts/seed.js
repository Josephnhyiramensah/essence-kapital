require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');

const User = require('../modules/accounts/account.model');
const CompanyProfile = require('../modules/settings_site/settings.model');
const { ShopCategory } = require('../modules/shop/shop.model');
const { ProjectCategory } = require('../modules/portfolio/portfolio.model');
const { EstimatorTemplate } = require('../modules/estimator/estimator.model');
const { SubscriptionPlan } = require('../modules/subscriptions/subscriptions.model');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('\n🌱  Connected to MongoDB — starting seed...\n');

  // ── Check env vars ──────────────────────────────────────────────────────────
  console.log('   SUPERADMIN_EMAIL:', process.env.SUPERADMIN_EMAIL)
  console.log('   SUPERADMIN_PASSWORD:', process.env.SUPERADMIN_PASSWORD ? '✓ set' : '✗ NOT SET')

  if (!process.env.SUPERADMIN_EMAIL || !process.env.SUPERADMIN_PASSWORD) {
    console.error('❌  SUPERADMIN_EMAIL or SUPERADMIN_PASSWORD not set in .env file')
    process.exit(1)
  }

  // ── Superadmin ──────────────────────────────────────────────────────────────
  const existing = await User.findOne({ email: process.env.SUPERADMIN_EMAIL })
  if (!existing) {
    await User.create({
      name: 'Super Admin',
      email: process.env.SUPERADMIN_EMAIL,
      password: process.env.SUPERADMIN_PASSWORD,
      role: 'superadmin',
      is_active: true,
      login_attempts: 0,
    })
    console.log('✅  Superadmin created:', process.env.SUPERADMIN_EMAIL)
  } else {
    // Reset login attempts and lockout just in case
    await User.findOneAndUpdate(
      { email: process.env.SUPERADMIN_EMAIL },
      { login_attempts: 0, lock_until: null, is_active: true }
    )
    console.log('⚠️   Superadmin already exists — lockout cleared')
  }

  // ── Company Profile ─────────────────────────────────────────────────────────
  const profileData = {
    name: 'Essence Kapital',
    tagline: 'Engineering Precision. Aluminum Excellence.',
    about_short: 'A multidisciplinary engineering and aluminum works company delivering durable structures, refined finishes, and reliable project execution across Ghana.',
    address: 'P.O. Box GP 20399, Accra — GD-232-0922 Oyarifa-Teiman',
    phones: ['+233243010495', '0545073435', '0242563081', '0539323530'],
    email: 'Kapitaledge@gmail.com',
    whatsapp: '233243010495',
    primary_color: '#FF5500',
    currency: 'GHS',
    default_delivery_fee: 0,
    free_delivery_threshold: 500,
    max_team_members: 4,
    allow_guest_checkout: true,
    business_hours: {
      monday_friday: '8:00 AM – 5:00 PM',
      saturday: '9:00 AM – 2:00 PM',
      sunday: 'Closed',
    },
    social_links: [
      { platform: 'facebook',  url: 'https://facebook.com/essencekapital',  is_active: true, sort_order: 1 },
      { platform: 'instagram', url: 'https://instagram.com/essencekapital', is_active: true, sort_order: 2 },
      { platform: 'linkedin',  url: 'https://linkedin.com/company/essencekapital', is_active: true, sort_order: 3 },
      { platform: 'tiktok',    url: 'https://tiktok.com/@essencekapital',   is_active: true, sort_order: 4 },
      { platform: 'youtube',   url: 'https://youtube.com/@essencekapital',  is_active: true, sort_order: 5 },
    ],
    meta_title: 'Essence Kapital — Engineering & Aluminum Works Ghana',
    meta_description: 'Premium engineering and aluminum solutions in Ghana.',
  }

  const existingProfile = await CompanyProfile.findOne({})
  if (!existingProfile) {
    await CompanyProfile.create(profileData)
    console.log('✅  Company profile created')
  } else {
    await CompanyProfile.findOneAndUpdate({}, profileData)
    console.log('✅  Company profile updated')
  }

  // ── Shop Categories ─────────────────────────────────────────────────────────
  const shopCats = [
    { name: 'Aluminum Profiles', sort_order: 1 },
    { name: 'Aluminum Doors & Windows', sort_order: 2 },
    { name: 'Pergolas & Louvers', sort_order: 3 },
    { name: 'Glass & Accessories', sort_order: 4 },
    { name: 'Air Conditioning', sort_order: 5 },
    { name: 'Railings & Balustrades', sort_order: 6 },
  ]
  for (const cat of shopCats) {
    await ShopCategory.findOneAndUpdate({ name: cat.name }, cat, { upsert: true, setDefaultsOnInsert: true })
  }
  console.log('✅  Shop categories seeded')

  // ── Project Categories ──────────────────────────────────────────────────────
  const projectCats = [
    { name: 'Residential Buildings', sort_order: 1 },
    { name: 'Commercial Structures', sort_order: 2 },
    { name: 'Aluminum Doors & Windows', sort_order: 3 },
    { name: 'Pergolas & Louvers', sort_order: 4 },
    { name: 'Renovation & Upgrade', sort_order: 5 },
    { name: 'Air Conditioning', sort_order: 6 },
  ]
  for (const cat of projectCats) {
    await ProjectCategory.findOneAndUpdate({ name: cat.name }, cat, { upsert: true, setDefaultsOnInsert: true })
  }
  console.log('✅  Project categories seeded')

  // ── Estimator Templates ─────────────────────────────────────────────────────
  const templates = [
    {
      name: 'Aluminum Sliding Window',
      category: 'Windows & Doors',
      price_per_sqm: 350,
      installation_fee: 150,
      requires_width: true,
      requires_height: true,
      requires_quantity: true,
      unit_label: 'per m²',
      disclaimer: 'Final price confirmed after site visit.',
      is_active: true,
      sort_order: 1,
    },
    {
      name: 'Casement Door',
      category: 'Windows & Doors',
      base_price: 800,
      installation_fee: 200,
      requires_width: true,
      requires_height: true,
      requires_quantity: true,
      unit_label: 'per unit',
      is_active: true,
      sort_order: 2,
    },
    {
      name: 'Aluminum Pergola',
      category: 'Pergolas',
      price_per_sqm: 600,
      installation_fee: 500,
      requires_width: true,
      requires_height: false,
      requires_quantity: false,
      unit_label: 'per m²',
      disclaimer: 'Site survey required for final quote.',
      is_active: true,
      sort_order: 3,
    },
    {
      name: 'AC Split Unit Installation',
      category: 'Air Conditioning',
      base_price: 800,
      installation_fee: 0,
      requires_width: false,
      requires_height: false,
      requires_quantity: true,
      unit_label: 'per unit',
      disclaimer: 'Price varies by brand and BTU rating.',
      is_active: true,
      sort_order: 4,
    },
    {
      name: 'POP Ceiling',
      category: 'Construction',
      price_per_sqm: 180,
      installation_fee: 0,
      requires_width: true,
      requires_height: true,
      requires_quantity: false,
      unit_label: 'per m²',
      disclaimer: 'Design complexity may affect final price.',
      is_active: true,
      sort_order: 5,
    },
  ]
  for (const t of templates) {
    await EstimatorTemplate.findOneAndUpdate({ name: t.name }, t, { upsert: true, setDefaultsOnInsert: true })
  }
  console.log('✅  Estimator templates seeded')

  // ── Subscription Plans ──────────────────────────────────────────────────────
  const plans = [
    {
      name: 'AC Basic Maintenance',
      description: 'Annual AC servicing plan for residential units',
      services_included: [
        '2x AC service visits per year',
        'Filter cleaning and replacement',
        'Gas top-up check',
        'Priority response within 48 hours',
      ],
      price: 400,
      billing_cycle: 'annually',
      is_active: true,
      sort_order: 1,
    },
    {
      name: 'Premium Engineering Support',
      description: 'Comprehensive annual maintenance for all aluminum installations',
      services_included: [
        'Annual aluminum inspection',
        '2x AC service visits',
        'Hardware replacement (excludes glass)',
        'Priority support within 24 hours',
        '10% discount on new orders',
      ],
      price: 900,
      billing_cycle: 'annually',
      is_active: true,
      sort_order: 2,
    },
  ]
  for (const plan of plans) {
    await SubscriptionPlan.findOneAndUpdate({ name: plan.name }, plan, { upsert: true, setDefaultsOnInsert: true })
  }
  console.log('✅  Subscription plans seeded')

  console.log('\n🎉  Seed complete!\n')
  console.log('   Login email    :', process.env.SUPERADMIN_EMAIL)
  console.log('   Login password :', process.env.SUPERADMIN_PASSWORD)
  process.exit(0)
}

seed().catch(function (err) {
  console.error('❌  Seed failed:', err.message)
  console.error(err)
  process.exit(1)
})