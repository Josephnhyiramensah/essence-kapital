const { ShopCategory, Product, Review } = require('./shop.model')

// Helper: separate images from videos by URL/MIME
function splitMedia(files) {
  const images = []
  const videos = []
  files.forEach(function (f) {
    const isVideo =
      (f.mimetype && f.mimetype.startsWith('video/')) ||
      /\.(mp4|webm|mov|avi)$/i.test(f.path) ||
      f.path.includes('/video/upload/')
    if (isVideo) videos.push(f.path)
    else images.push(f.path)
  })
  return { images, videos }
}

// Helper: coerce string booleans from FormData
function toBool(v) {
  if (v === undefined || v === null) return undefined
  if (typeof v === 'boolean') return v
  if (v === 'true' || v === '1' || v === 1) return true
  if (v === 'false' || v === '0' || v === 0 || v === '') return false
  return Boolean(v)
}

// ── Categories ────────────────────────────────────────────────────────────────

async function getCategories(req, res, next) {
  try {
    const categories = await ShopCategory.find({ is_active: true }).sort('sort_order')
    res.json({ success: true, data: categories })
  } catch (err) { next(err) }
}

async function createCategory(req, res, next) {
  try {
    const category = await ShopCategory.create(req.body)
    res.status(201).json({ success: true, data: category })
  } catch (err) { next(err) }
}

async function updateCategory(req, res, next) {
  try {
    const category = await ShopCategory.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true }
    )
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' })
    }
    res.json({ success: true, data: category })
  } catch (err) { next(err) }
}

async function deleteCategory(req, res, next) {
  try {
    await ShopCategory.findByIdAndDelete(req.params.id)
    res.json({ success: true, message: 'Category deleted' })
  } catch (err) { next(err) }
}

// ── Products ──────────────────────────────────────────────────────────────────

async function getProducts(req, res, next) {
  try {
    const {
      category, featured, search,
      min_price, max_price,
      sort = 'newest',
      page = 1, limit = 20,
    } = req.query

    const filter = { is_active: true }
    if (category) filter.category = category
    if (featured === 'true') filter.is_featured = true

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ]
    }

    if (min_price || max_price) {
      filter['pricing.base_price'] = {}
      if (min_price) filter['pricing.base_price'].$gte = Number(min_price)
      if (max_price) filter['pricing.base_price'].$lte = Number(max_price)
    }

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      price_low: { 'pricing.base_price': 1 },
      price_high: { 'pricing.base_price': -1 },
      popular: { views: -1 },
      top_rated: { ratings_average: -1 },
      featured: { is_featured: -1 },
    }
    const sortOption = sortMap[sort] || sortMap.newest

    const products = await Product.find(filter)
      .populate('category', 'name slug')
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(Number(limit))

    const total = await Product.countDocuments(filter)
    res.json({ success: true, data: products, total, page: Number(page) })
  } catch (err) { next(err) }
}

async function getProduct(req, res, next) {
  try {
    const product = await Product.findOne({
      slug: req.params.slug,
      is_active: true,
    }).populate('category', 'name slug')

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' })
    }

    Product.findByIdAndUpdate(product._id, { $inc: { views: 1 } }).exec()

    const reviews = await Review.find({
      product: product._id,
      is_approved: true,
    }).sort({ createdAt: -1 })

    res.json({ success: true, data: product, reviews })
  } catch (err) { next(err) }
}

// CREATE PRODUCT
async function createProduct(req, res, next) {
  try {
    const data = { ...req.body }

    // Coerce booleans (FormData sends them as strings)
    if (data.is_active !== undefined) data.is_active = toBool(data.is_active)
    else data.is_active = true
    if (data.is_featured !== undefined) data.is_featured = toBool(data.is_featured)

    // Remove empty SKU so it auto-generates in pre-save hook
    if (!data.sku || (typeof data.sku === 'string' && data.sku.trim() === '')) {
      delete data.sku
    }

    // Parse JSON strings from multipart form
    if (typeof data.pricing === 'string') {
      try { data.pricing = JSON.parse(data.pricing) }
      catch (e) { return res.status(400).json({ success: false, message: 'Invalid pricing JSON' }) }
    }
    if (typeof data.tags === 'string') {
      try { data.tags = JSON.parse(data.tags) }
      catch (e) { data.tags = [] }
    }

    // Split uploaded files into images + videos
    if (req.files && req.files.length > 0) {
      const { images, videos } = splitMedia(req.files)
      data.images = images
      data.videos = videos
      if (images.length > 0) data.thumbnail = images[0]
    }

    const product = await Product.create(data)
    res.status(201).json({ success: true, data: product })
  } catch (err) {
    // Friendly error for duplicate SKU
    if (err.code === 11000 && err.keyPattern && err.keyPattern.sku) {
      return res.status(400).json({
        success: false,
        message: 'SKU "' + err.keyValue.sku + '" already exists. Leave SKU blank to auto-generate.',
      })
    }
    next(err)
  }
}

// UPDATE PRODUCT
async function updateProduct(req, res, next) {
  try {
    const data = { ...req.body }

    // Coerce booleans
    if (data.is_active !== undefined) data.is_active = toBool(data.is_active)
    if (data.is_featured !== undefined) data.is_featured = toBool(data.is_featured)

    // Don't overwrite SKU with empty string
    if (!data.sku || (typeof data.sku === 'string' && data.sku.trim() === '')) {
      delete data.sku
    }

    // Parse JSON strings
    if (typeof data.pricing === 'string') {
      try { data.pricing = JSON.parse(data.pricing) }
      catch (e) { return res.status(400).json({ success: false, message: 'Invalid pricing JSON' }) }
    }
    if (typeof data.tags === 'string') {
      try { data.tags = JSON.parse(data.tags) }
      catch (e) { data.tags = [] }
    }

    // Handle existing_images (which to KEEP) and new uploads
    let keptImages = []
    let keptVideos = []
    if (data.existing_images) {
      try {
        const kept = typeof data.existing_images === 'string'
          ? JSON.parse(data.existing_images)
          : data.existing_images
        kept.forEach(function (url) {
          const isVideo = /\.(mp4|webm|mov|avi)$/i.test(url) || url.includes('/video/upload/')
          if (isVideo) keptVideos.push(url)
          else keptImages.push(url)
        })
      } catch (e) { /* ignore */ }
      delete data.existing_images
    }

    if (req.files && req.files.length > 0) {
      const { images: newImages, videos: newVideos } = splitMedia(req.files)
      data.images = [...keptImages, ...newImages]
      data.videos = [...keptVideos, ...newVideos]
      if (data.images.length > 0) data.thumbnail = data.images[0]
    } else if (keptImages.length > 0 || keptVideos.length > 0) {
      data.images = keptImages
      data.videos = keptVideos
      data.thumbnail = keptImages[0] || ''
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id, data, { new: true, runValidators: true }
    )

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' })
    }

    res.json({ success: true, data: product })
  } catch (err) {
    if (err.code === 11000 && err.keyPattern && err.keyPattern.sku) {
      return res.status(400).json({
        success: false,
        message: 'SKU "' + err.keyValue.sku + '" already exists.',
      })
    }
    next(err)
  }
}

async function deleteProduct(req, res, next) {
  try {
    await Product.findByIdAndDelete(req.params.id)
    res.json({ success: true, message: 'Product deleted' })
  } catch (err) { next(err) }
}

// ── Reviews ───────────────────────────────────────────────────────────────────

async function getReviews(req, res, next) {
  try {
    const reviews = await Review.find({
      product: req.params.id,
      is_approved: true,
    }).sort({ createdAt: -1 })
    res.json({ success: true, data: reviews })
  } catch (err) { next(err) }
}

async function createReview(req, res, next) {
  try {
    const review = await Review.create({
      ...req.body,
      product: req.params.id,
    })
    res.status(201).json({
      success: true,
      message: 'Review submitted and awaiting approval',
      data: review,
    })
  } catch (err) { next(err) }
}

async function approveReview(req, res, next) {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.id, { is_approved: true }, { new: true }
    )
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' })
    }

    const stats = await Review.aggregate([
      { $match: { product: review.product, is_approved: true } },
      { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ])

    if (stats.length > 0) {
      await Product.findByIdAndUpdate(review.product, {
        ratings_average: Math.round(stats[0].avg * 10) / 10,
        ratings_count: stats[0].count,
      })
    }

    res.json({ success: true, data: review })
  } catch (err) { next(err) }
}

async function deleteReview(req, res, next) {
  try {
    await Review.findByIdAndDelete(req.params.id)
    res.json({ success: true, message: 'Review deleted' })
  } catch (err) { next(err) }
}

module.exports = {
  getCategories, createCategory, updateCategory, deleteCategory,
  getProducts, getProduct, createProduct, updateProduct, deleteProduct,
  getReviews, createReview, approveReview, deleteReview,
}