/* ═══════════════════════════════════════════════════════════════
   LIBRANIX — routes/reviews.js
═══════════════════════════════════════════════════════════════ */
'use strict';

const router          = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const { sanitizeBody }= require('../middleware/sanitize');
const db              = require('../controllers/db');

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/* Public: get approved reviews */
router.get('/', async (_req, res) => {
  try {
    const reviews = await db.getAll('reviews');
    res.json(reviews.filter(r => r.approved !== false));
  } catch { res.status(500).json({ error: 'Failed to fetch reviews.' }); }
});

/* Public: submit a review (pending approval) */
router.post('/', sanitizeBody, async (req, res) => {
  try {
    const { name, title, review, rating } = req.body;
    if (!name || !review) return res.status(400).json({ error: 'Name and review required.' });
    if (review.length > 2000) return res.status(400).json({ error: 'Review too long.' });
    const item = {
      id:       generateId(),
      name:     name.slice(0, 100),
      title:    (title || 'Client').slice(0, 100),
      review:   review.slice(0, 2000),
      rating:   Math.min(5, Math.max(1, parseInt(rating) || 5)),
      date:     new Date().toISOString().slice(0, 10),
      approved: false   // must be approved by admin
    };
    await db.appendItem('reviews', item);
    res.status(201).json({ ok: true, message: 'Review submitted. Pending approval.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit review.' });
  }
});

/* Admin: get all reviews (including pending) */
router.get('/admin/all', requireAuth, async (_req, res) => {
  try {
    const reviews = await db.getAll('reviews');
    res.json(reviews);
  } catch { res.status(500).json({ error: 'Failed to fetch reviews.' }); }
});

/* Admin: approve/reject */
router.put('/:id/approve', requireAuth, async (req, res) => {
  try {
    const updated = await db.updateItem('reviews', req.params.id, { approved: true });
    res.json(updated);
  } catch (err) {
    res.status(err.message.includes('not found') ? 404 : 500).json({ error: err.message });
  }
});

router.put('/:id/reject', requireAuth, async (req, res) => {
  try {
    const updated = await db.updateItem('reviews', req.params.id, { approved: false });
    res.json(updated);
  } catch (err) {
    res.status(err.message.includes('not found') ? 404 : 500).json({ error: err.message });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    await db.deleteItem('reviews', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(err.message.includes('not found') ? 404 : 500).json({ error: err.message });
  }
});

module.exports = router;
