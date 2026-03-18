/* ═══════════════════════════════════════════════════════════════
   LIBRANIX — animations/text.js
   Premium text animation system
   ─────────────────────────────────────────────────────────────
   Effects:
   • Words slide up        [data-text="words-up"]
   • Words slide right     [data-text="words-right"]
   • Words rotate in (3D)  [data-text="words-rotate"]
   • Letters slide up      [data-text="letters-up"]
   • Letters fade in       [data-text="letters-fade"]
   • Random letter fade    [data-text="letters-random"]
   • Scroll scrub reveal   [data-text="scrub"]
═══════════════════════════════════════════════════════════════ */
'use strict';

/* ── Config ── */
const TEXT_CONFIG = {
  duration:    0.75,
  ease:        'cubic-bezier(0.23, 1, 0.32, 1)',
  stagger:     0.06,
  wordsDelay:  0.04,
  lettersDelay:0.025
};

/* ── Split text into word/letter spans ── */
function splitIntoWords(el, wrapClass = 'tx-word-wrap', wordClass = 'tx-word') {
  const text = el.innerText.trim();
  el.innerHTML = text.split(/\s+/).map(word =>
    `<span class="${wrapClass}"><span class="${wordClass}">${word}</span></span>`
  ).join(' ');
  return el.querySelectorAll(`.${wordClass}`);
}

function splitIntoLetters(el, letterClass = 'tx-letter') {
  const text = el.innerText.trim();
  el.innerHTML = text.split('').map(char =>
    char === ' '
      ? '<span class="tx-space"> </span>'
      : `<span class="${letterClass}" style="display:inline-block">${char}</span>`
  ).join('');
  return el.querySelectorAll(`.${letterClass}`);
}

/* ── CSS injection ── */
function injectTextCSS() {
  if (document.getElementById('tx-styles')) return;
  const style = document.createElement('style');
  style.id = 'tx-styles';
  style.textContent = `
    .tx-word-wrap { display:inline-block; overflow:hidden; vertical-align:bottom; }
    .tx-word { display:inline-block; will-change:transform,opacity; }
    .tx-letter { display:inline-block; will-change:transform,opacity; }
    .tx-space { display:inline-block; width:0.3em; }

    /* Words Up initial state */
    [data-text="words-up"] .tx-word,
    [data-text="words-right"] .tx-word,
    [data-text="words-rotate"] .tx-word,
    [data-text="letters-up"] .tx-letter {
      opacity: 0;
    }
    [data-text="words-up"] .tx-word    { transform: translateY(110%); }
    [data-text="words-right"] .tx-word { transform: translateX(60px); opacity:0; }
    [data-text="words-rotate"] .tx-word {
      transform: rotateX(-90deg) translateY(60%) scale(0.9);
      transform-origin: 50% 100%;
      opacity: 0;
    }
    [data-text="letters-up"] .tx-letter { transform: translateY(100%); opacity:0; }
    [data-text="letters-fade"] .tx-letter,
    [data-text="letters-random"] .tx-letter { opacity:0; }
  `;
  document.head.appendChild(style);
}

/* ── Animate words up ── */
function animateWordsUp(el) {
  const words = el.querySelectorAll('.tx-word');
  words.forEach((w, i) => {
    const delay = i * TEXT_CONFIG.wordsDelay * 1000;
    setTimeout(() => {
      w.style.transition = `transform ${TEXT_CONFIG.duration}s ${TEXT_CONFIG.ease}, opacity ${TEXT_CONFIG.duration * 0.8}s ease`;
      w.style.transform  = 'translateY(0)';
      w.style.opacity    = '1';
    }, delay);
  });
}

/* ── Animate words from right ── */
function animateWordsRight(el) {
  const words = el.querySelectorAll('.tx-word');
  words.forEach((w, i) => {
    setTimeout(() => {
      w.style.transition = `transform ${TEXT_CONFIG.duration}s ${TEXT_CONFIG.ease}, opacity ${TEXT_CONFIG.duration}s ease`;
      w.style.transform  = 'translateX(0)';
      w.style.opacity    = '1';
    }, i * TEXT_CONFIG.wordsDelay * 1000);
  });
}

/* ── Animate words rotate in (3D) ── */
function animateWordsRotate(el) {
  const words = el.querySelectorAll('.tx-word');
  el.style.perspective = '800px';
  words.forEach((w, i) => {
    setTimeout(() => {
      w.style.transition = `transform ${TEXT_CONFIG.duration}s ${TEXT_CONFIG.ease}, opacity ${TEXT_CONFIG.duration * 0.7}s ease`;
      w.style.transform  = 'rotateX(0deg) translateY(0) scale(1)';
      w.style.opacity    = '1';
    }, i * TEXT_CONFIG.wordsDelay * 1000 + 80);
  });
}

/* ── Animate letters up ── */
function animateLettersUp(el) {
  const letters = el.querySelectorAll('.tx-letter');
  letters.forEach((l, i) => {
    setTimeout(() => {
      l.style.transition = `transform ${TEXT_CONFIG.duration}s ${TEXT_CONFIG.ease}, opacity ${TEXT_CONFIG.duration * 0.8}s ease`;
      l.style.transform  = 'translateY(0)';
      l.style.opacity    = '1';
    }, i * TEXT_CONFIG.lettersDelay * 1000);
  });
}

/* ── Animate letters fade in ── */
function animateLettersFade(el) {
  const letters = el.querySelectorAll('.tx-letter');
  letters.forEach((l, i) => {
    setTimeout(() => {
      l.style.transition = `opacity ${TEXT_CONFIG.duration}s ease`;
      l.style.opacity    = '1';
    }, i * TEXT_CONFIG.lettersDelay * 1000);
  });
}

/* ── Animate letters random fade ── */
function animateLettersRandom(el) {
  const letters = Array.from(el.querySelectorAll('.tx-letter'));
  const shuffled = [...letters].sort(() => Math.random() - 0.5);
  shuffled.forEach((l, i) => {
    setTimeout(() => {
      l.style.transition = `opacity ${TEXT_CONFIG.duration * 0.6}s ease`;
      l.style.opacity    = '1';
    }, i * (TEXT_CONFIG.lettersDelay * 0.6) * 1000);
  });
}

/* ── GSAP scroll scrub (if GSAP available) ── */
function initScrubText(el) {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  const letters = el.querySelectorAll('.tx-letter');
  gsap.fromTo(letters,
    { opacity: 0.1, filter: 'blur(4px)' },
    {
      opacity: 1,
      filter: 'blur(0px)',
      stagger: 0.025,
      scrollTrigger: {
        trigger: el,
        start: 'top 75%',
        end: 'top 25%',
        scrub: 1.5
      }
    }
  );
}

/* ══════════════════════════════════════════════════════════════
   MAIN INIT
══════════════════════════════════════════════════════════════ */
function initTextAnimations() {
  injectTextCSS();

  const IS_MOBILE  = window.innerWidth < 768;
  const IS_REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (IS_REDUCED) return;

  /* Split text on all tagged elements */
  document.querySelectorAll('[data-text]').forEach(el => {
    const effect = el.dataset.text;

    if (['words-up', 'words-right', 'words-rotate'].includes(effect)) {
      splitIntoWords(el);
    } else if (['letters-up', 'letters-fade', 'letters-random', 'scrub'].includes(effect)) {
      splitIntoLetters(el);
    }

    /* Scrub doesn't need an observer — GSAP handles it */
    if (effect === 'scrub') {
      initScrubText(el);
      return;
    }

    /* Intersection Observer for all others */
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        io.unobserve(el);

        switch (effect) {
          case 'words-up':      animateWordsUp(el);       break;
          case 'words-right':   animateWordsRight(el);    break;
          case 'words-rotate':  animateWordsRotate(el);   break;
          case 'letters-up':    animateLettersUp(el);     break;
          case 'letters-fade':  animateLettersFade(el);   break;
          case 'letters-random':animateLettersRandom(el); break;
        }
      });
    }, { threshold: 0.1 });

    io.observe(el);
  });

  /* Hero headline — special: split by line, then words */
  const hero = document.getElementById('hero-headline');
  if (hero && !hero.dataset.textDone) {
    hero.dataset.textDone = '1';
    hero.querySelectorAll('.word').forEach((w, i) => {
      /* Already split in HTML — just animate on load */
      setTimeout(() => {
        w.style.transition = `transform ${TEXT_CONFIG.duration}s ${TEXT_CONFIG.ease}, opacity ${TEXT_CONFIG.duration * 0.8}s ease`;
        w.style.transform  = 'translateY(0)';
        w.style.opacity    = '1';
      }, 600 + i * 120);
    });
  }
}

/* Reset text animations (for scroll back) */
function resetTextAnimation(el) {
  const effect = el.dataset.text;
  if (!effect) return;

  if (['words-up', 'words-right', 'words-rotate'].includes(effect)) {
    el.querySelectorAll('.tx-word').forEach(w => {
      w.style.transition = 'none';
      if (effect === 'words-up')    { w.style.transform = 'translateY(110%)'; w.style.opacity = '0'; }
      if (effect === 'words-right') { w.style.transform = 'translateX(60px)'; w.style.opacity = '0'; }
      if (effect === 'words-rotate'){ w.style.transform = 'rotateX(-90deg) translateY(60%) scale(0.9)'; w.style.opacity = '0'; }
    });
  } else {
    el.querySelectorAll('.tx-letter').forEach(l => {
      l.style.transition = 'none';
      if (effect !== 'scrub') { l.style.opacity = '0'; l.style.transform = ''; }
    });
  }
}

window.LX_TextAnimations = {
  init: initTextAnimations,
  reset: resetTextAnimation,
  splitIntoWords,
  splitIntoLetters,
  animateWordsUp,
  animateWordsRight,
  animateWordsRotate,
  animateLettersUp,
  animateLettersFade,
  animateLettersRandom
};
