const express = require('express');
const router = express.Router();

const cloudinary = require('../../config/cloudinary');
const MediaAsset = require('./media.model');
const { protect, authorize } = require('../../middleware/auth');
const { uploadMedia } = require('../../middleware/upload');

// POST /api/v1/media/upload  —  upload 1 or many files at once
router.post(
  '/upload',
  protect,
  authorize('staff', 'admin', 'superadmin'),
  uploadMedia.array('files', 20),
  async function (req, res, next) {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No files were uploaded',
        });
      }

      const assets = await MediaAsset.insertMany(
        req.files.map(function (f) {
          return {
            file_url: f.path,
            public_id: f.filename,
            type: f.mimetype.startsWith('video/') ? 'VIDEO' : 'IMAGE',
            folder: req.body.folder || 'general',
            uploaded_by: req.user._id,
          };
        })
      );

      res.status(201).json({
        success: true,
        count: assets.length,
        data: assets,
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/media  —  list media assets (with optional filters)
router.get(
  '/',
  protect,
  authorize('staff', 'admin', 'superadmin'),
  async function (req, res, next) {
    try {
      const { folder, type, page = 1, limit = 30 } = req.query;
      const filter = {};
      if (folder) filter.folder = folder;
      if (type) filter.type = type;

      const assets = await MediaAsset.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit));

      const total = await MediaAsset.countDocuments(filter);

      res.json({
        success: true,
        data: assets,
        total,
        page: Number(page),
      });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/v1/media/:id  —  removes from DB and from Cloudinary
router.delete(
  '/:id',
  protect,
  authorize('admin', 'superadmin'),
  async function (req, res, next) {
    try {
      const asset = await MediaAsset.findById(req.params.id);

      if (!asset) {
        return res.status(404).json({ success: false, message: 'Asset not found' });
      }

      // Delete from Cloudinary
      if (asset.public_id) {
        await cloudinary.uploader.destroy(asset.public_id, {
          resource_type: asset.type === 'VIDEO' ? 'video' : 'image',
        });
      }

      await asset.deleteOne();
      res.json({ success: true, message: 'Media deleted' });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;