/* ═══════════════════════════════════════════════════════════════
   LIBRANIX — routes/auth.js
   POST /api/auth/login   — issue JWT in HTTP-only cookie
   POST /api/auth/logout  — clear cookie
   GET  /api/auth/me      — verify session
═══════════════════════════════════════════════════════════════ */
'use strict';

const router      = require('express').Router();
const bcrypt      = require('bcryptjs');
const jwt         = require('jsonwebtoken');
const { requireAuth } = require('../middleware/auth');

const COOKIE_OPTS = {
  httpOnly: true,               // JS cannot read — prevents XSS token theft
  secure:   process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge:   8 * 60 * 60 * 1000  // 8 hours
};

/* ── POST /api/auth/login ── */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    /* Basic validation */
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required.' });
    }

    /* Check against env credentials */
    if (email !== process.env.ADMIN_EMAIL) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    /* bcrypt compare — uses hash generated at server startup */
    const hash = process.env.ADMIN_PASSWORD_HASH;
    if (!hash) {
      return res.status(500).json({ error: 'Server not configured.' });
    }

    const valid = await bcrypt.compare(password, hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    /* Issue JWT */
    const token = jwt.sign(
      { email, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.cookie('lx_token', token, COOKIE_OPTS);
    res.json({ ok: true, email });

  } catch (err) {
    console.error('[Auth] Login error:', err.message);
    res.status(500).json({ error: 'Login failed.' });
  }
});

/* ── POST /api/auth/logout ── */
router.post('/logout', (_req, res) => {
  res.clearCookie('lx_token', { ...COOKIE_OPTS, maxAge: 0 });
  res.json({ ok: true });
});

/* ── GET /api/auth/me ── */
router.get('/me', requireAuth, (req, res) => {
  res.json({ ok: true, email: req.admin.email, role: req.admin.role });
});

module.exports = router;
