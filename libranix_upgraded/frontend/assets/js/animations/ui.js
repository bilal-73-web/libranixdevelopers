/* ═══════════════════════════════════════════════════════════════
   LIBRANIX — animations/ui.js
   UI micro-interactions & component animations
   ─────────────────────────────────────────────────────────────
   • Hamburger menu animation
   • Navbar scroll behavior
   • Button hover (arrow slide + dual icon)
   • Magnetic buttons
   • Custom cursor
   • Card hover parallax
   • SVG line draw animations
   • Lottie-style SVG animations
═══════════════════════════════════════════════════════════════ */
'use strict';

/* ═══════════════════════════════
   NAVIGATION
════════════════════════════════ */
function initNav() {
  const nav  = document.getElementById('nav');
  if (!nav) return;

  let lastY  = 0;
  let ticking = false;

  function updateNav() {
    const y = window.scrollY;
    nav.classList.toggle('nav--scrolled', y > 50);
    nav.classList.toggle('nav--hidden',   y > lastY + 10 && y > 300);
    nav.classList.toggle('nav--visible',  y < lastY - 5  || y < 100);
    lastY = y;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateNav);
      ticking = true;
    }
  }, { passive: true });
}

/* ═══════════════════════════════
   HAMBURGER MENU
════════════════════════════════ */
function initMobileMenu() {
  const btn    = document.getElementById('nav-hamburger');
  const menu   = document.getElementById('mobile-menu');
  const links  = document.querySelectorAll('.mobile-nav-link');
  if (!btn || !menu) return;

  let open = false;

  /* Inject hamburger CSS */
  const style = document.createElement('style');
  style.textContent = `
    .nav-hamburger { position:relative; width:32px; height:24px; cursor:pointer;
      display:flex; flex-direction:column; justify-content:space-between; padding:0; background:none; border:none; }
    .nav-hamburger span { display:block; height:1.5px; background:var(--text); border-radius:2px;
      transition: transform 0.4s cubic-bezier(0.23,1,0.32,1), opacity 0.3s ease, width 0.3s ease;
      transform-origin: center; will-change: transform; }
    .nav-hamburger span:nth-child(2) { width:70%; }
    .nav-hamburger.open span:nth-child(1) { transform: translateY(11px) rotate(45deg); }
    .nav-hamburger.open span:nth-child(2) { opacity:0; transform: scaleX(0); }
    .nav-hamburger.open span:nth-child(3) { transform: translateY(-11px) rotate(-45deg); }

    .mobile-menu {
      position:fixed; inset:0; background:rgba(5,5,8,0.97);
      backdrop-filter:blur(20px); z-index:998;
      display:flex; align-items:center; justify-content:center;
      opacity:0; visibility:hidden; pointer-events:none;
      transition: opacity 0.4s ease, visibility 0.4s ease;
    }
    .mobile-menu.open { opacity:1; visibility:visible; pointer-events:all; }

    .mobile-menu-inner { text-align:center; display:flex; flex-direction:column; gap:8px; }
    .mobile-nav-link {
      font-family:var(--font-display); font-size:clamp(1.8rem,7vw,3rem); font-weight:700;
      color:var(--text-2); text-decoration:none; letter-spacing:-0.03em;
      opacity:0; transform:translateY(24px);
      transition: color 0.2s ease, opacity 0.5s ease, transform 0.5s cubic-bezier(0.23,1,0.32,1);
    }
    .mobile-menu.open .mobile-nav-link { opacity:1; transform:none; }
    .mobile-nav-link:hover { color:#fff; }
    .mobile-nav-link.mobile-cta { color:var(--blue); margin-top:16px; font-size:clamp(1.2rem,4vw,1.8rem); }
  `;
  document.head.appendChild(style);

  function toggleMenu() {
    open = !open;
    btn.classList.toggle('open', open);
    menu.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';

    /* Stagger link reveal */
    links.forEach((link, i) => {
      link.style.transitionDelay = open ? `${0.05 + i * 0.06}s` : '0s';
    });
  }

  btn.addEventListener('click', toggleMenu);

  /* Close on link click */
  links.forEach(link => link.addEventListener('click', () => {
    if (open) toggleMenu();
  }));

  /* Close on Escape */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && open) toggleMenu();
  });
}

/* ═══════════════════════════════
   BUTTON HOVER EFFECTS
════════════════════════════════ */
function initButtonEffects() {
  /* Arrow slide effect */
  const style = document.createElement('style');
  style.textContent = `
    .btn-arrow-hover {
      overflow:hidden; position:relative;
      display:inline-flex; align-items:center; gap:8px;
    }
    .btn-arrow-hover .arrow-icon {
      display:inline-flex; transition: transform 0.3s cubic-bezier(0.23,1,0.32,1);
    }
    .btn-arrow-hover:hover .arrow-icon { transform: translate(4px,-4px); }

    /* Dual icon slide — icon hides, replacement slides in */
    .btn-dual { position:relative; overflow:hidden; }
    .btn-dual .icon-default { transition: transform 0.35s cubic-bezier(0.23,1,0.32,1), opacity 0.3s ease; }
    .btn-dual .icon-hover   { position:absolute; inset:0; display:flex; align-items:center; justify-content:center;
      transform:translateY(100%); transition:transform 0.35s cubic-bezier(0.23,1,0.32,1); }
    .btn-dual:hover .icon-default { transform:translateY(-100%); opacity:0; }
    .btn-dual:hover .icon-hover   { transform:translateY(0); }
  `;
  document.head.appendChild(style);
}

/* ═══════════════════════════════
   MAGNETIC BUTTONS
════════════════════════════════ */
function initMagneticButtons() {
  if (window.innerWidth < 1024) return; /* desktop only */

  document.querySelectorAll('.magnetic-btn').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) * 0.35;
      const dy = (e.clientY - cy) * 0.35;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transition = 'transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)';
      btn.style.transform  = '';
      setTimeout(() => { btn.style.transition = ''; }, 500);
    });
  });
}

/* ═══════════════════════════════
   CUSTOM CURSOR
════════════════════════════════ */
function initCustomCursor() {
  const cursor = document.getElementById('cursor');
  const dot    = cursor?.querySelector('.cursor-dot');
  const ring   = cursor?.querySelector('.cursor-ring');
  if (!cursor || !dot || !ring) return;

  /* Hide on touch devices */
  if (window.matchMedia('(pointer: coarse)').matches) {
    cursor.style.display = 'none';
    document.body.style.cursor = 'auto';
    return;
  }

  let mx = -100, my = -100;
  let rx = -100, ry = -100;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left  = mx + 'px';
    dot.style.top   = my + 'px';
  });

  /* Smooth ring follow */
  function animRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animRing);
  }
  animRing();

  /* Hover state */
  const hoverEls = 'a, button, .magnetic-btn, [data-cursor="hover"]';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(hoverEls)) cursor.classList.add('is-hovered');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(hoverEls)) cursor.classList.remove('is-hovered');
  });

  /* Hide when off window */
  document.addEventListener('mouseleave', () => cursor.classList.add('hidden'));
  document.addEventListener('mouseenter', () => cursor.classList.remove('hidden'));
}

/* ═══════════════════════════════
   SVG LINE DRAW ANIMATIONS
════════════════════════════════ */
function initLineDrawAnimations() {
  const paths = document.querySelectorAll('[data-line-draw]');
  if (!paths.length) return;

  paths.forEach(path => {
    const len = path.getTotalLength?.() || 300;
    path.style.strokeDasharray  = len;
    path.style.strokeDashoffset = len;
    path.style.transition = `stroke-dashoffset 1.2s cubic-bezier(0.23,1,0.32,1)`;

    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          path.style.strokeDashoffset = '0';
          io.unobserve(path);
        }
      });
    }, { threshold: 0.3 });

    io.observe(path);
  });
}

/* ═══════════════════════════════
   CARD HOVER PARALLAX TILT
════════════════════════════════ */
function initCardTilt() {
  if (window.innerWidth < 768) return;

  document.querySelectorAll('[data-tilt]').forEach(card => {
    const MAX = parseFloat(card.dataset.tilt || '8');

    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `perspective(600px) rotateY(${x * MAX}deg) rotateX(${-y * MAX}deg) scale(1.02)`;
      card.style.transition = 'transform 0.1s ease';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.23,1,0.32,1)';
    });
  });
}

/* ═══════════════════════════════
   PAGE LOADER
════════════════════════════════ */
function initPageLoader() {
  const loader = document.getElementById('page-loader');
  const bar    = document.getElementById('loader-bar');
  const ctr    = document.getElementById('loader-counter');
  if (!loader) return;

  let p = 0;
  const t = setInterval(() => {
    p += Math.random() * 22 + 10;
    if (p >= 100) {
      p = 100;
      clearInterval(t);
      setTimeout(() => {
        loader.classList.add('loaded');
        document.body.classList.add('ready');
      }, 250);
    }
    if (bar) bar.style.width = p + '%';
    if (ctr) ctr.textContent = Math.floor(p) + '%';
  }, 55);
}

/* ═══════════════════════════════
   TESTIMONIALS SLIDER
════════════════════════════════ */
function initTestimonialsSlider() {
  const track = document.getElementById('testimonials-track');
  const prev  = document.getElementById('tprev');
  const next  = document.getElementById('tnext');
  const dotsC = document.getElementById('testimonials-dots');
  if (!track) return;

  const cards = Array.from(track.children);
  let current = 0;

  function buildDots() {
    if (!dotsC) return;
    dotsC.innerHTML = '';
    cards.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'tdot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Slide ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsC.appendChild(dot);
    });
  }

  function goTo(idx) {
    current = (idx + cards.length) % cards.length;
    track.style.transition = 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)';
    track.style.transform  = `translateX(-${current * 100 / cards.length}%)`;
    dotsC?.querySelectorAll('.tdot').forEach((d, i) => d.classList.toggle('active', i === current));
  }

  buildDots();
  if (prev) prev.addEventListener('click', () => goTo(current - 1));
  if (next) next.addEventListener('click', () => goTo(current + 1));

  /* Auto-advance */
  let autoTimer = setInterval(() => goTo(current + 1), 5000);
  track.addEventListener('mouseenter', () => clearInterval(autoTimer));
  track.addEventListener('mouseleave', () => { autoTimer = setInterval(() => goTo(current + 1), 5000); });

  /* Touch swipe */
  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend',   e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) goTo(diff > 0 ? current + 1 : current - 1);
  });

  /* Export for dynamic reload */
  window.initTestimonialsSlider = () => { buildDots(); goTo(0); };
}

window.LX_UIAnimations = {
  initNav,
  initMobileMenu,
  initButtonEffects,
  initMagneticButtons,
  initCustomCursor,
  initLineDrawAnimations,
  initCardTilt,
  initPageLoader,
  initTestimonialsSlider
};
