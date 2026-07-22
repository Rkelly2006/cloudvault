/**
 * Email service via nodemailer. In development we log instead of sending so
 * the dev loop doesn't depend on SMTP being configured.
 */
const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

let transporter;
function getTransporter() {
  if (transporter) return transporter;
  if (!process.env.SMTP_HOST) {
    logger.warn('SMTP not configured — emails will be logged, not sent.');
    transporter = {
      sendMail: async (opts) => {
        logger.info(`[EMAIL] to=${opts.to} subject="${opts.subject}"`);
        logger.debug(opts.text || opts.html || '');
        return { messageId: 'dev-' + Date.now() };
      },
    };
    return transporter;
  }
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transporter;
}

async function sendEmail({ to, subject, html, text }) {
  const t = getTransporter();
  return t.sendMail({
    from: process.env.SMTP_FROM || 'Cloud Storage <no-reply@cloud-storage.dev>',
    to,
    subject,
    text,
    html,
  });
}

async function sendPasswordResetEmail(user, resetUrl) {
  return sendEmail({
    to: user.email,
    subject: 'Reset your password',
    html: `
      <div style="font-family:Inter,system-ui,sans-serif;max-width:540px;margin:auto">
        <h2>Hi ${user.name},</h2>
        <p>We received a request to reset your password. Click the link below to set a new one. The link is valid for 15 minutes.</p>
        <p><a href="${resetUrl}" style="background:#6366f1;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;display:inline-block">Reset password</a></p>
        <p>If you didn't request this, you can safely ignore this email.</p>
      </div>
    `,
    text: `Reset your password: ${resetUrl}`,
  });
}

async function sendShareEmail(toEmail, sharerName, fileName, link) {
  return sendEmail({
    to: toEmail,
    subject: `${sharerName} shared "${fileName}" with you`,
    html: `
      <div style="font-family:Inter,system-ui,sans-serif;max-width:540px;margin:auto">
        <p><strong>${sharerName}</strong> shared <strong>${fileName}</strong> with you.</p>
        <p><a href="${link}" style="background:#6366f1;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;display:inline-block">Open file</a></p>
      </div>
    `,
  });
}

module.exports = { sendEmail, sendPasswordResetEmail, sendShareEmail };
