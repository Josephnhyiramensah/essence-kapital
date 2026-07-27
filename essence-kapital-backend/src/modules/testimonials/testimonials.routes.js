const express = require('express');
const router = express.Router();

const { protect } = require('../../middleware/auth');
const { checkPermission } = require('../../middleware/acl');
const { uploadImage } = require('../../middleware/upload');
const { logAction } = require('../../middleware/audit_log');
const Testimonial = require('./testimonials.model');

// GET /api/v1/testimonials  —  public, approved only
router.get('/', async function (req, res, next) {
  try {
    const { featured } = req.query;
    const filter = { is_approved: true };
    if (featured === 'true') filter.is_featured = true;

    const testimonials = await Testimonial.find(filter).sort({
      is_featured: -1,
      sort_order: 1,
      createdAt: -1,
    });

    res.json({ success: true, data: testimonials });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/testimonials/all  —  admin sees pending + approved
router.get(
  '/all',
  protect,
  checkPermission('testimonials', 'read'),
  async function (req, res, next) {
    try {
      const testimonials = await Testimonial.find().sort({ createdAt: -1 });
      res.json({ success: true, data: testimonials });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/v1/testimonials  —  public submits a testimonial
router.post(
  '/',
  uploadImage.single('client_photo'),
  async function (req, res, next) {
    try {
      const data = { ...req.body };
      if (req.file) data.client_photo = req.file.path;

      const testimonial = await Testimonial.create(data);
      res.status(201).json({
        success: true,
        message: 'Thank you! Your testimonial is under review.',
        data: testimonial,
      });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/v1/testimonials/:id/approve  —  admin approves
router.patch(
  '/:id/approve',
  protect,
  checkPermission('testimonials', 'approve'),
  logAction('testimonials', 'approve'),
  async function (req, res, next) {
    try {
      const testimonial = await Testimonial.findByIdAndUpdate(
        req.params.id,
        { is_approved: true },
        { new: true }
      );
      if (!testimonial) {
        return res.status(404).json({ success: false, message: 'Testimonial not found' });
      }
      res.json({ success: true, data: testimonial });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/v1/testimonials/:id  —  admin edits (feature, sort order)
router.patch(
  '/:id',
  protect,
  checkPermission('testimonials', 'approve'),
  async function (req, res, next) {
    try {
      const testimonial = await Testimonial.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
      );
      res.json({ success: true, data: testimonial });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/v1/testimonials/:id
router.delete(
  '/:id',
  protect,
  checkPermission('testimonials', 'delete'),
  logAction('testimonials', 'delete'),
  async function (req, res, next) {
    try {
      await Testimonial.findByIdAndDelete(req.params.id);
      res.json({ success: true, message: 'Testimonial deleted' });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;