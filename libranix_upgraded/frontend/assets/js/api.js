/* ═══════════════════════════════════════════════════════════════
   LIBRANIX v2.0 — api.js
   Secure frontend API client
   ─────────────────────────────────────────────────────────────
   All data requests go through the backend API.
   NO secrets, API keys, or credentials in this file.
   Auth uses HTTP-only cookies (managed by browser automatically).
═══════════════════════════════════════════════════════════════ */
'use strict';

const API_BASE = window.location.hostname === 'localhost'
  ? 'http://localhost:3001/api'
  : '/api';

/* ══════════════════════════════════════════════════════════════
   CORE FETCH WRAPPER
══════════════════════════════════════════════════════════════ */
async function apiFetch(path, options = {}) {
  const url = API_BASE + path;
  const config = {
    credentials: 'include',   // sends HTTP-only cookie automatically
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  const res = await fetch(url, config);
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.error || `API error ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

/* ══════════════════════════════════════════════════════════════
   PUBLIC API
══════════════════════════════════════════════════════════════ */

/* ── Blogs ── */
const Blogs = {
  getAll: ()      => apiFetch('/blogs'),
  getOne: (id)    => apiFetch(`/blogs/${id}`)
};

/* ── Portfolio ── */
const Portfolio = {
  getAll: ()      => apiFetch('/portfolio'),
  getOne: (id)    => apiFetch(`/portfolio/${id}`)
};

/* ── Reviews ── */
const Reviews = {
  getAll: ()         => apiFetch('/reviews'),
  submit: (review)   => apiFetch('/reviews', { method: 'POST', body: review })
};

/* ── Messages ── */
const Messages = {
  send: (msg)  => apiFetch('/messages', { method: 'POST', body: msg })
};

/* ══════════════════════════════════════════════════════════════
   ADMIN API (requires cookie auth — backend enforces it)
══════════════════════════════════════════════════════════════ */

const Auth = {
  login:  (email, password) => apiFetch('/auth/login',  { method: 'POST', body: { email, password } }),
  logout: ()                => apiFetch('/auth/logout', { method: 'POST' }),
  me:     ()                => apiFetch('/auth/me')
};

const AdminBlogs = {
  getAll:  ()           => apiFetch('/blogs?_admin=1'),
  create:  (data)       => apiFetch('/blogs',      { method: 'POST',   body: data }),
  update:  (id, data)   => apiFetch(`/blogs/${id}`,{ method: 'PUT',    body: data }),
  delete:  (id)         => apiFetch(`/blogs/${id}`,{ method: 'DELETE' })
};

const AdminPortfolio = {
  getAll:  ()           => apiFetch('/portfolio'),
  create:  (data)       => apiFetch('/portfolio',       { method: 'POST',   body: data }),
  update:  (id, data)   => apiFetch(`/portfolio/${id}`, { method: 'PUT',    body: data }),
  delete:  (id)         => apiFetch(`/portfolio/${id}`, { method: 'DELETE' })
};

const AdminReviews = {
  getAll:   ()    => apiFetch('/reviews/admin/all'),
  approve:  (id)  => apiFetch(`/reviews/${id}/approve`, { method: 'PUT' }),
  reject:   (id)  => apiFetch(`/reviews/${id}/reject`,  { method: 'PUT' }),
  delete:   (id)  => apiFetch(`/reviews/${id}`,         { method: 'DELETE' })
};

const AdminMessages = {
  getAll:  ()    => apiFetch('/messages'),
  markRead:(id)  => apiFetch(`/messages/${id}/read`, { method: 'PUT' }),
  delete:  (id)  => apiFetch(`/messages/${id}`,      { method: 'DELETE' })
};

/* ══════════════════════════════════════════════════════════════
   ADMIN GUARD — checks session before rendering admin pages
══════════════════════════════════════════════════════════════ */
async function adminGuard() {
  try {
    await Auth.me();
    /* Authenticated — proceed */
  } catch (err) {
    /* Not authenticated — redirect */
    window.location.href = '/admin/login.html';
  }
}

/* ══════════════════════════════════════════════════════════════
   UTILITIES (kept from original, sanitized)
══════════════════════════════════════════════════════════════ */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  });
}

function slugify(str) {
  return (str || '').toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '').trim()
    .replace(/\s+/g, '-').replace(/-+/g, '-').slice(0, 60);
}

function showToast(msg, type = 'success') {
  const colors = { success: '#22d3a2', error: '#f87171', info: '#38bdf8' };
  const el = document.createElement('div');
  el.style.cssText = [
    'position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(20px)',
    `background:${colors[type] || colors.success}`,
    'color:#000;padding:12px 24px;border-radius:100px;font-size:.88rem;font-weight:700',
    'font-family:inherit;z-index:9999;opacity:0',
    'transition:all .35s cubic-bezier(.23,1,.32,1);white-space:nowrap;max-width:90vw'
  ].join(';');
  el.textContent = msg;
  document.body.appendChild(el);
  requestAnimationFrame(() => {
    el.style.opacity = '1';
    el.style.transform = 'translateX(-50%) translateY(0)';
  });
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateX(-50%) translateY(20px)';
    setTimeout(() => el.remove(), 400);
  }, 3200);
}

/* ── Export global ── */
window.LX_API = {
  Blogs, Portfolio, Reviews, Messages,
  Auth, AdminBlogs, AdminPortfolio, AdminReviews, AdminMessages,
  adminGuard,
  escapeHtml, formatDate, slugify, showToast
};
