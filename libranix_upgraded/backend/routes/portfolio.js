/* ═══════════════════════════════════════════════════════════════
   LIBRANIX — routes/portfolio.js
═══════════════════════════════════════════════════════════════ */
'use strict';

const router          = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const { sanitizeBody }= require('../middleware/sanitize');
const db              = require('../controllers/db');

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

router.get('/', async (_req, res) => {
  try {
    const items = await db.getAll('portfolio');
    res.json(items.filter(p => p.status !== 'draft'));
  } catch { res.status(500).json({ error: 'Failed to fetch portfolio.' }); }
});

router.get('/:id', async (req, res) => {
  try {
    const items = await db.getAll('portfolio');
    const item = items.find(p => p.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Project not found.' });
    res.json(item);
  } catch { res.status(500).json({ error: 'Failed to fetch project.' }); }
});

router.post('/', requireAuth, sanitizeBody, async (req, res) => {
  try {
    const { title, description, details, category, image, link, client, tags, status } = req.body;
    if (!title) return res.status(400).json({ error: 'Title required.' });
    const project = {
      id:          generateId(),
      title:       title.slice(0, 200),
      description: (description || '').slice(0, 1000),
      details:     (details || '').slice(0, 10000),
      category:    category || 'Other',
      image:       (image || '').slice(0, 500),
      link:        (link || '').slice(0, 500),
      client:      (client || '').slice(0, 200),
      tags:        Array.isArray(tags) ? tags.slice(0, 10) : [],
      date:        new Date().toISOString().slice(0, 10),
      status:      ['published', 'draft'].includes(status) ? status : 'published'
    };
    await db.appendItem('portfolio', project);
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create project.' });
  }
});

router.put('/:id', requireAuth, sanitizeBody, async (req, res) => {
  try {
    const allowed = ['title', 'description', 'details', 'category', 'image', 'link', 'client', 'tags', 'status'];
    const updates = {};
    for (const k of allowed) { if (req.body[k] !== undefined) updates[k] = req.body[k]; }
    const updated = await db.updateItem('portfolio', req.params.id, updates);
    res.json(updated);
  } catch (err) {
    res.status(err.message.includes('not found') ? 404 : 500).json({ error: err.message });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    await db.deleteItem('portfolio', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(err.message.includes('not found') ? 404 : 500).json({ error: err.message });
  }
});

module.exports = router;
