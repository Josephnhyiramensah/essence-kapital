const express = require('express')
const router = express.Router()

const { protect } = require('../../middleware/auth')
const { checkPermission } = require('../../middleware/acl')
const { logAction } = require('../../middleware/audit_log')
const { uploadProjectImage } = require('../../middleware/upload')
const { ProjectCategory, Project } = require('./portfolio.model')

// Helper: separate images and videos by URL/MIME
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

// ════════════════════════════════════════════════════════════════
//  CATEGORIES
// ════════════════════════════════════════════════════════════════

// GET /api/v1/portfolio/categories  — public
router.get('/categories', async function (req, res, next) {
  try {
    const categories = await ProjectCategory.find({ is_active: true }).sort('sort_order')
    res.json({ success: true, data: categories })
  } catch (err) {
    next(err)
  }
})

// POST /api/v1/portfolio/categories  — admin
router.post(
  '/categories',
  protect,
  checkPermission('portfolio', 'create'),
  uploadProjectImage.single('cover_image'),
  async function (req, res, next) {
    try {
      const data = { ...req.body }
      if (req.file) data.cover_image = req.file.path
      const category = await ProjectCategory.create(data)
      res.status(201).json({ success: true, data: category })
    } catch (err) { next(err) }
  }
)

// PATCH /api/v1/portfolio/categories/:id
router.patch(
  '/categories/:id',
  protect,
  checkPermission('portfolio', 'update'),
  uploadProjectImage.single('cover_image'),
  async function (req, res, next) {
    try {
      const data = { ...req.body }
      if (req.file) data.cover_image = req.file.path
      const category = await ProjectCategory.findByIdAndUpdate(
        req.params.id, data, { new: true, runValidators: true }
      )
      if (!category) return res.status(404).json({ success: false, message: 'Category not found' })
      res.json({ success: true, data: category })
    } catch (err) { next(err) }
  }
)

// DELETE /api/v1/portfolio/categories/:id
router.delete(
  '/categories/:id',
  protect,
  checkPermission('portfolio', 'delete'),
  logAction('portfolio', 'delete_category'),
  async function (req, res, next) {
    try {
      await ProjectCategory.findByIdAndDelete(req.params.id)
      res.json({ success: true, message: 'Category deleted' })
    } catch (err) { next(err) }
  }
)

// ════════════════════════════════════════════════════════════════
//  PROJECTS
// ════════════════════════════════════════════════════════════════

// GET /api/v1/portfolio  — public (published only)
router.get('/', async function (req, res, next) {
  try {
    const { category, featured, page = 1, limit = 12 } = req.query
    const filter = { is_published: true }
    if (category) filter.category = category
    if (featured === 'true') filter.is_featured = true

    const projects = await Project.find(filter)
      .populate('category', 'name slug')
      .select('-meta_title -meta_description')
      .sort({ is_featured: -1, sort_order: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))

    const total = await Project.countDocuments(filter)
    res.json({ success: true, data: projects, total, page: Number(page) })
  } catch (err) { next(err) }
})

// GET /api/v1/portfolio/admin/all  — admin sees all
router.get(
  '/admin/all',
  protect,
  checkPermission('portfolio', 'read'),
  async function (req, res, next) {
    try {
      const { page = 1, limit = 20 } = req.query
      const projects = await Project.find()
        .populate('category', 'name slug')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit))
      const total = await Project.countDocuments()
      res.json({ success: true, data: projects, total })
    } catch (err) { next(err) }
  }
)

// GET /api/v1/portfolio/:slug  — public single project
router.get('/:slug', async function (req, res, next) {
  try {
    const project = await Project.findOne({
      slug: req.params.slug,
      is_published: true,
    }).populate('category', 'name slug')

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' })
    }
    Project.findByIdAndUpdate(project._id, { $inc: { views: 1 } }).exec()
    res.json({ success: true, data: project })
  } catch (err) { next(err) }
})

// POST /api/v1/portfolio  — admin creates project
router.post(
  '/',
  protect,
  checkPermission('portfolio', 'create'),
  uploadProjectImage.array('images', 30),
  logAction('portfolio', 'create'),
  async function (req, res, next) {
    try {
      const data = { ...req.body }

      // Coerce booleans (FormData sends them as strings)
      if (data.is_published !== undefined) data.is_published = data.is_published === 'true' || data.is_published === true
      if (data.is_featured !== undefined) data.is_featured = data.is_featured === 'true' || data.is_featured === true

      if (typeof data.tags === 'string') {
        try { data.tags = JSON.parse(data.tags) } catch (e) { data.tags = [] }
      }

      // Split files into images and videos
      if (req.files && req.files.length > 0) {
        const { images, videos } = splitMedia(req.files)
        data.images = images
        data.videos = videos
        // First image becomes thumbnail (NOT a video — videos can't be img src)
        if (images.length > 0) data.thumbnail = images[0]
        // First video becomes the main video (optional)
        if (videos.length > 0 && !data.video_url) data.video_url = videos[0]
      }

      const project = await Project.create(data)
      res.status(201).json({ success: true, data: project })
    } catch (err) { next(err) }
  }
)

// PATCH /api/v1/portfolio/:id  — admin updates project
router.patch(
  '/:id',
  protect,
  checkPermission('portfolio', 'update'),
  uploadProjectImage.array('images', 30),
  logAction('portfolio', 'update'),
  async function (req, res, next) {
    try {
      const data = { ...req.body }

      // Coerce booleans
      if (data.is_published !== undefined) data.is_published = data.is_published === 'true' || data.is_published === true
      if (data.is_featured !== undefined) data.is_featured = data.is_featured === 'true' || data.is_featured === true

      // Parse existing_images if sent (frontend tells us what to KEEP)
      let keptImages = []
      let keptVideos = []
      if (data.existing_images) {
        try {
          const kept = typeof data.existing_images === 'string'
            ? JSON.parse(data.existing_images)
            : data.existing_images
          // Split kept items into images vs videos
          kept.forEach(function (url) {
            const isVideo = /\.(mp4|webm|mov|avi)$/i.test(url) || url.includes('/video/upload/')
            if (isVideo) keptVideos.push(url)
            else keptImages.push(url)
          })
        } catch (e) { /* ignore parse error */ }
        delete data.existing_images
      }

      // Add newly uploaded files
      if (req.files && req.files.length > 0) {
        const { images: newImages, videos: newVideos } = splitMedia(req.files)
        data.images = [...keptImages, ...newImages]
        data.videos = [...keptVideos, ...newVideos]
        if (data.images.length > 0) data.thumbnail = data.images[0]
        if (data.videos.length > 0 && !data.video_url) data.video_url = data.videos[0]
      } else if (data.existing_images !== undefined || keptImages.length > 0 || keptVideos.length > 0) {
        // No new files but user managed existing images
        data.images = keptImages
        data.videos = keptVideos
        data.thumbnail = keptImages[0] || ''
      }

      const project = await Project.findByIdAndUpdate(
        req.params.id, data, { new: true, runValidators: true }
      )

      if (!project) {
        return res.status(404).json({ success: false, message: 'Project not found' })
      }

      res.json({ success: true, data: project })
    } catch (err) { next(err) }
  }
)

// DELETE /api/v1/portfolio/:id
router.delete(
  '/:id',
  protect,
  checkPermission('portfolio', 'delete'),
  logAction('portfolio', 'delete'),
  async function (req, res, next) {
    try {
      await Project.findByIdAndDelete(req.params.id)
      res.json({ success: true, message: 'Project deleted' })
    } catch (err) { next(err) }
  }
)

module.exports = router