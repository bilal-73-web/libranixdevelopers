/* ═══════════════════════════════════════════════════════════════
   LIBRANIX — server.js  |  Secure Express Backend
   JWT auth · bcrypt · helmet · rate limiting · CORS
═══════════════════════════════════════════════════════════════ */
'use strict';

require('dotenv').config();
const express       = require('express');
const helmet        = require('helmet');
const cors          = require('cors');
const cookieParser  = require('cookie-parser');
const rateLimit     = require('express-rate-limit');
const bcrypt        = require('bcryptjs');
const jwt           = require('jsonwebtoken');

/* ── Routes ── */
const authRoutes      = require('./routes/auth');
const blogsRoutes     = require('./routes/blogs');
const portfolioRoutes = require('./routes/portfolio');
const reviewsRoutes   = require('./routes/reviews');
const messagesRoutes  = require('./routes/messages');

const app  = express();
const PORT = process.env.PORT || 3001;

/* ══════════════════════════════════════════════════════════════
   SECURITY MIDDLEWARE
══════════════════════════════════════════════════════════════ */

/* Helmet — sets secure HTTP headers */
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc:  ["'self'"],
      styleSrc:   ["'self'", "'unsafe-inline'"],
      imgSrc:     ["'self'", 'data:', 'https:'],
    }
  },
  hsts: { maxAge: 31536000, includeSubDomains: true }
}));

/* CORS */
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000')
  .split(',').map(o => o.trim());

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));

/* Body parsing */
app.use(express.json({ limit: '10kb' }));   // prevent large payload attacks
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

/* ══════════════════════════════════════════════════════════════
   RATE LIMITING
══════════════════════════════════════════════════════════════ */
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,                    // strict: only 10 login attempts per 15 min
  message: { error: 'Too many login attempts. Please wait 15 minutes.' }
});

const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 60
});

app.use(globalLimiter);
app.use('/api/auth', authLimiter);
app.use('/api', apiLimiter);

/* ══════════════════════════════════════════════════════════════
   REQUEST LOGGING (dev only)
══════════════════════════════════════════════════════════════ */
if (process.env.NODE_ENV === 'development') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

/* ══════════════════════════════════════════════════════════════
   ROUTES
══════════════════════════════════════════════════════════════ */
app.use('/api/auth',      authRoutes);
app.use('/api/blogs',     blogsRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/reviews',   reviewsRoutes);
app.use('/api/messages',  messagesRoutes);

/* Health check */
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', ts: new Date().toISOString(), version: '2.0.0' });
});

/* ══════════════════════════════════════════════════════════════
   ERROR HANDLER
══════════════════════════════════════════════════════════════ */
app.use((err, req, res, _next) => {
  console.error('[Error]', err.message);
  const status = err.status || err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production'
    ? 'An error occurred.'
    : err.message;
  res.status(status).json({ error: message });
});

/* 404 */
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

/* ══════════════════════════════════════════════════════════════
   STARTUP
══════════════════════════════════════════════════════════════ */
async function start() {
  /* Pre-hash admin password on boot if not already hashed */
  if (process.env.ADMIN_PASSWORD_PLAIN) {
    const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD_PLAIN, 12);
    process.env.ADMIN_PASSWORD_HASH = hash;
    console.log('[Auth] Admin password hashed at startup ✓');
  }

  app.listen(PORT, () => {
    console.log(`\n╔══════════════════════════════════════╗`);
    console.log(`║  Libranix API v2.0 running on :${PORT}  ║`);
    console.log(`║  ENV: ${(process.env.NODE_ENV || 'development').padEnd(28)}║`);
    console.log(`╚══════════════════════════════════════╝\n`);
  });
}

start().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
