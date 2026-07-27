const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: false, // Brevo uses STARTTLS on port 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Verify connection on startup
transporter.verify(function (error) {
  if (error) {
    console.error('❌  Email service error:', error.message);
  } else {
    console.log('✅  Email service ready (Brevo)');
  }
});

async function sendEmail(options) {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });
    console.log(`📧  Email sent to ${options.to}`);
  } catch (error) {
    console.error('❌  Email send failed:', error.message);
    // Never throw — email failure should never crash the app
  }
}

// ── Email Templates ───────────────────────────────────────────────────────────

function orderConfirmationTemplate(order) {
  return `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
    <body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif">
      <div style="max-width:600px;margin:40px auto;background:#ffffff;border-radius:8px;overflow:hidden">
        
        <!-- Header -->
        <div style="background:#FF5500;padding:30px 40px">
          <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:bold">ESSENCE KAPITAL</h1>
          <p style="margin:4px 0 0;color:#ffe0d0;font-size:13px">Engineering & Aluminum Works</p>
        </div>

        <!-- Body -->
        <div style="padding:40px">
          <h2 style="margin:0 0 8px;color:#222;font-size:20px">Order Confirmed ✅</h2>
          <p style="color:#555;margin:0 0 24px">
            Hello <strong>${order.customer_name}</strong>, thank you for your order. 
            We will contact you shortly to confirm delivery.
          </p>

          <!-- Order Details Box -->
          <div style="background:#f9f9f9;border-radius:6px;padding:20px;margin-bottom:24px">
            <table style="width:100%;border-collapse:collapse;font-size:14px">
              <tr>
                <td style="padding:8px 0;color:#888;width:140px">Order Number</td>
                <td style="padding:8px 0;color:#222;font-weight:bold">${order.order_number}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#888">Status</td>
                <td style="padding:8px 0">
                  <span style="background:#fff3e0;color:#FF5500;padding:3px 10px;border-radius:20px;font-size:12px;font-weight:bold">
                    ${order.status}
                  </span>
                </td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#888">Payment Method</td>
                <td style="padding:8px 0;color:#222">${order.payment_method}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#888">Phone</td>
                <td style="padding:8px 0;color:#222">${order.phone}</td>
              </tr>
              <tr style="border-top:2px solid #FF5500">
                <td style="padding:12px 0 8px;color:#222;font-weight:bold;font-size:16px">Total</td>
                <td style="padding:12px 0 8px;color:#FF5500;font-weight:bold;font-size:18px">
                  GHS ${Number(order.total).toFixed(2)}
                </td>
              </tr>
            </table>
          </div>

          <!-- Items -->
          ${order.items && order.items.length > 0 ? `
          <h3 style="color:#222;font-size:15px;margin:0 0 12px">Order Items</h3>
          <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:24px">
            <tr style="background:#f0f0f0">
              <th style="padding:8px;text-align:left;color:#555">Item</th>
              <th style="padding:8px;text-align:center;color:#555">Qty</th>
              <th style="padding:8px;text-align:right;color:#555">Price</th>
            </tr>
            ${order.items.map(function(item) {
              return `
              <tr style="border-bottom:1px solid #eee">
                <td style="padding:10px 8px;color:#222">${item.product_name}</td>
                <td style="padding:10px 8px;text-align:center;color:#555">${item.qty}</td>
                <td style="padding:10px 8px;text-align:right;color:#222">GHS ${Number(item.unit_price).toFixed(2)}</td>
              </tr>`;
            }).join('')}
          </table>` : ''}

          <p style="color:#555;font-size:14px;line-height:1.6">
            Our team will reach out to you on <strong>${order.phone}</strong> to confirm your order 
            and arrange delivery or pickup.
          </p>
        </div>

        <!-- Footer -->
        <div style="background:#f0f0f0;padding:20px 40px;text-align:center">
          <p style="margin:0;color:#888;font-size:12px">
            Essence Kapital Engineering & Aluminum Works<br/>
            📞 ${process.env.WHATSAPP_NUMBER ? '+' + process.env.WHATSAPP_NUMBER : ''} &nbsp;|&nbsp; 
            📧 info@essencekapital.com
          </p>
          <p style="margin:8px 0 0;color:#bbb;font-size:11px">
            This is an automated email. Please do not reply directly.
          </p>
        </div>

      </div>
    </body>
    </html>
  `;
}

function quoteRequestTemplate(quote) {
  return `
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif">
      <div style="max-width:600px;margin:40px auto;background:#ffffff;border-radius:8px;overflow:hidden">
        
        <div style="background:#FF5500;padding:30px 40px">
          <h1 style="margin:0;color:#ffffff;font-size:20px">New Quote Request 📋</h1>
          <p style="margin:4px 0 0;color:#ffe0d0;font-size:13px">Essence Kapital Admin Notification</p>
        </div>

        <div style="padding:40px">
          <div style="background:#f9f9f9;border-radius:6px;padding:20px">
            <table style="width:100%;border-collapse:collapse;font-size:14px">
              <tr>
                <td style="padding:8px 0;color:#888;width:120px">Name</td>
                <td style="padding:8px 0;color:#222;font-weight:bold">${quote.full_name}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#888">Phone</td>
                <td style="padding:8px 0;color:#222">${quote.phone}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#888">Email</td>
                <td style="padding:8px 0;color:#222">${quote.email || 'Not provided'}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#888">Service</td>
                <td style="padding:8px 0;color:#FF5500;font-weight:bold">${quote.service_type || 'Not specified'}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#888;vertical-align:top">Message</td>
                <td style="padding:8px 0;color:#222;line-height:1.6">${quote.message}</td>
              </tr>
            </table>
          </div>

          <div style="margin-top:24px;text-align:center">
            <a href="mailto:${quote.email || ''}" 
               style="background:#FF5500;color:#fff;padding:12px 28px;border-radius:6px;text-decoration:none;font-size:14px;font-weight:bold;display:inline-block">
              Reply to Customer
            </a>
          </div>
        </div>

      </div>
    </body>
    </html>
  `;
}

function projectStageUpdateTemplate(project, stage) {
  return `
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif">
      <div style="max-width:600px;margin:40px auto;background:#ffffff;border-radius:8px;overflow:hidden">
        
        <div style="background:#FF5500;padding:30px 40px">
          <h1 style="margin:0;color:#ffffff;font-size:20px">Project Update 🔨</h1>
          <p style="margin:4px 0 0;color:#ffe0d0;font-size:13px">Essence Kapital</p>
        </div>

        <div style="padding:40px">
          <p style="color:#555;font-size:15px">
            Hello <strong>${project.client_name}</strong>,
          </p>
          <p style="color:#555;font-size:14px;line-height:1.6">
            Great news! The <strong style="color:#FF5500">${stage.name}</strong> stage 
            of your project <strong>${project.project_title}</strong> has been completed.
          </p>

          <div style="background:#fff3e0;border-left:4px solid #FF5500;padding:16px 20px;margin:24px 0;border-radius:0 6px 6px 0">
            <p style="margin:0;font-size:13px;color:#888">Your Tracking Code</p>
            <p style="margin:4px 0 0;font-size:28px;font-weight:bold;color:#FF5500;letter-spacing:4px">
              ${project.tracking_code}
            </p>
          </div>

          <p style="color:#555;font-size:14px">
            Use your tracking code to check your full project progress anytime on our website.
          </p>
        </div>

        <div style="background:#f0f0f0;padding:20px 40px;text-align:center">
          <p style="margin:0;color:#888;font-size:12px">
            Essence Kapital Engineering & Aluminum Works<br/>
            📧 info@essencekapital.com
          </p>
        </div>

      </div>
    </body>
    </html>
  `;
}
function resetPasswordTemplate(name, resetUrl) {
  return `
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif">
      <div style="max-width:600px;margin:40px auto;background:#ffffff;border-radius:8px;overflow:hidden">

        <div style="background:#FF5500;padding:30px 40px">
          <h1 style="margin:0;color:#ffffff;font-size:22px">Reset Your Password</h1>
          <p style="margin:4px 0 0;color:#ffe0d0;font-size:13px">Essence Kapital</p>
        </div>

        <div style="padding:40px">
          <p style="color:#555;font-size:15px">Hello <strong>${name}</strong>,</p>
          <p style="color:#555;font-size:14px;line-height:1.6">
            We received a request to reset your password. Click the button below
            to choose a new one. This link expires in <strong>1 hour</strong>.
          </p>

          <div style="text-align:center;margin:32px 0">
            <a href="${resetUrl}"
               style="background:#FF5500;color:#fff;padding:14px 32px;border-radius:6px;text-decoration:none;font-size:15px;font-weight:bold;display:inline-block">
              Reset Password
            </a>
          </div>

          <p style="color:#999;font-size:13px;line-height:1.6">
            If you didn't request this, you can safely ignore this email —
            your password will remain unchanged.
          </p>
          <p style="color:#999;font-size:12px;word-break:break-all;margin-top:16px">
            Or paste this link into your browser: ${resetUrl}
          </p>
        </div>

        <div style="background:#f0f0f0;padding:20px 40px;text-align:center">
          <p style="margin:0;color:#888;font-size:12px">
            Essence Kapital Engineering & Aluminum Works<br/>
            📧 info@essencekapital.com
          </p>
        </div>

      </div>
    </body>
    </html>
  `;
}
function invoiceSentTemplate(invoice) {
  return `
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif">
      <div style="max-width:600px;margin:40px auto;background:#ffffff;border-radius:8px;overflow:hidden">
        
        <div style="background:#FF5500;padding:30px 40px">
          <h1 style="margin:0;color:#ffffff;font-size:20px">Invoice from Essence Kapital</h1>
        </div>

        <div style="padding:40px">
          <p style="color:#555">Hello <strong>${invoice.client_name}</strong>,</p>
          <p style="color:#555;font-size:14px;line-height:1.6">
            Please find your invoice <strong>${invoice.invoice_number}</strong> attached.
          </p>

          <div style="background:#f9f9f9;border-radius:6px;padding:20px;margin:24px 0">
            <table style="width:100%;border-collapse:collapse;font-size:14px">
              <tr>
                <td style="padding:6px 0;color:#888">Invoice Number</td>
                <td style="padding:6px 0;color:#222;font-weight:bold">${invoice.invoice_number}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;color:#888">Amount Due</td>
                <td style="padding:6px 0;color:#FF5500;font-weight:bold;font-size:18px">
                  GHS ${Number(invoice.total).toFixed(2)}
                </td>
              </tr>
              ${invoice.due_date ? `
              <tr>
                <td style="padding:6px 0;color:#888">Due Date</td>
                <td style="padding:6px 0;color:#222">${new Date(invoice.due_date).toLocaleDateString()}</td>
              </tr>` : ''}
            </table>
          </div>

          <p style="color:#555;font-size:14px">
            Please contact us if you have any questions about this invoice.
          </p>
        </div>

        <div style="background:#f0f0f0;padding:20px 40px;text-align:center">
          <p style="margin:0;color:#888;font-size:12px">
            Essence Kapital Engineering & Aluminum Works<br/>
            📧 info@essencekapital.com
          </p>
        </div>

      </div>
    </body>
    </html>
  `;
}

module.exports = {
  sendEmail,
  orderConfirmationTemplate,
  quoteRequestTemplate,
  projectStageUpdateTemplate,
  invoiceSentTemplate,
  resetPasswordTemplate,
};