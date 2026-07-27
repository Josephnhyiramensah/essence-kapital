const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../../middleware/auth');
const { uploadImage } = require('../../middleware/upload');
const CompanyProfile = require('./settings.model');

// GET /api/v1/settings  —  public (frontend reads this on every page load)
router.get('/', async function (req, res, next) {
  try {
    let profile = await CompanyProfile.findOne();
    if (!profile) {
      profile = await CompanyProfile.create({});
    }
    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/settings  —  admin and superadmin update settings
router.patch(
  '/',
  protect,
  authorize('admin', 'superadmin'),
  uploadImage.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'favicon', maxCount: 1 },
  ]),
  async function (req, res, next) {
    try {
      const data = { ...req.body };

      // Only superadmin can change max_team_members and maintenance_mode
      if (req.user.role !== 'superadmin') {
        delete data.max_team_members;
        delete data.maintenance_mode;
      }

      // Parse JSON strings from multipart form
      if (typeof data.phones === 'string') data.phones = JSON.parse(data.phones);
      if (typeof data.social_links === 'string') data.social_links = JSON.parse(data.social_links);
      if (typeof data.business_hours === 'string') data.business_hours = JSON.parse(data.business_hours);
      if (typeof data.announcement_banner === 'string') data.announcement_banner = JSON.parse(data.announcement_banner);

      // Handle logo and favicon uploads
      if (req.files && req.files.logo) data.logo_url = req.files.logo[0].path;
      if (req.files && req.files.favicon) data.favicon_url = req.files.favicon[0].path;

      let profile = await CompanyProfile.findOne();
      if (!profile) {
        profile = await CompanyProfile.create(data);
      } else {
        Object.assign(profile, data);
        await profile.save();
      }

      res.json({ success: true, data: profile });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;