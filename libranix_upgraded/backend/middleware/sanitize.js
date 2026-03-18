/* ═══════════════════════════════════════════════════════════════
   LIBRANIX — middleware/sanitize.js
   Input sanitization to prevent XSS and injection
═══════════════════════════════════════════════════════════════ */
'use strict';

/**
 * Recursively sanitize an object's string values.
 * Strips dangerous HTML tags and script injection attempts.
 */
function sanitizeValue(val) {
  if (typeof val !== 'string') return val;
  return val
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')          // strip HTML tags
    .replace(/javascript:/gi, '')     // strip js: protocol
    .replace(/on\w+\s*=/gi, '')       // strip inline event handlers
    .trim();
}

function sanitizeObject(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (Array.isArray(v)) {
      out[k] = v.map(i => typeof i === 'string' ? sanitizeValue(i) : sanitizeObject(i));
    } else if (typeof v === 'object' && v !== null) {
      out[k] = sanitizeObject(v);
    } else {
      out[k] = sanitizeValue(v);
    }
  }
  return out;
}

function sanitizeBody(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  next();
}

module.exports = { sanitizeBody, sanitizeValue };
