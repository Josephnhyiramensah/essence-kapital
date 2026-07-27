const AdBanner = require('./adBanner.model')
const LegalPage = require('./legalPage.model')
const FAQ = require('./faq.model')

// ──────────────────────────── LEGAL PAGES ────────────────────────────
exports.getLegal = async function (req, res) {
  try {
    const { slug } = req.params
    let page = await LegalPage.findOne({ slug })

    // Auto-create empty page if doesn't exist (so first save works)
    if (!page) {
      page = await LegalPage.create({
        slug,
        title: slug.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase() }),
        content: '',
      })
    }

    res.json({ success: true, data: page })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

exports.saveLegal = async function (req, res) {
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
    res.status(500).json({ success: false, message: err.message })
  }
}

// ──────────────────────────── AD BANNERS ────────────────────────────
exports.getActiveAds = async function (req, res) {
  try {
    const { position } = req.query
    const filter = { is_active: true }
    if (position) filter.position = position

    // Filter by date range
    const now = new Date()
    filter.$and = [
      { $or: [{ start_date: { $exists: false } }, { start_date: null }, { start_date: { $lte: now } }] },
      { $or: [{ end_date: { $exists: false } }, { end_date: null }, { end_date: { $gte: now } }] },
    ]

    const ads = await AdBanner.find(filter).sort({ sort_order: 1, createdAt: -1 })
    res.json({ success: true, data: ads })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

exports.createAd = async function (req, res) {
  try {
    const ad = await AdBanner.create(req.body)
    res.status(201).json({ success: true, data: ad })
  } catch (err) {
    res.status(400).json({ success: false, message: err.message })
  }
}

exports.updateAd = async function (req, res) {
  try {
    const ad = await AdBanner.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!ad) return res.status(404).json({ success: false, message: 'Ad not found' })
    res.json({ success: true, data: ad })
  } catch (err) {
    res.status(400).json({ success: false, message: err.message })
  }
}

exports.deleteAd = async function (req, res) {
  try {
    await AdBanner.findByIdAndDelete(req.params.id)
    res.json({ success: true, message: 'Ad deleted' })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

// ──────────────────────────── FAQs ────────────────────────────
exports.getFAQs = async function (req, res) {
  try {
    const faqs = await FAQ.find({ is_active: true }).sort({ sort_order: 1, createdAt: 1 })
    res.json({ success: true, data: faqs })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

exports.createFAQ = async function (req, res) {
  try {
    const faq = await FAQ.create(req.body)
    res.status(201).json({ success: true, data: faq })
  } catch (err) {
    res.status(400).json({ success: false, message: err.message })
  }
}

exports.updateFAQ = async function (req, res) {
  try {
    const faq = await FAQ.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!faq) return res.status(404).json({ success: false, message: 'FAQ not found' })
    res.json({ success: true, data: faq })
  } catch (err) {
    res.status(400).json({ success: false, message: err.message })
  }
}

exports.deleteFAQ = async function (req, res) {
  try {
    await FAQ.findByIdAndDelete(req.params.id)
    res.json({ success: true, message: 'FAQ deleted' })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}