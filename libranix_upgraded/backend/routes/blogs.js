/* ═══════════════════════════════════════════════════════════════
   LIBRANIX — routes/blogs.js
   GET  /api/blogs          — public: list published blogs
   GET  /api/blogs/:id      — public: single blog
   POST /api/blogs          — admin: create
   PUT  /api/blogs/:id      — admin: update
   DELETE /api/blogs/:id    — admin: delete
═══════════════════════════════════════════════════════════════ */
'use strict';

const router            = require('express').Router();
const { requireAuth }   = require('../middleware/auth');
const { sanitizeBody }  = require('../middleware/sanitize');
const db                = require('../controllers/db');

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function slugify(str) {
  return (str || '').toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '').trim()
    .replace(/\s+/g, '-').replace(/-+/g, '-').slice(0, 60);
}

/* ── GET /api/blogs ── */
router.get('/', async (_req, res) => {
  try {
    const blogs = await db.getAll('blogs');
    const published = blogs.filter(b => b.status !== 'draft');
    res.json(published);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch blogs.' });
  }
});

/* ── GET /api/blogs/:id ── */
router.get('/:id', async (req, res) => {
  try {
    const blogs = await db.getAll('blogs');
    const blog = blogs.find(b => b.id === req.params.id || b.slug === req.params.id);
    if (!blog || blog.status === 'draft') {
      return res.status(404).json({ error: 'Blog not found.' });
    }
    res.json(blog);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch blog.' });
  }
});

/* ── POST /api/blogs ── (admin) */
router.post('/', requireAuth, sanitizeBody, async (req, res) => {
  try {
    const { title, excerpt, content, category, tags, image, readTime, status } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content required.' });
    }
    const blog = {
      id:       generateId(),
      title:    title.slice(0, 200),
      slug:     slugify(title),
      excerpt:  (excerpt || '').slice(0, 500),
      content:  content.slice(0, 50000),
      category: category || 'Web Development',
      tags:     Array.isArray(tags) ? tags.slice(0, 10) : [],
      image:    (image || '').slice(0, 500),
      readTime: parseInt(readTime) || 5,
      date:     new Date().toISOString().slice(0, 10),
      author:   'Libranix',
      status:   ['published', 'draft'].includes(status) ? status : 'published'
    };
    await db.appendItem('blogs', blog);
    res.status(201).json(blog);
  } catch (err) {
    console.error('[Blogs] Create error:', err.message);
    res.status(500).json({ error: 'Failed to create blog.' });
  }
});

/* ── PUT /api/blogs/:id ── (admin) */
router.put('/:id', requireAuth, sanitizeBody, async (req, res) => {
  try {
    const allowed = ['title', 'excerpt', 'content', 'category', 'tags', 'image', 'readTime', 'status', 'slug'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const updated = await db.updateItem('blogs', req.params.id, updates);
    res.json(updated);
  } catch (err) {
    res.status(err.message.includes('not found') ? 404 : 500)
       .json({ error: err.message });
  }
});

/* ── DELETE /api/blogs/:id ── (admin) */
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    await db.deleteItem('blogs', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(err.message.includes('not found') ? 404 : 500)
       .json({ error: err.message });
  }
});

module.exports = router;
