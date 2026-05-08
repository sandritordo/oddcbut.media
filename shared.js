/* ═══════════════════════════════════════════
   odd.cut media — shared.js
   Cursor, nav, scroll, reveal, drag
═══════════════════════════════════════════ */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Page entrance ── */
  const wrap = document.querySelector('.page-wrap');
  if (wrap) requestAnimationFrame(() => wrap.classList.add('ready'));

  /* ── Cursor ── */
  const dot  = document.getElementById('oc-dot');
  const ring = document.getElementById('oc-ring');
  if (dot && ring) {
    let mx = 0, my = 0, rx = 0, ry = 0;
    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx + 'px'; dot.style.top = my + 'px';
    });
    const raf = () => {
      rx += (mx - rx) * .11;
      ry += (my - ry) * .11;
      ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
      requestAnimationFrame(raf);
    };
    raf();

    const addHover = (sel, cls) => {
      document.querySelectorAll(sel).forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add(cls));
        el.addEventListener('mouseleave', () => document.body.classList.remove(cls));
      });
    };
    addHover('a, button, .project-card, .svc-item, .stat-card, .reel-wrap, .team-card', 'cursor-hover');
    addHover('a[href]', 'cursor-link');
  }

  /* ── Navigation ── */
  const nav = document.querySelector('.oc-nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // Active link
    const links = nav.querySelectorAll('.nav-link');
    const path = window.location.pathname.split('/').pop() || 'index.html';
    links.forEach(l => {
      const href = l.getAttribute('href');
      if (href === path || (path === 'index.html' && href === './') || href === './' + path) {
        l.classList.add('active');
      }
    });
  }

  /* ── Mobile menu ── */
  const hamburger = document.querySelector('.nav-hamburger');
  const mobileMenu = document.querySelector('.nav-mobile');
  if (hamburger && mobileMenu) {
    const focusableSelectors = 'a[href], button, [tabindex]:not([tabindex="-1"])';

    const openMenu = () => {
      mobileMenu.classList.add('open');
      hamburger.classList.add('open');
      hamburger.setAttribute('aria-expanded', 'true');
      hamburger.setAttribute('aria-label', 'Fechar menu');
      document.body.style.overflow = 'hidden';
      // Focus first link in menu
      const firstFocusable = mobileMenu.querySelector(focusableSelectors);
      if (firstFocusable) firstFocusable.focus();
    };

    const closeMenu = () => {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.setAttribute('aria-label', 'Abrir menu');
      document.body.style.overflow = '';
      hamburger.focus();
    };

    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Abrir menu');
    hamburger.setAttribute('aria-controls', 'nav-mobile');
    if (!mobileMenu.id) mobileMenu.id = 'nav-mobile';

    hamburger.addEventListener('click', () => {
      mobileMenu.classList.contains('open') ? closeMenu() : openMenu();
    });

    // Close on Escape
    mobileMenu.addEventListener('keydown', e => {
      if (e.key === 'Escape') { closeMenu(); return; }
      // Focus trap
      if (e.key === 'Tab') {
        const focusable = [...mobileMenu.querySelectorAll(focusableSelectors)];
        if (!focusable.length) return;
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault(); last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault(); first.focus();
        }
      }
    });

    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', closeMenu);
    });
  }

  /* ── Page transitions ── */
  document.querySelectorAll('a[href]').forEach(a => {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto') || href.startsWith('http') || a.target === '_blank') return;
    a.addEventListener('click', e => {
      e.preventDefault();
      if (prefersReducedMotion) { window.location.href = href; return; }
      const wrap = document.querySelector('.page-wrap');
      if (wrap) {
        wrap.style.transition = 'opacity .35s ease, transform .35s ease';
        wrap.classList.remove('ready');
        setTimeout(() => window.location.href = href, 360);
      } else {
        window.location.href = href;
      }
    });
  });

  /* ── Smooth scroll for anchors ── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ── Reveal on scroll ── */
  if (prefersReducedMotion) {
    // Skip animation — show all elements immediately
    document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('visible'));
  } else {
    const ro = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          ro.unobserve(e.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('[data-reveal]').forEach(el => ro.observe(el));
  }

  /* ── Count-up ── */
  const co = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = +el.dataset.count;
      const suffix = el.dataset.suffix || '';
      if (prefersReducedMotion) {
        // Show final value immediately
        el.textContent = target + suffix;
        co.unobserve(el);
        return;
      }
      const dur = 1800;
      const start = performance.now();
      const tick = now => {
        const p = Math.min((now - start) / dur, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.floor(target * ease) + (p === 1 ? suffix : '');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      co.unobserve(el);
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('[data-count]').forEach(el => co.observe(el));

  /* ── Drag scroll ── */
  document.querySelectorAll('.drag-scroll').forEach(rail => {
    let isDown = false, startX = 0, scrollLeft = 0;
    rail.addEventListener('mousedown', e => {
      isDown = true; startX = e.pageX; scrollLeft = rail.scrollLeft;
      rail.style.cursor = 'grabbing';
    });
    document.addEventListener('mousemove', e => {
      if (!isDown) return;
      e.preventDefault();
      rail.scrollLeft = scrollLeft - (e.pageX - startX);
    });
    document.addEventListener('mouseup', () => { isDown = false; rail.style.cursor = 'grab'; });
    rail.addEventListener('touchstart', e => {
      startX = e.touches[0].pageX; scrollLeft = rail.scrollLeft;
    }, { passive: true });
    rail.addEventListener('touchmove', e => {
      rail.scrollLeft = scrollLeft - (e.touches[0].pageX - startX);
    }, { passive: true });
  });

  /* ── Horizontal scroll with line reveal ── */
  const lineObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('line-visible');
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.rail-header').forEach(el => lineObs.observe(el));

})();

/* ══════════════════════════════
   SHOWREEL LIGHTBOX — global
══════════════════════════════ */
function openShowreel(videoId) {
  const lb    = document.getElementById('srLb');
  const frame = document.getElementById('srFrame');
  if (!lb || !frame) return;
  frame.src = 'https://www.youtube.com/embed/' + videoId
            + '?rel=0&modestbranding=1&autoplay=1';
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeShowreel() {
  const lb    = document.getElementById('srLb');
  const frame = document.getElementById('srFrame');
  if (!lb) return;
  lb.classList.remove('open');
  if (frame) frame.src = '';
  document.body.style.overflow = '';
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const lb = document.getElementById('srLb');
    if (lb && lb.classList.contains('open')) closeShowreel();
  }
});
