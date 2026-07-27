const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');

const { protect } = require('../../middleware/auth');
const { checkPermission } = require('../../middleware/acl');
const { logAction } = require('../../middleware/audit_log');
const Invoice = require('./invoices.model');

// GET /api/v1/invoices  —  admin views all
router.get(
  '/',
  protect,
  checkPermission('invoices', 'read'),
  async function (req, res, next) {
    try {
      const invoices = await Invoice.find()
        .populate('generated_by', 'name')
        .sort({ createdAt: -1 });
      res.json({ success: true, data: invoices });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/v1/invoices  —  generate new invoice
router.post(
  '/',
  protect,
  checkPermission('invoices', 'generate'),
  logAction('invoices', 'generate'),
  async function (req, res, next) {
    try {
      const invoice = await Invoice.create({
        ...req.body,
        generated_by: req.user._id,
      });
      res.status(201).json({ success: true, data: invoice });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/invoices/:id/pdf  —  streams branded PDF to browser
router.get(
  '/:id/pdf',
  protect,
  checkPermission('invoices', 'generate'),
  async function (req, res, next) {
    try {
      const invoice = await Invoice.findById(req.params.id);
      if (!invoice) {
        return res.status(404).json({ success: false, message: 'Invoice not found' });
      }

      const doc = new PDFDocument({ margin: 50 });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `inline; filename="${invoice.invoice_number}.pdf"`
      );

      doc.pipe(res);

      // ── Header ────────────────────────────────────────────────
      doc
        .fontSize(22)
        .fillColor('#FF5500')
        .text('ESSENCE KAPITAL', 50, 50)
        .fontSize(10)
        .fillColor('#555')
        .text('Engineering & Aluminum Works', 50, 78)
        .text('Accra, Ghana', 50, 92);

      // Invoice title
      doc
        .fontSize(18)
        .fillColor('#222')
        .text('INVOICE', 400, 50, { align: 'right' })
        .fontSize(10)
        .fillColor('#555')
        .text(`# ${invoice.invoice_number}`, 400, 78, { align: 'right' })
        .text(`Date: ${new Date(invoice.createdAt).toLocaleDateString()}`, 400, 92, { align: 'right' });

      if (invoice.due_date) {
        doc.text(
          `Due: ${new Date(invoice.due_date).toLocaleDateString()}`,
          400, 106, { align: 'right' }
        );
      }

      // ── Client Info ───────────────────────────────────────────
      doc
        .moveDown(2)
        .fontSize(11)
        .fillColor('#222')
        .text('Billed To:', 50)
        .fontSize(10)
        .fillColor('#555')
        .text(invoice.client_name)
        .text(invoice.client_phone || '')
        .text(invoice.client_email || '')
        .text(invoice.client_address || '');

      // ── Items Table ───────────────────────────────────────────
      const tableTop = doc.y + 20;

      // Table header
      doc
        .fontSize(10)
        .fillColor('#FF5500')
        .text('Description', 50, tableTop)
        .text('Qty', 310, tableTop, { width: 60, align: 'right' })
        .text('Unit Price', 370, tableTop, { width: 80, align: 'right' })
        .text('Total', 450, tableTop, { width: 90, align: 'right' });

      doc
        .moveTo(50, tableTop + 15)
        .lineTo(540, tableTop + 15)
        .strokeColor('#FF5500')
        .stroke();

      // Table rows
      let y = tableTop + 25;
      invoice.items.forEach(function (item) {
        doc
          .fontSize(10)
          .fillColor('#222')
          .text(item.description, 50, y, { width: 250 })
          .text(item.quantity.toString(), 310, y, { width: 60, align: 'right' })
          .text(`${invoice.currency} ${item.unit_price.toFixed(2)}`, 370, y, { width: 80, align: 'right' })
          .text(`${invoice.currency} ${item.total.toFixed(2)}`, 450, y, { width: 90, align: 'right' });
        y += 20;
      });

      // ── Totals ────────────────────────────────────────────────
      doc
        .moveTo(350, y + 5)
        .lineTo(540, y + 5)
        .strokeColor('#ddd')
        .stroke();

      y += 15;
      doc.fontSize(10).fillColor('#555')
        .text('Subtotal:', 350, y, { width: 100 })
        .fillColor('#222')
        .text(`${invoice.currency} ${invoice.subtotal.toFixed(2)}`, 450, y, { width: 90, align: 'right' });

      if (invoice.tax_rate > 0) {
        y += 15;
        doc.fillColor('#555')
          .text(`Tax (${invoice.tax_rate}%):`, 350, y, { width: 100 })
          .fillColor('#222')
          .text(`${invoice.currency} ${invoice.tax_amount.toFixed(2)}`, 450, y, { width: 90, align: 'right' });
      }

      if (invoice.discount > 0) {
        y += 15;
        doc.fillColor('#555')
          .text('Discount:', 350, y, { width: 100 })
          .fillColor('#e63946')
          .text(`- ${invoice.currency} ${invoice.discount.toFixed(2)}`, 450, y, { width: 90, align: 'right' });
      }

      y += 20;
      doc
        .fontSize(12)
        .fillColor('#FF5500')
        .text('TOTAL:', 350, y, { width: 100 })
        .fillColor('#222')
        .text(`${invoice.currency} ${invoice.total.toFixed(2)}`, 450, y, { width: 90, align: 'right' });

      // ── Notes & Footer ────────────────────────────────────────
      if (invoice.notes) {
        doc.moveDown(2).fontSize(10).fillColor('#555').text(`Notes: ${invoice.notes}`, 50);
      }

      doc
        .moveDown(3)
        .fontSize(9)
        .fillColor('#aaa')
        .text('Thank you for choosing Essence Kapital Engineering & Aluminum Works.', {
          align: 'center',
        });

      doc.end();
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/v1/invoices/:id
router.patch(
  '/:id',
  protect,
  checkPermission('invoices', 'generate'),
  async function (req, res, next) {
    try {
      const invoice = await Invoice.findByIdAndUpdate(
        req.params.id, req.body, { new: true }
      );
      res.json({ success: true, data: invoice });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/v1/invoices/:id  —  superadmin only
router.delete(
  '/:id',
  protect,
  checkPermission('invoices', 'delete'),
  logAction('invoices', 'delete'),
  async function (req, res, next) {
    try {
      await Invoice.findByIdAndDelete(req.params.id);
      res.json({ success: true, message: 'Invoice deleted' });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;