# Libranix v2.0 — Upgrade Guide

## 🗂 Project Structure

```
libranix_upgraded/
├── backend/                  ← Node.js + Express secure API
│   ├── server.js             ← Main server (helmet, CORS, rate limit)
│   ├── .env.example          ← Copy to .env and fill in secrets
│   ├── package.json
│   ├── middleware/
│   │   ├── auth.js           ← JWT via HTTP-only cookies
│   │   └── sanitize.js       ← XSS/injection sanitizer
│   ├── controllers/
│   │   └── db.js             ← JSONBin (server-side only)
│   └── routes/
│       ├── auth.js           ← Login / logout / me
│       ├── blogs.js          ← Full CRUD
│       ├── portfolio.js      ← Full CRUD
│       ├── reviews.js        ← Submit + approval flow
│       └── messages.js       ← Contact + project briefs
│
└── frontend/
    ├── admin/
    │   ├── login.html        ← New secure login (server-side JWT)
    │   └── dashboard.html    ← Dashboard with JWT guard
    └── assets/
        ├── css/
        │   └── responsive.css ← Complete responsive system
        └── js/
            ├── api.js         ← Secure frontend API client
            ├── main.js        ← Frontend orchestrator
            └── animations/
                ├── text.js    ← 7 text animation effects
                ├── scroll.js  ← Scroll reveals + Lenis + GSAP
                └── ui.js      ← Nav, cursor, modals, slider
```

---

## 🚀 Setup Instructions

### Step 1 — Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:

```env
PORT=3001
NODE_ENV=production
JWT_SECRET=<run: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))">
ADMIN_EMAIL=admin@libranix.com
ADMIN_PASSWORD_PLAIN=YourSecurePassword123!
JSONBIN_API_KEY=your_jsonbin_master_key
JSONBIN_BASE=https://api.jsonbin.io/v3/b
JSONBIN_BIN_BLOGS=your_blogs_bin_id
JSONBIN_BIN_PORTFOLIO=your_portfolio_bin_id
JSONBIN_BIN_REVIEWS=your_reviews_bin_id
JSONBIN_BIN_MESSAGES=your_messages_bin_id
ALLOWED_ORIGINS=https://libranix.com
```

```bash
node server.js
# or for production:
npm start
```

### Step 2 — Frontend Integration

**Replace in every HTML file:**

```html
<!-- OLD (insecure — REMOVE) -->
<script src="assets/js/config.js"></script>

<!-- NEW (secure) -->
<script src="assets/js/api.js"></script>
<script src="assets/js/animations/text.js"></script>
<script src="assets/js/animations/scroll.js"></script>
<script src="assets/js/animations/ui.js"></script>
<script src="assets/js/main.js" defer></script>
```

**Replace the CSS:**

```html
<!-- NEW responsive system -->
<link rel="stylesheet" href="assets/css/main.css">
<link rel="stylesheet" href="assets/css/responsive.css">
```

### Step 3 — Replace Admin Files

1. Copy `frontend/admin/login.html` → `admin/login.html` (replaces old one)
2. Copy `frontend/admin/dashboard.html` → `admin/dashboard.html`
3. Add `LX_API.adminGuard()` call to **every other admin page** at the top:

```html
<script>
// Add this to every admin/*.html except login.html
(async function() {
  try {
    const r = await fetch('/api/auth/me', { credentials: 'include' });
    if (!r.ok) throw new Error();
  } catch {
    window.location.href = 'login.html';
  }
})();
</script>
```

### Step 4 — Remove config.js

Delete or empty `assets/js/config.js` — it contains plaintext passwords and API keys.

**What to remove from config.js:**
- `admin.password` — now stored in `.env` only
- `jsonbin.apiKey` — now used by backend only
- All `jsonbin.bins` — now in `.env`

---

## 🔒 Security Changes Summary

| Before (v1) | After (v2) |
|---|---|
| Plaintext password in `config.js` | bcrypt-hashed password in `.env` |
| sessionStorage login (bypassable) | JWT in HTTP-only cookie (secure) |
| JSONBin API key exposed to browser | API key server-side only |
| Client calls JSONBin directly | All data via backend `/api/*` |
| No input sanitization | XSS/injection sanitizer middleware |
| No rate limiting | 10 login attempts / 15 min |
| No CORS policy | Strict CORS with allowed origins |

---

## 🎨 Animation Usage

### Text Effects

```html
<!-- Words slide up (on scroll) -->
<h2 data-text="words-up">Your heading text</h2>

<!-- Words slide from right -->
<h3 data-text="words-right">Another heading</h3>

<!-- 3D word rotate -->
<p data-text="words-rotate">Rotating text effect</p>

<!-- Letters cascade up -->
<span data-text="letters-up">Letters</span>

<!-- Random letter fade -->
<span data-text="letters-random">Random</span>

<!-- Scroll scrub (GSAP required) -->
<p data-text="scrub">This reveals as you scroll</p>
```

### Scroll Reveals

```html
<!-- Basic reveal -->
<div class="reveal-up">Fades up on scroll</div>
<div class="reveal-up" data-delay="0.15">With delay</div>
<div class="reveal-right">Slides from right</div>

<!-- Stagger children -->
<div data-stagger="0.08">
  <div>Card 1</div>
  <div>Card 2</div>
  <div>Card 3</div>
</div>
```

### Parallax

```html
<img data-parallax="0.3" src="...">         <!-- subtle -->
<div data-parallax="0.6">Background</div>   <!-- stronger -->
```

### Card Tilt (desktop)

```html
<div class="service-card" data-tilt="8">...</div>
```

### SVG Line Draw

```html
<svg>
  <path data-line-draw d="M 0 0 L 100 100" stroke="#38bdf8" fill="none"/>
</svg>
```

---

## 📱 Responsive Breakpoints

```css
/* Mobile-first base: 320px+ */
/* Tablet:    max-width 768px  */
/* Tablet LS: max-width 1024px */
/* Desktop:   1024px+          */
/* Large:     1280px+          */
```

### Performance on Mobile

- Three.js canvas: **disabled** on mobile
- Custom cursor: **disabled** on touch devices
- Magnetic buttons: **desktop only**
- Marquee animations: **paused** on mobile
- GSAP parallax: **desktop only**
- All animations respect `prefers-reduced-motion`

---

## 🌐 API Endpoints Reference

```
Public:
GET  /api/blogs              — all published blogs
GET  /api/blogs/:id          — single blog
GET  /api/portfolio          — all published projects
GET  /api/portfolio/:id      — single project
GET  /api/reviews            — approved reviews
POST /api/reviews            — submit review (pending)
POST /api/messages           — send contact/project message

Admin (JWT required):
POST /api/auth/login         — login
POST /api/auth/logout        — logout
GET  /api/auth/me            — verify session

POST   /api/blogs            — create blog
PUT    /api/blogs/:id        — update blog
DELETE /api/blogs/:id        — delete blog

POST   /api/portfolio        — create project
PUT    /api/portfolio/:id    — update project
DELETE /api/portfolio/:id    — delete project

GET    /api/reviews/admin/all       — all reviews
PUT    /api/reviews/:id/approve     — approve
PUT    /api/reviews/:id/reject      — reject
DELETE /api/reviews/:id             — delete

GET    /api/messages         — all messages
PUT    /api/messages/:id/read — mark read
DELETE /api/messages/:id     — delete
```

---

## 🚢 Deployment (Render / Railway / VPS)

1. Set all `.env` variables as environment variables in your host
2. Make sure `NODE_ENV=production`
3. Frontend can stay static (Netlify/Vercel/Cloudflare Pages)
4. Set `ALLOWED_ORIGINS=https://libranix.com` in backend env
5. Point API calls: if frontend and backend are on different domains,
   update `API_BASE` in `api.js` to your backend URL

---

*Libranix v2.0 — Built with security, performance, and craft.*
