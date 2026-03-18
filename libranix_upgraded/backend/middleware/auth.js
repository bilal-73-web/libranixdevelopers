/* ═══════════════════════════════════════════════════════════════
   LIBRANIX — middleware/auth.js
   JWT verification via HTTP-only cookies
═══════════════════════════════════════════════════════════════ */
'use strict';

const jwt = require('jsonwebtoken');

/**
 * requireAuth — protects admin routes.
 * Reads JWT from HTTP-only cookie (secure, not readable by JS).
 * Falls back to Authorization header for API clients.
 */
function requireAuth(req, res, next) {
  /* 1. Try cookie first (browser flow) */
  let token = req.cookies && req.cookies.lx_token;

  /* 2. Fallback: Authorization: Bearer <token> (API clients) */
  if (!token) {
    const authHeader = req.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7);
    }
  }

  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = payload;  // { email, iat, exp }
    next();
  } catch (err) {
    const msg = err.name === 'TokenExpiredError'
      ? 'Session expired. Please log in again.'
      : 'Invalid token.';
    res.status(401).json({ error: msg });
  }
}

module.exports = { requireAuth };
