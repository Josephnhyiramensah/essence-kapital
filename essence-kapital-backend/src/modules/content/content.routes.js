const express = require('express')
const router = express.Router()

const { protect, authorize } = require('../../middleware/auth')
const { uploadImage } = require('../../middleware/upload')
const AdBanner = require('./content.model')
const LegalPage = require('./legalPage.model')
const FAQ = require('./faq.model')

// ═══════════════════════════════════════════════════════════════════════════
// LEGAL PAGES (Privacy, Terms, Refund, Cookies)
// ═══════════════════════════════════════════════════════════════════════════

// GET /api/v1/content/legal/:slug — public can read
router.get('/legal/:slug', async function (req, res, next) {
  try {
    const { slug } = req.params
    let page = await LegalPage.findOne({ slug })

    // Auto-create empty page if not exists so first save works
    if (!page) {
      page = await LegalPage.create({
        slug,
        title: slug.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase() }),
        content: '',
      })
    }

    res.json({ success: true, data: page })
  } catch (err) {
    next(err)
  }
})

// PUT /api/v1/content/legal/:slug — admin saves content
router.put(
  '/legal/:slug',
  protect,
  authorize('admin', 'superadmin'),
  async function (req, res, next) {
    try {
      const { slug } = req.params
      const { content, title } = req.body

      const page = await LegalPage.findOneAndUpdate(
        { slug },
        {
          slug,
          title: title || slug.replace(/-/g, ' '),
          content: content || '',
          updated_by: req.user?._id,
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      )

      res.json({ success: true, data: page })
    } catch (err) {
      next(err)
    }
  }
)

// ═══════════════════════════════════════════════════════════════════════════
// AD BANNERS (homepage hero promos, etc)
// ═══════════════════════════════════════════════════════════════════════════

// GET /api/v1/content/ads — public, only shows currently active ads
router.get('/ads', async function (req, res, next) {
  try {
    const now = new Date()

    const ads = await AdBanner.find({
      is_active: true,
      $or: [
        { start_date: { $lte: now }, end_date: { $gte: now } },
        { start_date: null, end_date: null },
      ],
    }).sort('sort_order')

    res.json({ success: true, data: ads })
  } catch (err) {
    next(err)
  }
})

// GET /api/v1/content/ads/all — admin sees all ads including inactive
router.get(
  '/ads/all',
  protect,
  authorize('admin', 'superadmin'),
  async function (req, res, next) {
    try {
      const ads = await AdBanner.find().sort({ createdAt: -1 })
      res.json({ success: true, data: ads })
    } catch (err) {
      next(err)
    }
  }
)

// POST /api/v1/content/ads — admin creates a new banner
router.post(
  '/ads',
  protect,
  authorize('admin', 'superadmin'),
  uploadImage.single('media'),
  async function (req, res, next) {
    try {
      const data = { ...req.body }
      if (req.file) {
        data.media_url = req.file.path
      }
      const ad = await AdBanner.create(data)
      res.status(201).json({ success: true, data: ad })
    } catch (err) {
      next(err)
    }
  }
)

// PATCH /api/v1/content/ads/:id
router.patch(
  '/ads/:id',
  protect,
  authorize('admin', 'superadmin'),
  uploadImage.single('media'),
  async function (req, res, next) {
    try {
      const data = { ...req.body }
      if (req.file) {
        data.media_url = req.file.path
      }
      const ad = await AdBanner.findByIdAndUpdate(req.params.id, data, {
        new: true,
        runValidators: true,
      })
      if (!ad) {
        return res.status(404).json({ success: false, message: 'Banner not found' })
      }
      res.json({ success: true, data: ad })
    } catch (err) {
      next(err)
    }
  }
)

// DELETE /api/v1/content/ads/:id
router.delete(
  '/ads/:id',
  protect,
  authorize('admin', 'superadmin'),
  async function (req, res, next) {
    try {
      await AdBanner.findByIdAndDelete(req.params.id)
      res.json({ success: true, message: 'Banner deleted' })
    } catch (err) {
      next(err)
    }
  }
)

// ═══════════════════════════════════════════════════════════════════════════
// FAQs
// ═══════════════════════════════════════════════════════════════════════════

// GET /api/v1/content/faqs — public
router.get('/faqs', async function (req, res, next) {
  try {
    const faqs = await FAQ.find({ is_active: true }).sort({ sort_order: 1, createdAt: 1 })
    res.json({ success: true, data: faqs })
  } catch (err) {
    next(err)
  }
})

// POST /api/v1/content/faqs — admin
router.post(
  '/faqs',
  protect,
  authorize('admin', 'superadmin'),
  async function (req, res, next) {
    try {
      const faq = await FAQ.create(req.body)
      res.status(201).json({ success: true, data: faq })
    } catch (err) {
      next(err)
    }
  }
)

// PATCH /api/v1/content/faqs/:id
router.patch(
  '/faqs/:id',
  protect,
  authorize('admin', 'superadmin'),
  async function (req, res, next) {
    try {
      const faq = await FAQ.findByIdAndUpdate(req.params.id, req.body, { new: true })
      if (!faq) return res.status(404).json({ success: false, message: 'FAQ not found' })
      res.json({ success: true, data: faq })
    } catch (err) {
      next(err)
    }
  }
)

// DELETE /api/v1/content/faqs/:id
router.delete(
  '/faqs/:id',
  protect,
  authorize('admin', 'superadmin'),
  async function (req, res, next) {
    try {
      await FAQ.findByIdAndDelete(req.params.id)
      res.json({ success: true, message: 'FAQ deleted' })
    } catch (err) {
      next(err)
    }
  }
)

module.exports = router