/* ============================================================
   SHUBHAM SHARMA — PORTFOLIO SCRIPT
   All interactivity, animations, and scroll effects
   ============================================================ */

'use strict';

/* ============================================================
   1. THEME TOGGLE
   ============================================================ */
const ThemeManager = (() => {
  const STORAGE_KEY = 'portfolio-theme';
  const html = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');

  const getPreferred = () => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  };

  const apply = (theme) => {
    html.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-label',
        theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      );
    }
  };

  const toggle = () => {
    const current = html.getAttribute('data-theme');
    apply(current === 'dark' ? 'light' : 'dark');
  };

  const init = () => {
    apply(getPreferred());
    if (toggleBtn) {
      toggleBtn.addEventListener('click', toggle);
    }
    // Listen for OS-level preference changes
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
      if (!localStorage.getItem(STORAGE_KEY)) {
        apply(e.matches ? 'light' : 'dark');
      }
    });
  };

  return { init };
})();

/* ============================================================
   2. HEADER — STICKY GLASS + SCROLL EFFECT
   ============================================================ */
const HeaderManager = (() => {
  const header = document.getElementById('header');

  const onScroll = () => {
    if (!header) return;
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  const init = () => {
    if (!header) return;
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // run once on load
  };

  return { init };
})();

/* ============================================================
   3. MOBILE NAV — HAMBURGER MENU
   ============================================================ */
const MobileNav = (() => {
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.getElementById('nav-menu');
  const overlay   = document.getElementById('nav-overlay');

  const open = () => {
    navMenu.classList.add('open');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    overlay.classList.add('visible');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    navMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    overlay.classList.remove('visible');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  const toggle = () => {
    const isOpen = navMenu.classList.contains('open');
    isOpen ? close() : open();
  };

  const init = () => {
    if (!hamburger || !navMenu) return;

    hamburger.addEventListener('click', toggle);
    overlay.addEventListener('click', close);

    // Close on nav link click
    navMenu.querySelectorAll('.nav__link').forEach(link => {
      link.addEventListener('click', close);
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        close();
        hamburger.focus();
      }
    });

    // Close on resize above mobile breakpoint
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) close();
    }, { passive: true });
  };

  return { init };
})();

/* ============================================================
   4. ACTIVE NAV LINK — HIGHLIGHT CURRENT SECTION
   ============================================================ */
const ActiveNav = (() => {
  const navLinks = document.querySelectorAll('.nav__link[data-section]');
  const sections = [];

  const getOffset = () => {
    const header = document.getElementById('header');
    return header ? header.offsetHeight + 20 : 90;
  };

  const update = () => {
    const scrollY = window.scrollY + getOffset();
    let current = '';

    sections.forEach(({ id, top }) => {
      if (scrollY >= top) current = id;
    });

    navLinks.forEach(link => {
      const section = link.getAttribute('data-section');
      link.classList.toggle('active', section === current);
    });
  };

  const buildSections = () => {
    sections.length = 0;
    navLinks.forEach(link => {
      const id = link.getAttribute('data-section');
      const el = document.getElementById(id);
      if (el) {
        sections.push({ id, top: el.offsetTop });
      }
    });
    // Sort by top position
    sections.sort((a, b) => a.top - b.top);
  };

  const init = () => {
    if (!navLinks.length) return;
    buildSections();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', () => {
      buildSections();
      update();
    }, { passive: true });
    update();
  };

  return { init };
})();

/* ============================================================
   5. SMOOTH SCROLL FOR ANCHOR LINKS
   ============================================================ */
const SmoothScroll = (() => {
  const getHeaderOffset = () => {
    const header = document.getElementById('header');
    return header ? header.offsetHeight : 70;
  };

  const scrollTo = (targetId) => {
    const target = document.getElementById(targetId);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
    window.scrollTo({ top, behavior: 'smooth' });
  };

  const init = () => {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (href === '#') return;
        const targetId = href.slice(1);
        const target = document.getElementById(targetId);
        if (target) {
          e.preventDefault();
          scrollTo(targetId);
        }
      });
    });
  };

  return { init };
})();

/* ============================================================
   6. SCROLL REVEAL — INTERSECTION OBSERVER
   ============================================================ */
const ScrollReveal = (() => {
  const SELECTOR = '.reveal, .reveal-stagger';
  let observer;

  const onIntersect = (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target); // animate once
      }
    });
  };

  const init = () => {
    // Respect reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll(SELECTOR).forEach(el => {
        el.classList.add('in-view');
      });
      return;
    }

    observer = new IntersectionObserver(onIntersect, {
      threshold: 0.12,
      rootMargin: '0px 0px -60px 0px',
    });

    document.querySelectorAll(SELECTOR).forEach(el => {
      observer.observe(el);
    });
  };

  return { init };
})();

/* ============================================================
   7. TYPED TEXT EFFECT — HERO ROLE
   ============================================================ */
const TypedText = (() => {
  const el = document.getElementById('typed-text');
  const phrases = [
    'Full Stack Developer',
    'React Developer',
    'Node.js Developer',
    'MERN Stack Dev',
    'Problem Solver',
  ];

  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let timer;

  const TYPE_SPEED   = 80;
  const DELETE_SPEED = 45;
  const PAUSE_END    = 2000;
  const PAUSE_START  = 400;

  const tick = () => {
    if (!el) return;

    const currentPhrase = phrases[phraseIndex];

    if (isDeleting) {
      charIndex--;
      el.textContent = currentPhrase.slice(0, charIndex);

      if (charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        timer = setTimeout(tick, PAUSE_START);
        return;
      }
      timer = setTimeout(tick, DELETE_SPEED);
    } else {
      charIndex++;
      el.textContent = currentPhrase.slice(0, charIndex);

      if (charIndex === currentPhrase.length) {
        isDeleting = true;
        timer = setTimeout(tick, PAUSE_END);
        return;
      }
      timer = setTimeout(tick, TYPE_SPEED);
    }
  };

  const init = () => {
    if (!el) return;
    // Respect reduced motion — show static text
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = phrases[0];
      return;
    }
    timer = setTimeout(tick, 600);
  };

  return { init };
})();

/* ============================================================
   8. HERO PARTICLES
   ============================================================ */
const HeroParticles = (() => {
  const container = document.getElementById('particles');
  const PARTICLE_COUNT = 18;
  const particles = [];

  const createParticle = () => {
    const p = document.createElement('span');
    p.classList.add('particle');

    const size = Math.random() * 3 + 1;
    const x = Math.random() * 100;
    const startY = 80 + Math.random() * 20;
    const duration = 6 + Math.random() * 8;
    const delay = Math.random() * 8;

    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${x}%;
      bottom: ${startY - 80}%;
      animation-duration: ${duration}s;
      animation-delay: -${delay}s;
      opacity: 0;
    `;

    return p;
  };

  const init = () => {
    if (!container) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = createParticle();
      container.appendChild(p);
      particles.push(p);
    }
  };

  return { init };
})();

/* ============================================================
   9. TESTIMONIALS SLIDER
   ============================================================ */
const TestimonialsSlider = (() => {
  const slider      = document.getElementById('testimonials-slider');
  const dotsWrapper = document.getElementById('testimonials-dots');
  const prevBtn     = document.getElementById('prev-btn');
  const nextBtn     = document.getElementById('next-btn');

  let cards = [];
  let dots  = [];
  let current = 0;
  let autoTimer;
  const AUTO_INTERVAL = 5000;

  const show = (index) => {
    cards.forEach((card, i) => {
      card.classList.toggle('active', i === index);
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
      dot.setAttribute('aria-selected', String(i === index));
    });
    current = index;
  };

  const prev = () => {
    const newIndex = (current - 1 + cards.length) % cards.length;
    show(newIndex);
    resetAuto();
  };

  const next = () => {
    const newIndex = (current + 1) % cards.length;
    show(newIndex);
    resetAuto();
  };

  const resetAuto = () => {
    clearInterval(autoTimer);
    autoTimer = setInterval(next, AUTO_INTERVAL);
  };

  const buildDots = () => {
    if (!dotsWrapper) return;
    dotsWrapper.innerHTML = '';
    dots = cards.map((_, i) => {
      const btn = document.createElement('button');
      btn.classList.add('testimonials__dot');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-label', `Testimonial ${i + 1}`);
      btn.setAttribute('aria-selected', String(i === 0));
      btn.addEventListener('click', () => {
        show(i);
        resetAuto();
      });
      dotsWrapper.appendChild(btn);
      return btn;
    });
  };

  const init = () => {
    if (!slider) return;
    cards = Array.from(slider.querySelectorAll('.testimonial-card'));
    if (!cards.length) return;

    buildDots();
    show(0);

    if (prevBtn) prevBtn.addEventListener('click', prev);
    if (nextBtn) nextBtn.addEventListener('click', next);

    // Pause auto-advance on hover
    if (slider) {
      slider.addEventListener('mouseenter', () => clearInterval(autoTimer));
      slider.addEventListener('mouseleave', resetAuto);
    }

    // Touch / swipe support
    let touchStartX = 0;
    slider.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    slider.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 50) {
        dx < 0 ? next() : prev();
      }
    }, { passive: true });

    // Keyboard navigation
    slider.setAttribute('tabindex', '0');
    slider.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft')  prev();
      if (e.key === 'ArrowRight') next();
    });

    resetAuto();
  };

  return { init };
})();

/* ============================================================
   10. HERO CODE CARD — FLOATING ANIMATION
   ============================================================ */
const CodeCardAnimation = (() => {
  const init = () => {
    const card = document.querySelector('.hero__code-card');
    if (!card) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf;
    let lastY = 0;
    const amplitude = 8;
    const speed = 0.0008;

    const animate = (time) => {
      const y = Math.sin(time * speed) * amplitude;
      // Only update DOM if value changed enough
      if (Math.abs(y - lastY) > 0.05) {
        card.style.transform = `translateY(${y}px)`;
        lastY = y;
      }
      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);

    // Pause on hover (CSS handles hover transform)
    card.addEventListener('mouseenter', () => cancelAnimationFrame(raf));
    card.addEventListener('mouseleave', () => {
      raf = requestAnimationFrame(animate);
    });
  };

  return { init };
})();

/* ============================================================
   11. SKILL TAG HOVER RIPPLE EFFECT
   ============================================================ */
const SkillTagEffects = (() => {
  const init = () => {
    document.querySelectorAll('.skill-tag').forEach(tag => {
      tag.addEventListener('mouseenter', function () {
        this.style.setProperty('--hover-scale', '1.05');
      });
      tag.addEventListener('mouseleave', function () {
        this.style.setProperty('--hover-scale', '1');
      });
    });
  };

  return { init };
})();

/* ============================================================
   12. SECTION BACKGROUND PARALLAX (subtle)
   ============================================================ */
const ParallaxOrbs = (() => {
  const orbs = document.querySelectorAll('.hero__orb');

  const onScroll = () => {
    if (!orbs.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const scrollY = window.scrollY;
    orbs.forEach((orb, i) => {
      const speed = 0.03 + i * 0.015;
      orb.style.transform = `translateY(${scrollY * speed}px)`;
    });
  };

  const init = () => {
    if (!orbs.length) return;
    window.addEventListener('scroll', onScroll, { passive: true });
  };

  return { init };
})();

/* ============================================================
   13. PROJECT CARDS — MOUSE TILT EFFECT
   ============================================================ */
const ProjectTilt = (() => {
  const MAX_TILT = 4; // degrees

  const applyTilt = (el, e) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width  / 2;
    const cy = rect.height / 2;
    const rotX = ((y - cy) / cy) * -MAX_TILT;
    const rotY = ((x - cx) / cx) *  MAX_TILT;
    el.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
  };

  const resetTilt = (el) => {
    el.style.transform = '';
  };

  const init = () => {
    document.querySelectorAll('.project-screenshot').forEach(card => {
      card.addEventListener('mousemove', (e) => applyTilt(card, e));
      card.addEventListener('mouseleave', () => resetTilt(card));
    });

    document.querySelectorAll('.contact-card').forEach(card => {
      card.addEventListener('mousemove', (e) => applyTilt(card, e));
      card.addEventListener('mouseleave', () => resetTilt(card));
    });
  };

  return { init };
})();

/* ============================================================
   14. COUNTER / NUMBER ANIMATION (reusable)
   ============================================================ */
const CounterAnimation = (() => {
  const animate = (el, target, duration = 1200) => {
    const startTime = performance.now();
    const startVal = 0;

    const step = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(startVal + (target - startVal) * eased);
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  const init = () => {
    // Nothing to count in this portfolio currently,
    // but keeping this module ready for future use
  };

  return { init, animate };
})();

/* ============================================================
   15. CURSOR GLOW TRAIL (desktop only)
   ============================================================ */
const CursorGlow = (() => {
  let glow;

  const onMove = (e) => {
    if (!glow) return;
    glow.style.transform = `translate(${e.clientX - 150}px, ${e.clientY - 150}px)`;
    glow.style.opacity = '1';
  };

  const init = () => {
    // Only on desktop, not reduced-motion
    if (window.innerWidth < 1024) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    glow = document.createElement('div');
    glow.style.cssText = `
      position: fixed;
      top: 0; left: 0;
      width: 300px; height: 300px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(6,182,212,0.06) 0%, transparent 70%);
      pointer-events: none;
      z-index: 0;
      opacity: 0;
      transition: opacity 0.3s ease, transform 0.08s linear;
      will-change: transform;
    `;
    document.body.appendChild(glow);

    document.addEventListener('mousemove', onMove, { passive: true });

    document.addEventListener('mouseleave', () => {
      if (glow) glow.style.opacity = '0';
    });
  };

  return { init };
})();

/* ============================================================
   16. GALLERY ITEM KEYBOARD ACCESSIBILITY
   ============================================================ */
const GalleryAccessibility = (() => {
  const init = () => {
    document.querySelectorAll('.gallery-item').forEach(item => {
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');

      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          item.querySelector('.gallery-item__overlay').style.opacity = '1';
          setTimeout(() => {
            item.querySelector('.gallery-item__overlay').style.opacity = '';
          }, 1500);
        }
      });
    });
  };

  return { init };
})();

/* ============================================================
   17. JOURNEY CARDS — CONNECT LINE ANIMATION
   ============================================================ */
const JourneyLineAnimation = (() => {
  const init = () => {
    const line = document.querySelector('.journey__cards::before');
    // The line is a CSS pseudo-element; handled via IntersectionObserver on the parent
    const cards = document.querySelector('.journey__cards');
    if (!cards) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          cards.classList.add('line-visible');
          observer.unobserve(cards);
        }
      });
    }, { threshold: 0.3 });

    observer.observe(cards);
  };

  return { init };
})();

/* ============================================================
   18. PAGE LOAD PERFORMANCE — Lazy init for below-fold
   ============================================================ */
const LazyInit = (() => {
  const init = () => {
    // Defer heavy init until after first paint
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => {
        CursorGlow.init();
        ProjectTilt.init();
        SkillTagEffects.init();
        GalleryAccessibility.init();
      });
    } else {
      setTimeout(() => {
        CursorGlow.init();
        ProjectTilt.init();
        SkillTagEffects.init();
        GalleryAccessibility.init();
      }, 200);
    }
  };

  return { init };
})();

/* ============================================================
   19. BACK TO TOP ON LOGO CLICK — SMOOTH
   ============================================================ */
const LogoClick = (() => {
  const init = () => {
    const logos = document.querySelectorAll('.nav__logo, .footer__logo');
    logos.forEach(logo => {
      if (logo.getAttribute('href') === '#home') {
        logo.addEventListener('click', (e) => {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }
    });
  };

  return { init };
})();

/* ============================================================
   20. FOOTER SOCIAL LINK HOVER LABELS
   ============================================================ */
const SocialTooltips = (() => {
  const labels = {
    'LinkedIn': 'Open LinkedIn',
    'GitHub': 'Open GitHub',
    'Email': 'Send Email',
  };

  const init = () => {
    // ARIA labels already set in HTML; this is a no-op enhancement
  };

  return { init };
})();

/* ============================================================
   21. SECTION PROGRESS INDICATOR (subtle top bar)
   ============================================================ */
const ReadingProgress = (() => {
  let bar;

  const onScroll = () => {
    if (!bar) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    bar.style.width = `${Math.min(progress, 100)}%`;
  };

  const init = () => {
    bar = document.createElement('div');
    bar.style.cssText = `
      position: fixed;
      top: 0; left: 0;
      height: 2px;
      width: 0%;
      background: linear-gradient(90deg, #06b6d4, #3b82f6, #a855f7);
      z-index: 9999;
      transition: width 0.1s linear;
      pointer-events: none;
    `;
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    window.addEventListener('scroll', onScroll, { passive: true });
  };

  return { init };
})();

/* ============================================================
   22. CONTACT CARD EMAIL COPY FEEDBACK
   ============================================================ */
const EmailCopy = (() => {
  const init = () => {
    const emailCard = document.querySelector('.contact-card[href^="mailto:"]');
    if (!emailCard) return;

    // The card is already a link. We enhance with a visual click feedback.
    emailCard.addEventListener('click', function (e) {
      // Let the default mailto: behavior happen.
      // Just add a brief press feedback
      this.style.transform = 'scale(0.97)';
      setTimeout(() => {
        this.style.transform = '';
      }, 150);
    });
  };

  return { init };
})();

/* ============================================================
   23. HERO SECTION — ENTRANCE STAGGER FIX
   Ensures hero elements animate in sequence on page load
   ============================================================ */
const HeroEntrance = (() => {
  const init = () => {
    // Fade-up elements are already handled via CSS animation + --delay
    // Just ensure they're visible if JS is slow
    document.querySelectorAll('.fade-up').forEach(el => {
      el.style.animationPlayState = 'running';
    });
  };

  return { init };
})();

/* ============================================================
   24. PREFERS REDUCED MOTION — GLOBAL KILL SWITCH
   ============================================================ */
const ReducedMotion = (() => {
  const init = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Immediately show all animated elements
      document.querySelectorAll('.fade-up, .reveal, .reveal-stagger').forEach(el => {
        el.style.opacity = '1';
        el.style.transform = 'none';
        el.style.animation = 'none';
        el.style.transition = 'none';
      });
    }
  };

  return { init };
})();

/* ============================================================
   25. PERFORMANCE — requestAnimationFrame SCROLL BATCH
   ============================================================ */
const ScrollBatch = (() => {
  const listeners = [];
  let ticking = false;

  const run = () => {
    listeners.forEach(fn => fn());
    ticking = false;
  };

  const onScroll = () => {
    if (!ticking) {
      requestAnimationFrame(run);
      ticking = true;
    }
  };

  const add = (fn) => {
    listeners.push(fn);
  };

  const init = () => {
    window.addEventListener('scroll', onScroll, { passive: true });
  };

  return { init, add };
})();

/* ============================================================
   APP BOOTSTRAP
   ============================================================ */
const App = {
  init() {
    // Critical — run immediately
    ReducedMotion.init();
    ThemeManager.init();
    ReadingProgress.init();
    HeaderManager.init();
    MobileNav.init();
    SmoothScroll.init();
    LogoClick.init();
    HeroEntrance.init();

    // Content
    TypedText.init();
    HeroParticles.init();
    CodeCardAnimation.init();
    TestimonialsSlider.init();
    ActiveNav.init();

    // Scroll-driven
    ScrollReveal.init();
    ParallaxOrbs.init();
    JourneyLineAnimation.init();

    // Deferred (non-critical)
    LazyInit.init();
    EmailCopy.init();
    SocialTooltips.init();
  },
};

/* ============================================================
   INIT ON DOM READY
   ============================================================ */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => App.init());
} else {
  App.init();
}
