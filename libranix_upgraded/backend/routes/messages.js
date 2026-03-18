/* ═══════════════════════════════════════════════════════════════
   LIBRANIX — routes/messages.js
═══════════════════════════════════════════════════════════════ */
'use strict';

const router          = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const { sanitizeBody }= require('../middleware/sanitize');
const db              = require('../controllers/db');

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/* Public: submit contact/project message */
router.post('/', sanitizeBody, async (req, res) => {
  try {
    const { name, email, subject, message, type, phone, company,
            website_type, budget, timeline, description, features } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message required.' });
    }
    /* Basic email validation */
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Invalid email address.' });
    }

    const item = {
      id:           generateId(),
      type:         type || 'message',  // 'message' | 'project'
      name:         name.slice(0, 100),
      email:        email.slice(0, 200),
      subject:      (subject || '').slice(0, 200),
      message:      message.slice(0, 5000),
      /* Project-specific fields */
      phone:        (phone || '').slice(0, 50),
      company:      (company || '').slice(0, 200),
      website_type: (website_type || '').slice(0, 100),
      budget:       (budget || '').slice(0, 50),
      timeline:     (timeline || '').slice(0, 50),
      description:  (description || '').slice(0, 5000),
      features:     Array.isArray(features) ? features.slice(0, 20) : [],
      date:         new Date().toISOString(),
      read:         false
    };

    await db.appendItem('messages', item);
    res.status(201).json({ ok: true, message: 'Message sent successfully.' });
  } catch (err) {
    console.error('[Messages] Submit error:', err.message);
    res.status(500).json({ error: 'Failed to send message.' });
  }
});

/* Admin: get all messages */
router.get('/', requireAuth, async (_req, res) => {
  try {
    const messages = await db.getAll('messages');
    res.json(messages.slice().reverse()); // newest first
  } catch { res.status(500).json({ error: 'Failed to fetch messages.' }); }
});

/* Admin: mark as read */
router.put('/:id/read', requireAuth, async (req, res) => {
  try {
    const updated = await db.updateItem('messages', req.params.id, { read: true });
    res.json(updated);
  } catch (err) {
    res.status(err.message.includes('not found') ? 404 : 500).json({ error: err.message });
  }
});

/* Admin: delete */
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    await db.deleteItem('messages', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(err.message.includes('not found') ? 404 : 500).json({ error: err.message });
  }
});

module.exports = router;
