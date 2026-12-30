/* ==========================================================================
   Noventura Technologies (NT) — Calm Motion, Smooth Scroll, Reveals,
   FAQ Accordions, Copy-to-Clipboard & Toasts (Zero Full-Screen Portal Gimmicks)
   ========================================================================== */

(function () {
  const t = () => (window.GAMMA_I18N ? window.GAMMA_I18N.t : (k) => k);

  /* ========================================================================
     1. Calm Smooth Scroll Engine & Scroll Progress Chrome
     ======================================================================== */
  (function initSmoothScrollAndChrome() {
    const prefersReduced = () =>
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
      Boolean(window.GAMMA_A11Y?.isReducedMotion?.());

    const progressFill = () => document.getElementById('scroll-progress-fill');

    const backTopBtn = document.createElement('button');
    backTopBtn.type = 'button';
    backTopBtn.className = 'back-top-btn';
    backTopBtn.id = 'gamma-back-top';
    backTopBtn.setAttribute('aria-label', 'Yukarı çık');
    backTopBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M18 15l-6-6-6 6"/>
      </svg>
    `;
    document.body.appendChild(backTopBtn);

    function smoothScrollToY(targetY, durationMs) {
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const clamped = Math.max(0, Math.min(maxScroll, targetY));

      if (prefersReduced()) {
        window.scrollTo(0, clamped);
        return;
      }

      const startY = window.scrollY;
      const dist = clamped - startY;
      if (Math.abs(dist) < 2) return;

      const dur = durationMs || Math.min(900, Math.max(460, Math.abs(dist) * 0.5));
      const startTime = performance.now();

      function easeOutQuint(x) {
        return 1 - Math.pow(1 - x, 4);
      }

      function step(now) {
        const elapsed = now - startTime;
        const p = Math.min(1, elapsed / dur);
        window.scrollTo(0, startY + dist * easeOutQuint(p));
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    function smoothScrollToEl(el, durationMs) {
      if (!el) return;
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height'), 10) || 58;
      const top = el.getBoundingClientRect().top + window.scrollY - (navH + 22);
      smoothScrollToY(top, durationMs);
    }

    window.GAMMA_SCROLL = {
      scrollToY: smoothScrollToY,
      scrollTo: smoothScrollToEl,
    };

    backTopBtn.addEventListener('click', () => {
      smoothScrollToY(0, 680);
    });

    // Smooth same-page hash navigation with navbar clearance
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash === '#' || hash === '#open-settings' || hash === '#open-a11y') return;
      const target = document.getElementById(hash.slice(1));
      if (!target) return;
      e.preventDefault();
      smoothScrollToEl(target, 640);
      if (window.history?.replaceState) {
        try { window.history.replaceState(null, '', hash); } catch { /* ignore */ }
      }
    });

    function updateScrollChrome() {
      const y = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, y / maxScroll));
      const fill = progressFill();
      if (fill) fill.style.transform = `scaleX(${ratio.toFixed(4)})`;
      backTopBtn.classList.toggle('is-visible', y > 420);
    }

    updateScrollChrome();
    window.addEventListener('scroll', updateScrollChrome, { passive: true });
    window.addEventListener('resize', updateScrollChrome, { passive: true });
  })();

  /* ========================================================================
     2. Smooth Scroll Reveal
     ======================================================================== */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target;
            target.classList.add('is-visible');
            setTimeout(() => target.classList.add('is-revealed-done'), 800);
            io.unobserve(target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => {
      el.classList.add('is-visible', 'is-revealed-done');
    });
  }

  /* ========================================================================
     3. Toast Notification Helper
     ======================================================================== */
  let toastEl = null;
  let toastTimer = null;

  window.showGammaToast = function (msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    if (window.GAMMA_A11Y) {
      window.GAMMA_A11Y.caption(msg, 'Noventura Technologies');
      window.GAMMA_A11Y.flash();
    }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 3000);
  };

  /* ========================================================================
     4. Copy-to-Clipboard Buttons
     ======================================================================== */
  document.querySelectorAll('[data-copy-text]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.getAttribute('data-copy-text');
      if (!val) return;
      const prefix = t()('toastCopied');
      try {
        await navigator.clipboard.writeText(val);
        window.showGammaToast(`${prefix} ${val}`);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = val;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          window.showGammaToast(`${prefix} ${val}`);
        } catch {
          window.showGammaToast(val);
        }
        ta.remove();
      }
    });
  });

  /* ========================================================================
     5. FAQ Accordions (matches both .faq-question and .faq-q)
     ======================================================================== */
  document.querySelectorAll('.faq-question, .faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item?.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(Boolean(isOpen)));
    });
  });
})();
