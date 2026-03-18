/* ═══════════════════════════════════════════════════════════════
   LIBRANIX v2.0 — main.js
   Frontend orchestrator — ties all animation modules together
   ─────────────────────────────────────────────────────────────
   Load order:
   1. DOMContentLoaded → nav, menu, text effects, scroll reveals,
      counters, buttons, footer year, page transitions
   2. window.load → page loader, cursor, parallax, timeline,
      line-draw, Three.js canvas, Lenis, GSAP ScrollTrigger
═══════════════════════════════════════════════════════════════ */
'use strict';

/* ── Immediate: mark JS active ── */
document.documentElement.classList.add('js-loaded');

const IS_MOBILE  = () => window.innerWidth < 768;
const IS_REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ══════════════════════════════════════════════════════════════
   DOM READY
══════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {

  /* ── Navigation ── */
  LX_UIAnimations.initNav();
  LX_UIAnimations.initMobileMenu();
  LX_UIAnimations.initButtonEffects();

  /* ── Text animations ── */
  if (!IS_REDUCED) {
    LX_TextAnimations.init();
  } else {
    /* Reduced motion: instantly reveal hero words */
    document.querySelectorAll('.hero-headline .word').forEach(w => {
      w.style.opacity   = '1';
      w.style.transform = 'none';
    });
  }

  /* ── Hero badge + sub reveal ── */
  initHeroReveal();

  /* ── Scroll reveal system ── */
  LX_ScrollAnimations.init();
  LX_ScrollAnimations.initCounters();
  LX_ScrollAnimations.initReadingProgress();

  /* ── Testimonials slider ── */
  LX_UIAnimations.initTestimonialsSlider();

  /* ── Process steps ── */
  initProcessSteps();

  /* ── Magnetic buttons (desktop only) ── */
  if (!IS_MOBILE()) {
    LX_UIAnimations.initMagneticButtons();
  }

  /* ── Page transitions ── */
  initPageTransitions();

  /* ── Dynamic data from backend ── */
  loadPortfolioSection();
  loadTestimonialsSection();

  /* ── Footer year ── */
  const yr = document.getElementById('footer-year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ── Forms ── */
  initContactForms();
  initReviewForm();
  initStarPicker();

  /* ── Modals ── */
  initModals();
});

/* ══════════════════════════════════════════════════════════════
   FULL LOAD
══════════════════════════════════════════════════════════════ */
window.addEventListener('load', () => {
  LX_UIAnimations.initPageLoader();
  LX_UIAnimations.initLineDrawAnimations();
  LX_UIAnimations.initCardTilt();

  if (!IS_REDUCED && !IS_MOBILE()) {
    LX_UIAnimations.initCustomCursor();
  }

  if (!IS_REDUCED && !IS_MOBILE() && typeof THREE !== 'undefined') {
    initHeroCanvas();
    initCtaCanvas();
  }

  if (!IS_REDUCED && typeof Lenis !== 'undefined') {
    LX_ScrollAnimations.initLenis();
  }

  if (!IS_REDUCED && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    LX_ScrollAnimations.initGSAP();
  }

  /* Marquee rows scroll detection for pause-on-mobile */
  initMarquee();
});

/* ══════════════════════════════════════════════════════════════
   HERO REVEAL SEQUENCE
══════════════════════════════════════════════════════════════ */
function initHeroReveal() {
  const ITEMS = [
    { id: 'hero-badge',  delay: 500  },
    { id: 'hero-sub',    delay: 900  },
    { id: 'hero-pills',  delay: 1050 },
    { id: 'hero-btns',   delay: 1200 },
    { id: 'hero-scroll', delay: 1500 },
  ];

  ITEMS.forEach(({ id, delay }) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (IS_REDUCED) {
      el.style.opacity   = '1';
      el.style.transform = 'none';
      return;
    }
    el.style.transition = `opacity 0.7s ease, transform 0.7s cubic-bezier(0.23,1,0.32,1)`;
    setTimeout(() => {
      el.style.opacity   = '1';
      el.style.transform = 'translateY(0)';
    }, delay);
  });
}

/* ══════════════════════════════════════════════════════════════
   PROCESS STEPS
══════════════════════════════════════════════════════════════ */
function initProcessSteps() {
  const steps = document.querySelectorAll('.reveal-process');
  if (!steps.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const step = entry.target;
        const idx  = parseInt(step.dataset.step || '1') - 1;
        setTimeout(() => {
          step.style.transition = 'opacity 0.6s ease, transform 0.6s cubic-bezier(0.23,1,0.32,1)';
          step.style.opacity    = '1';
          step.style.transform  = 'none';
        }, idx * 120);
        io.unobserve(step);
      }
    });
  }, { threshold: 0.15 });

  steps.forEach(s => io.observe(s));
}

/* ══════════════════════════════════════════════════════════════
   THREE.JS HERO CANVAS
══════════════════════════════════════════════════════════════ */
function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 2;

  /* Particle geometry */
  const COUNT    = IS_MOBILE() ? 800 : 2000;
  const geometry = new THREE.BufferGeometry();
  const positions= new Float32Array(COUNT * 3);
  const colors   = new Float32Array(COUNT * 3);

  for (let i = 0; i < COUNT; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 6;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
    const isBlue = Math.random() > 0.5;
    colors[i * 3]     = isBlue ? 0.22 : 0.51;
    colors[i * 3 + 1] = isBlue ? 0.74 : 0.55;
    colors[i * 3 + 2] = isBlue ? 0.97 : 0.97;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color',    new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.012, vertexColors: true, transparent: true, opacity: 0.6,
    sizeAttenuation: true
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  let raf;
  function animate() {
    raf = requestAnimationFrame(animate);
    points.rotation.x += 0.0002;
    points.rotation.y += 0.0003;
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }, { passive: true });

  /* Clean up when section leaves viewport */
  const heroEl = document.getElementById('hero');
  if (heroEl) {
    const vio = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) cancelAnimationFrame(raf);
      else animate();
    });
    vio.observe(heroEl);
  }
}

function initCtaCanvas() {
  const canvas = document.getElementById('cta-canvas');
  if (!canvas || typeof THREE === 'undefined') return;
  /* Reuse simpler version for CTA */
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setPixelRatio(1);
  renderer.setSize(canvas.parentElement.clientWidth, canvas.parentElement.clientHeight);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, canvas.parentElement.clientWidth / canvas.parentElement.clientHeight, 0.1, 50);
  camera.position.z = 3;

  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(600 * 3);
  for (let i = 0; i < 600; i++) {
    pos[i*3]   = (Math.random()-0.5)*8;
    pos[i*3+1] = (Math.random()-0.5)*4;
    pos[i*3+2] = (Math.random()-0.5)*4;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ size: 0.02, color: 0x38bdf8, transparent: true, opacity: 0.3 });
  scene.add(new THREE.Points(geo, mat));

  (function loop() { requestAnimationFrame(loop); scene.children[0].rotation.y+=0.0005; renderer.render(scene, camera); })();
}

/* ══════════════════════════════════════════════════════════════
   MARQUEE SCROLL INTERACTION
══════════════════════════════════════════════════════════════ */
function initMarquee() {
  /* Pause marquee completely on mobile to save CPU */
  if (IS_MOBILE()) {
    document.querySelectorAll('.pm-track, .marquee-track').forEach(t => {
      t.style.animationPlayState = 'paused';
    });
  }
}

/* ══════════════════════════════════════════════════════════════
   PAGE TRANSITIONS
══════════════════════════════════════════════════════════════ */
function initPageTransitions() {
  document.querySelectorAll('a[href]').forEach(a => {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto')
        || href.startsWith('tel') || href.startsWith('http')
        || a.target === '_blank' || href === 'javascript:void(0)') return;

    a.addEventListener('click', e => {
      const dest = a.href;
      e.preventDefault();
      document.body.style.transition = 'opacity 0.25s ease';
      document.body.style.opacity    = '0';
      setTimeout(() => { window.location.href = dest; }, 260);
    });
  });
}

/* ══════════════════════════════════════════════════════════════
   DYNAMIC PORTFOLIO SECTION
══════════════════════════════════════════════════════════════ */
async function loadPortfolioSection() {
  try {
    const projects = await LX_API.Portfolio.getAll();
    if (!projects.length) return;

    const grid = document.querySelector('.portfolio-grid');
    if (!grid) return;

    const display = projects.slice(0, 4);
    const grads = [
      'linear-gradient(135deg,#0c1a2e,#142d50)',
      'linear-gradient(135deg,#0e0c1e,#2a1d5c)',
      'linear-gradient(135deg,#0c1e1a,#133d30)',
      'linear-gradient(135deg,#1a0c1c,#3a1a44)'
    ];

    grid.innerHTML = display.map((p, i) => {
      const wide = (i === 0 || i === 3) ? ' portfolio-item--wide' : '';
      const tags = (p.tags || []).slice(0,3).map(t =>
        `<span>${LX_API.escapeHtml(t)}</span>`).join('');
      const imgStyle = p.image
        ? `background:url(${LX_API.escapeHtml(p.image)}) center/cover no-repeat`
        : `background:${grads[i % 4]}`;
      const ph = !p.image
        ? `<div class="portfolio-placeholder"><div class="pp-grid"></div><div class="pp-text">${LX_API.escapeHtml(p.category||'Project')}</div></div>` : '';

      return `<div class="portfolio-item${wide} reveal-up" data-delay="${i*0.1}" style="--i:${i}">
        <div class="portfolio-item-inner">
          <div class="portfolio-img-wrap">
            <div class="portfolio-img" style="${imgStyle}">${ph}</div>
          </div>
          <div class="portfolio-info">
            <div class="portfolio-tags">${tags}</div>
            <h3>${LX_API.escapeHtml(p.title)}</h3>
            <p>${LX_API.escapeHtml(p.description||'')}</p>
            <a href="project/project.html?id=${LX_API.escapeHtml(p.id)}" class="portfolio-link">
              View Project <span>&#8599;</span>
            </a>
          </div>
        </div>
      </div>`;
    }).join('');

    /* Re-observe new items */
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const el = e.target;
          const delay = parseFloat(el.dataset.delay || '0') * 1000;
          setTimeout(() => el.classList.add('revealed'), delay);
          io.unobserve(el);
        }
      });
    }, { threshold: 0.08 });
    grid.querySelectorAll('.reveal-up').forEach(el => io.observe(el));

  } catch (err) {
    console.log('[Portfolio] Load failed, showing marquee fallback');
  }
}

/* ══════════════════════════════════════════════════════════════
   DYNAMIC TESTIMONIALS
══════════════════════════════════════════════════════════════ */
async function loadTestimonialsSection() {
  try {
    const reviews = await LX_API.Reviews.getAll();
    if (!reviews.length) return;

    const track = document.getElementById('testimonials-track');
    if (!track) return;

    const colors = [
      'linear-gradient(135deg,#38bdf8,#818cf8)',
      'linear-gradient(135deg,#a78bfa,#38bdf8)',
      'linear-gradient(135deg,#34d399,#38bdf8)',
      'linear-gradient(135deg,#f472b6,#818cf8)',
      'linear-gradient(135deg,#fbbf24,#f87171)'
    ];

    track.innerHTML = reviews.map((r, i) => {
      const stars = '★'.repeat(r.rating || 5) + '☆'.repeat(5 - (r.rating || 5));
      return `<div class="testimonial-card">
        <div class="testimonial-stars">${stars}</div>
        <p class="testimonial-quote">&ldquo;${LX_API.escapeHtml(r.review)}&rdquo;</p>
        <div class="testimonial-author">
          <div class="author-avatar" style="background:${colors[i%5]}">
            ${LX_API.escapeHtml((r.name||'C')[0].toUpperCase())}
          </div>
          <div class="author-info">
            <div class="author-name">${LX_API.escapeHtml(r.name||'Client')}</div>
            <div class="author-title">${LX_API.escapeHtml(r.title||'Client')}</div>
          </div>
        </div>
      </div>`;
    }).join('');

    LX_UIAnimations.initTestimonialsSlider();
  } catch {
    /* Use static HTML fallback */
  }
}

/* ══════════════════════════════════════════════════════════════
   MODALS
══════════════════════════════════════════════════════════════ */
function initModals() {
  window.openModal = function(id) {
    document.getElementById('lx-overlay')?.classList.add('open');
    document.getElementById(id)?.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  window.closeAllModals = function() {
    document.getElementById('lx-overlay')?.classList.remove('open');
    document.querySelectorAll('.lx-modal').forEach(m => m.classList.remove('open'));
    document.body.style.overflow = '';
  };

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') window.closeAllModals();
  });
}

/* ══════════════════════════════════════════════════════════════
   CONTACT FORMS (use backend API instead of Formspree)
══════════════════════════════════════════════════════════════ */
function initContactForms() {
  /* Message form */
  const msgForm = document.getElementById('msg-form');
  if (msgForm) {
    msgForm.addEventListener('submit', async e => {
      e.preventDefault();
      const fd   = new FormData(msgForm);
      const btn  = msgForm.querySelector('[type=submit]');
      const succ = document.getElementById('msg-success');
      const err  = document.getElementById('msg-error');
      btn.disabled = true;
      btn.querySelector('span').textContent = 'Sending…';
      try {
        await LX_API.Messages.send({
          type:    'message',
          name:    fd.get('name'),
          email:   fd.get('email'),
          subject: fd.get('subject'),
          message: fd.get('message')
        });
        succ.style.display = 'block';
        if (err) err.style.display = 'none';
        msgForm.reset();
        setTimeout(() => { succ.style.display='none'; window.closeAllModals(); }, 3500);
      } catch {
        if (err) err.style.display = 'block';
      }
      btn.disabled = false;
      btn.querySelector('span').textContent = 'Send Message';
    });
  }

  /* Project form */
  const projForm = document.getElementById('project-form');
  if (projForm) {
    projForm.addEventListener('submit', async e => {
      e.preventDefault();
      const fd   = new FormData(projForm);
      const btn  = projForm.querySelector('[type=submit]');
      const succ = document.getElementById('proj-success');
      const err  = document.getElementById('proj-error');
      btn.disabled = true;
      btn.querySelector('span').textContent = 'Sending…';
      const features = Array.from(projForm.querySelectorAll('input[name="features"]:checked'))
        .map(cb => cb.value);
      try {
        await LX_API.Messages.send({
          type:         'project',
          name:         fd.get('name'),
          email:        fd.get('email'),
          phone:        fd.get('phone'),
          company:      fd.get('company'),
          website_type: fd.get('website_type'),
          budget:       fd.get('budget'),
          timeline:     fd.get('timeline'),
          has_design:   fd.get('has_design'),
          references:   fd.get('references'),
          message:      fd.get('description'),
          description:  fd.get('description'),
          features
        });
        succ.style.display = 'block';
        if (err) err.style.display = 'none';
        projForm.reset();
        setTimeout(() => { succ.style.display='none'; window.closeAllModals(); }, 3500);
      } catch {
        if (err) err.style.display = 'block';
      }
      btn.disabled = false;
      btn.querySelector('span').textContent = 'Submit Project Brief';
    });
  }
}

/* ══════════════════════════════════════════════════════════════
   REVIEW FORM
══════════════════════════════════════════════════════════════ */
function initReviewForm() {
  const form = document.getElementById('review-form');
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn  = document.getElementById('rv-submit');
    const succ = document.getElementById('rv-success');
    const err  = document.getElementById('rv-error');
    const name = document.getElementById('rv-name')?.value.trim();
    const title= document.getElementById('rv-title')?.value.trim();
    const rev  = document.getElementById('rv-review')?.value.trim();
    const rating = parseInt(document.getElementById('rv-rating')?.value || '5');

    if (!name || !rev) { if (err) err.style.display='block'; return; }

    btn.disabled = true;
    btn.querySelector('span').textContent = 'Submitting…';
    try {
      await LX_API.Reviews.submit({ name, title, review: rev, rating });
      if (succ) succ.style.display = 'block';
      if (err)  err.style.display  = 'none';
      form.reset();
      document.querySelectorAll('.star').forEach(s => s.classList.add('active'));
      setTimeout(() => { if (succ) succ.style.display='none'; window.closeAllModals(); }, 3500);
    } catch {
      if (err) err.style.display = 'block';
    }
    btn.disabled = false;
    btn.querySelector('span').textContent = 'Submit Review';
  });
}

/* ══════════════════════════════════════════════════════════════
   STAR PICKER
══════════════════════════════════════════════════════════════ */
function initStarPicker() {
  let starRating = 5;
  const stars = document.querySelectorAll('.star');
  const ratingInput = document.getElementById('rv-rating');

  stars.forEach(star => {
    star.addEventListener('click', () => {
      starRating = parseInt(star.dataset.val);
      if (ratingInput) ratingInput.value = starRating;
      stars.forEach(s => s.classList.toggle('active', parseInt(s.dataset.val) <= starRating));
    });
    star.addEventListener('mouseover', () => {
      const hv = parseInt(star.dataset.val);
      stars.forEach(s => s.classList.toggle('active', parseInt(s.dataset.val) <= hv));
    });
    star.addEventListener('mouseout', () => {
      stars.forEach(s => s.classList.toggle('active', parseInt(s.dataset.val) <= starRating));
    });
  });

  /* Default 5 stars */
  stars.forEach(s => s.classList.add('active'));
}
