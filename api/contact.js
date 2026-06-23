const nodemailer = require('nodemailer');
const crypto = require('node:crypto');

const PROGRAMS = new Set([
  'Play Group', 'Nursery', 'Pre-Primary 1', 'Pre-Primary 2', 'Day Care', 'After School Care'
]);
const requests = new Map();
const DEFAULT_RECIPIENT = 'dharanik514@gmail.com';

function clean(value, maxLength) {
  return String(value ?? '').trim().replace(/[\u0000-\u001F\u007F]/g, '').slice(0, maxLength);
}

function allowRequest(ip) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const history = (requests.get(ip) || []).filter(time => now - time < windowMs);
  if (history.length >= 5) return false;
  history.push(now);
  requests.set(ip, history);
  return true;
}

module.exports = async function handler(req, res) {
  const requestId = crypto.randomUUID().slice(0, 8);
  const startedAt = Date.now();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Request-Id', requestId);

  const fail = (status, code, message, error) => {
    const details = { requestId, code, status, durationMs: Date.now() - startedAt };
    if (error) Object.assign(details, {
      error: error.message,
      errorCode: error.code,
      command: error.command,
      responseCode: error.responseCode,
      stack: error.stack
    });
    console.error('[contact-api] Request failed', details);
    return res.status(status).json({ ok: false, code, message, requestId });
  };

  console.info('[contact-api] Request received', {
    requestId,
    method: req.method,
    contentType: req.headers['content-type']
  });

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return fail(405, 'METHOD_NOT_ALLOWED', 'Method not allowed. Use POST.');
  }
  if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
    return fail(415, 'INVALID_CONTENT_TYPE', 'Content type must be application/json.');
  }
  if (Number(req.headers['content-length'] || 0) > 12_000) {
    return fail(413, 'REQUEST_TOO_LARGE', 'Request is too large.');
  }

  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (origin) {
    try {
      if (new URL(origin).host !== host) return fail(403, 'ORIGIN_NOT_ALLOWED', 'Request origin is not allowed.');
    } catch {
      return fail(403, 'ORIGIN_NOT_ALLOWED', 'Request origin is not allowed.');
    }
  }

  const ip = clean(req.headers['x-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress || 'unknown', 80);
  if (!allowRequest(ip)) {
    return fail(429, 'RATE_LIMITED', 'Too many enquiries. Please wait a few minutes and try again.');
  }

  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
  } catch {
    return fail(400, 'INVALID_JSON', 'Invalid request data.');
  }

  if (clean(body.website, 100)) {
    console.warn('[contact-api] Honeypot submission ignored', { requestId });
    return res.status(200).json({ ok: true, requestId });
  }

  const data = {
    parentName: clean(body.parentName, 80),
    childName: clean(body.childName, 80),
    mobile: clean(body.mobile, 20),
    email: clean(body.email, 120).toLowerCase(),
    program: clean(body.program, 60),
    message: clean(body.message, 2000)
  };
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email);
  const phoneOk = /^\+?\d{7,15}$/.test(data.mobile.replace(/[\s().-]/g, ''));
  if (!data.parentName || !phoneOk || !emailOk || !PROGRAMS.has(data.program) || !data.message) {
    return fail(400, 'VALIDATION_FAILED', 'Please provide valid details in all required fields.');
  }

  const emailConfig = {
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_PORT || 465),
    secure: String(process.env.EMAIL_SECURE || 'true').toLowerCase() === 'true',
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
    from: process.env.EMAIL_FROM,
    to: process.env.CONTACT_TO_EMAIL || DEFAULT_RECIPIENT
  };
  const missing = [];
  if (!emailConfig.user) missing.push('EMAIL_USER');
  if (!emailConfig.pass) missing.push('EMAIL_APP_PASSWORD');
  if (missing.length) {
    return fail(503, 'EMAIL_NOT_CONFIGURED', `Email service is not configured. Missing: ${missing.join(', ')}.`);
  }

  try {
    const transporter = nodemailer.createTransport({
      host: emailConfig.host,
      port: emailConfig.port,
      secure: emailConfig.secure,
      auth: { user: emailConfig.user, pass: emailConfig.pass },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000
    });
    const info = await transporter.sendMail({
      from: emailConfig.from || `Happy Feet Website <${emailConfig.user}>`,
      to: emailConfig.to,
      replyTo: data.email,
      subject: `New Happy Feet enquiry: ${data.parentName} - ${data.program}`,
      text: emailText(data),
      html: emailHtml(data)
    });
    console.info('[contact-api] Email sent', {
      requestId,
      messageId: info.messageId,
      accepted: info.accepted,
      rejected: info.rejected,
      recipient: emailConfig.to
    });
  } catch (error) {
    const authFailure = error.code === 'EAUTH' || error.responseCode === 535;
    return fail(
      502,
      authFailure ? 'EMAIL_AUTH_FAILED' : 'EMAIL_SEND_FAILED',
      authFailure
        ? 'Email authentication failed. Check EMAIL_USER and EMAIL_APP_PASSWORD.'
        : `Email delivery failed${error.code ? ` (${error.code})` : ''}. Please try again.`,
      error
    );
  }

  const archivedToSheet = await archiveToGoogleSheet(data, requestId);
  console.info('[contact-api] Request completed', {
    requestId,
    durationMs: Date.now() - startedAt,
    archivedToSheet
  });
  return res.status(200).json({ ok: true, requestId, archivedToSheet });
};

async function archiveToGoogleSheet(data, requestId) {
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  const webhookSecret = process.env.GOOGLE_SHEETS_WEBHOOK_SECRET;
  if (!webhookUrl || !webhookSecret) {
    console.info('[contact-api] Google Sheets archive disabled', { requestId });
    return false;
  }
  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: webhookSecret, ...data, submittedAt: new Date().toISOString() }),
      redirect: 'follow',
      signal: AbortSignal.timeout(10_000)
    });
    const responseText = await response.text();
    let result = {};
    try { result = responseText ? JSON.parse(responseText) : {}; } catch { /* reported below */ }
    if (!response.ok || !result.ok) {
      throw new Error(result.message || `Google Sheets returned HTTP ${response.status}: ${responseText.slice(0, 200)}`);
    }
    console.info('[contact-api] Google Sheets archive succeeded', { requestId });
    return true;
  } catch (error) {
    console.error('[contact-api] Google Sheets archive failed; email was already sent', {
      requestId,
      error: error.message,
      stack: error.stack
    });
    return false;
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[character]);
}

function emailText(data) {
  return [
    'New enquiry from the Happy Feet website', '',
    `Parent name: ${data.parentName}`,
    `Child name: ${data.childName || 'Not provided'}`,
    `Mobile: ${data.mobile}`,
    `Email: ${data.email}`,
    `Program: ${data.program}`, '',
    'Message:', data.message
  ].join('\n');
}

function emailHtml(data) {
  const row = (label, value) => `<tr><th align="left" style="padding:6px 12px 6px 0">${label}</th><td style="padding:6px 0">${escapeHtml(value)}</td></tr>`;
  return `<h2>New Happy Feet website enquiry</h2><table>${row('Parent name', data.parentName)}${row('Child name', data.childName || 'Not provided')}${row('Mobile', data.mobile)}${row('Email', data.email)}${row('Program', data.program)}</table><h3>Message</h3><p style="white-space:pre-wrap">${escapeHtml(data.message)}</p>`;
}
