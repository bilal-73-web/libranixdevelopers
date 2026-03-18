/* ═══════════════════════════════════════════════════════════════
   LIBRANIX — animations/scroll.js
   Scroll-triggered animation system
   ─────────────────────────────────────────────────────────────
   • Viewport reveal (fade up, fade in, slide right)
   • Reset on scroll back
   • Stagger animations for grids/lists
   • GSAP ScrollTrigger parallax (if loaded)
   • Smooth scrolling via Lenis
═══════════════════════════════════════════════════════════════ */
'use strict';

/* ── CSS for scroll reveals ── */
function injectScrollCSS() {
  if (document.getElementById('scroll-anim-styles')) return;
  const s = document.createElement('style');
  s.id = 'scroll-anim-styles';
  s.textContent = `
    /* Base reveal state */
    .reveal-up,
    .reveal-fade,
    .reveal-right,
    .reveal-left,
    .reveal-scale,
    .reveal-stat,
    .reveal-process,
    .reveal-card {
      opacity: 0;
      will-change: transform, opacity;
    }

    .reveal-up      { transform: translateY(48px); }
    .reveal-fade    { transform: translateY(16px); }
    .reveal-right   { transform: translateX(-40px); }
    .reveal-left    { transform: translateX(40px); }
    .reveal-scale   { transform: scale(0.92); }
    .reveal-stat    { transform: translateY(32px); }
    .reveal-process { transform: translateX(-24px); }
    .reveal-card    { transform: translateY(40px) scale(0.97); }

    /* Revealed state */
    .reveal-up.revealed,
    .reveal-fade.revealed,
    .reveal-right.revealed,
    .reveal-left.revealed,
    .reveal-scale.revealed,
    .reveal-stat.revealed,
    .reveal-process.revealed,
    .reveal-card.revealed {
      opacity: 1;
      transform: none;
      transition: transform 0.75s cubic-bezier(0.23, 1, 0.32, 1),
                  opacity   0.65s ease;
    }

    /* Stagger parent */
    [data-stagger] > * {
      opacity: 0;
      transform: translateY(36px);
    }
    [data-stagger] > *.staggered {
      opacity: 1;
      transform: none;
      transition: transform 0.7s cubic-bezier(0.23, 1, 0.32, 1),
                  opacity   0.6s ease;
    }

    /* Reduced motion */
    @media (prefers-reduced-motion: reduce) {
      .reveal-up, .reveal-fade, .reveal-right, .reveal-left,
      .reveal-scale, .reveal-stat, .reveal-process, .reveal-card,
      [data-stagger] > * {
        opacity: 1 !important;
        transform: none !important;
        transition: none !important;
      }
    }

    /* Mobile: simplify */
    @media (max-width: 767px) {
      .reveal-right  { transform: translateY(32px); }
      .reveal-left   { transform: translateY(32px); }
      .reveal-process{ transform: translateY(24px); }
    }
  `;
  document.head.appendChild(s);
}

/* ── Intersection Observer config ── */
const REVEAL_IO_OPTIONS = {
  threshold: 0.1,
  rootMargin: '0px 0px -40px 0px'
};

const RESET_IO_OPTIONS = {
  threshold: 0,
  rootMargin: '100px 0px 0px 0px'
};

/* ── Main scroll reveal init ── */
function initScrollReveal() {
  injectScrollCSS();

  const IS_REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (IS_REDUCED) {
    /* Instantly reveal everything */
    document.querySelectorAll(
      '.reveal-up,.reveal-fade,.reveal-right,.reveal-left,.reveal-scale,.reveal-stat,.reveal-process,.reveal-card'
    ).forEach(el => {
      el.style.opacity   = '1';
      el.style.transform = 'none';
    });
    return;
  }

  const revealSelector = [
    '.reveal-up', '.reveal-fade', '.reveal-right', '.reveal-left',
    '.reveal-scale', '.reveal-stat', '.reveal-process', '.reveal-card'
  ].join(',');

  /* Reveal observer */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const el = entry.target;
      if (entry.isIntersecting) {
        const delay = parseFloat(el.dataset.delay || '0') * 1000;
        setTimeout(() => el.classList.add('revealed'), delay);
      }
    });
  }, REVEAL_IO_OPTIONS);

  document.querySelectorAll(revealSelector).forEach(el => revealIO.observe(el));

  /* ── Stagger grids ── */
  initStaggerGrids();
}

/* ── Stagger animation for grid children ── */
function initStaggerGrids() {
  document.querySelectorAll('[data-stagger]').forEach(parent => {
    const staggerDelay = parseFloat(parent.dataset.stagger || '0.08');
    const children = Array.from(parent.children);

    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          children.forEach((child, i) => {
            setTimeout(() => child.classList.add('staggered'), i * staggerDelay * 1000);
          });
          io.unobserve(parent);
        }
      });
    }, { threshold: 0.05 });

    io.observe(parent);
  });
}

/* ── Lenis smooth scrolling ── */
function initLenis() {
  if (typeof Lenis === 'undefined') return;

  const lenis = new Lenis({
    duration:     1.2,
    easing:       t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation:  'vertical',
    smoothWheel:  true,
    wheelMultiplier: 1,
    touchMultiplier: 2
  });

  /* Sync with GSAP ScrollTrigger if available */
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    /* Vanilla RAF */
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  /* Anchor link handling */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) lenis.scrollTo(target, { offset: -80 });
    });
  });

  window.LX_Lenis = lenis;
  return lenis;
}

/* ── GSAP parallax effects ── */
function initGSAPScrollEffects() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  /* Parallax images */
  document.querySelectorAll('[data-parallax]').forEach(el => {
    const speed = parseFloat(el.dataset.parallax || '0.3');
    gsap.fromTo(el,
      { yPercent: -10 * speed * 10 },
      {
        yPercent: 10 * speed * 10,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1
        }
      }
    );
  });

  /* Section transitions */
  document.querySelectorAll('.section').forEach(section => {
    gsap.fromTo(section,
      { opacity: 0.7 },
      {
        opacity: 1,
        scrollTrigger: {
          trigger: section,
          start: 'top 90%',
          end: 'top 50%',
          scrub: false,
          toggleActions: 'play none none reverse'
        }
      }
    );
  });

  /* Timeline progress line */
  const line = document.getElementById('process-line-fill');
  if (line) {
    const timeline = document.querySelector('.process-timeline');
    if (timeline) {
      gsap.fromTo(line,
        { scaleY: 0 },
        {
          scaleY: 1,
          transformOrigin: 'top center',
          ease: 'none',
          scrollTrigger: {
            trigger: timeline,
            start: 'top 70%',
            end: 'bottom 60%',
            scrub: 1
          }
        }
      );
    }
  }
}

/* ── Debounced scroll events ── */
function debounce(fn, ms = 150) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

/* ── Reading progress bar ── */
function initReadingProgress() {
  const bar = document.getElementById('reading-progress');
  if (!bar) return;

  bar.style.cssText = `
    position: fixed; top: 0; left: 0; height: 2px; width: 0%;
    background: linear-gradient(90deg, #38bdf8, #818cf8);
    z-index: 9999; transition: width 0.1s linear;
    will-change: width;
  `;

  const update = debounce(() => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = Math.min(100, pct) + '%';
  }, 10);

  window.addEventListener('scroll', update, { passive: true });
}

/* ── Counter animations ── */
function initCounters() {
  const counters = document.querySelectorAll('[data-target]');
  if (!counters.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      const dur    = 1800;
      const start  = performance.now();

      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / dur, 1);
        /* Ease out */
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target + suffix;
      }

      requestAnimationFrame(tick);
      io.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => io.observe(c));
}

window.LX_ScrollAnimations = {
  init: initScrollReveal,
  initStagger: initStaggerGrids,
  initLenis,
  initGSAP: initGSAPScrollEffects,
  initCounters,
  initReadingProgress
};
