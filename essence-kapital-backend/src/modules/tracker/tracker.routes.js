const express = require('express');
const router = express.Router();

const { protect } = require('../../middleware/auth');
const { checkPermission } = require('../../middleware/acl');
const { logAction } = require('../../middleware/audit_log');
const { uploadProjectImage } = require('../../middleware/upload');
const { sendEmail } = require('../../config/email');
const ProjectTracker = require('./tracker.model');

// GET /api/v1/tracker/track/:code  —  PUBLIC — client checks own project
router.get('/track/:code', async function (req, res, next) {
  try {
    const project = await ProjectTracker.findOne({
      tracking_code: req.params.code.toUpperCase(),
    }).select('-assigned_to -linked_order -linked_quote -notify_client');
    // We hide internal fields from public view

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'No project found with that tracking code',
      });
    }

    res.json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/tracker  —  admin sees all projects
router.get(
  '/',
  protect,
  checkPermission('tracker', 'read'),
  async function (req, res, next) {
    try {
      const { status, assigned_to, page = 1, limit = 20 } = req.query;
      const filter = {};
      if (status) filter.overall_status = status;
      if (assigned_to) filter.assigned_to = assigned_to;

      const projects = await ProjectTracker.find(filter)
        .populate('assigned_to', 'name email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit));

      const total = await ProjectTracker.countDocuments(filter);
      res.json({ success: true, data: projects, total });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/tracker/:id  —  admin views single project detail
router.get(
  '/:id',
  protect,
  checkPermission('tracker', 'read'),
  async function (req, res, next) {
    try {
      const project = await ProjectTracker.findById(req.params.id)
        .populate('assigned_to', 'name email')
        .populate('linked_order')
        .populate('linked_quote');

      if (!project) {
        return res.status(404).json({ success: false, message: 'Project not found' });
      }

      res.json({ success: true, data: project });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/v1/tracker  —  admin creates a new project tracker
router.post(
  '/',
  protect,
  checkPermission('tracker', 'create'),
  logAction('tracker', 'create'),
  async function (req, res, next) {
    try {
      // Default stages if none provided
      if (!req.body.stages || req.body.stages.length === 0) {
        req.body.stages = [
          { name: 'Quoted' },
          { name: 'Deposit Paid' },
          { name: 'Materials Sourced' },
          { name: 'Fabrication' },
          { name: 'Site Preparation' },
          { name: 'Installation' },
          { name: 'Final Inspection' },
          { name: 'Completed' },
        ];
      }

      const project = await ProjectTracker.create(req.body);

      // Email client their tracking code
      if (project.client_email) {
        sendEmail({
          to: project.client_email,
          subject: `Track Your Project — ${project.tracking_code} | Essence Kapital`,
          html: `
            <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:24px">
              <h2 style="color:#FF5500">Essence Kapital</h2>
              <p>Hello <strong>${project.client_name}</strong>,</p>
              <p>Your project <strong>${project.project_title}</strong> has been registered.</p>
              <p>Use the tracking code below to check your project progress at any time:</p>
              <div style="background:#f5f5f5;padding:16px;text-align:center;margin:20px 0;border-radius:8px">
                <h1 style="color:#FF5500;margin:0;letter-spacing:4px">${project.tracking_code}</h1>
              </div>
              <p style="color:#888;font-size:12px">Essence Kapital Engineering & Aluminum Works</p>
            </div>
          `,
        }).catch(function (e) { console.error('Email error:', e.message); });
      }

      res.status(201).json({ success: true, data: project });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/v1/tracker/:id/stage/:stageId  —  staff marks a stage complete
router.patch(
  '/:id/stage/:stageId',
  protect,
  checkPermission('tracker', 'update'),
  uploadProjectImage.array('media', 10),
  async function (req, res, next) {
    try {
      const project = await ProjectTracker.findById(req.params.id);
      if (!project) {
        return res.status(404).json({ success: false, message: 'Project not found' });
      }

      const stage = project.stages.id(req.params.stageId);
      if (!stage) {
        return res.status(404).json({ success: false, message: 'Stage not found' });
      }

      stage.is_completed = req.body.is_completed !== undefined
        ? req.body.is_completed
        : true;
      stage.completed_at = new Date();
      stage.completed_by = req.user._id;
      if (req.body.notes) stage.notes = req.body.notes;
      if (req.files && req.files.length > 0) {
        stage.media = req.files.map(function (f) { return f.path; });
      }

      // Check if all stages done — auto-update overall status
      const allDone = project.stages.every(function (s) { return s.is_completed; });
      if (allDone) project.overall_status = 'Completed';
      else project.overall_status = 'In Progress';

      await project.save();

      // Notify client by email when a stage is completed
      if (project.notify_client && project.client_email && stage.is_completed) {
        sendEmail({
          to: project.client_email,
          subject: `Project Update — ${stage.name} Completed | Essence Kapital`,
          html: `
            <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:24px">
              <h2 style="color:#FF5500">Project Update</h2>
              <p>Hello <strong>${project.client_name}</strong>,</p>
              <p>Stage <strong>${stage.name}</strong> on your project 
              <strong>${project.project_title}</strong> has been completed.</p>
              <p>Tracking code: <strong style="color:#FF5500">${project.tracking_code}</strong></p>
              <p style="color:#888;font-size:12px">Essence Kapital Engineering & Aluminum Works</p>
            </div>
          `,
        }).catch(function (e) { console.error('Email error:', e.message); });
      }

      res.json({ success: true, data: project });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/v1/tracker/:id  —  admin updates project details
router.patch(
  '/:id',
  protect,
  checkPermission('tracker', 'update'),
  logAction('tracker', 'update'),
  async function (req, res, next) {
    try {
      const project = await ProjectTracker.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );
      if (!project) {
        return res.status(404).json({ success: false, message: 'Project not found' });
      }
      res.json({ success: true, data: project });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/v1/tracker/:id
router.delete(
  '/:id',
  protect,
  checkPermission('tracker', 'delete'),
  logAction('tracker', 'delete'),
  async function (req, res, next) {
    try {
      await ProjectTracker.findByIdAndDelete(req.params.id);
      res.json({ success: true, message: 'Project tracker deleted' });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;