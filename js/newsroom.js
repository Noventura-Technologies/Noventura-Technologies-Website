/* ==========================================================================
   Noventura Technologies (NT) — Etkileşimli Haberler & Bilgilendirme Merkezi
   Reklamsız, 60fps Hareketli Panoramik Sahne, Kategori Filtreleri & 5 Kartlı Akış
   ========================================================================== */

(function () {
  const cfg = window.GAMMA_CONFIG;
  if (!cfg || !cfg.newsroom) return;

  const t = (key, fb) => (window.GAMMA_I18N ? window.GAMMA_I18N.t(key) : (fb || key));
  const rootPrefix = document.documentElement.getAttribute('data-root') || './';
  const resolveHref = (path) => {
    if (!path) return '#';
    if (/^(https?:|mailto:|#)/i.test(path)) return path;
    return `${rootPrefix}${path.replace(/^\.\//, '')}`;
  };
  const resolveAsset = (path) => {
    if (!path) return '';
    if (/^https?:/i.test(path)) return path;
    return `${rootPrefix}${path.replace(/^\.\//, '')}`;
  };
  const isReducedMotion = () =>
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.getAttribute('data-a11y-motion') === 'reduce';

  /* Shared 60fps Ambient Architectural Light Canvas Engine */
  const activeCanvases = new Map();
  let rafId = null;
  let globalT = 0;
  let lastTs = performance.now();

  const makeNodes = (count, seed) => {
    const out = [];
    let s = seed || 1337;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = 0; i < count; i++) {
      out.push({
        x: 0.44 + rnd() * 0.54,
        y: 0.12 + rnd() * 0.76,
        vx: (rnd() - 0.5) * 0.016,
        vy: (rnd() - 0.5) * 0.012,
        r: 1.5 + rnd() * 2.2,
        phase: rnd() * Math.PI * 2,
      });
    }
    return out;
  };

  function drawOverlay(entry, dt) {
    const { canvas, ctx, mode, nodes } = entry;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(120, Math.round(rect.width));
    const h = Math.max(100, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const speed = isReducedMotion() ? 0 : dt;
    const cx = w * 0.74;
    const cy = h * 0.50;

    if (mode === 'nt-rings') {
      [0.24, 0.36, 0.49].forEach((rf, idx) => {
        const rad = Math.min(w, h) * rf;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(94, 234, 212, ${(0.18 - idx * 0.04).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        const ang = globalT * (0.45 - idx * 0.12) + idx * 1.9;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(153, 246, 228, 0.85)';
        ctx.fill();
      });
    } else if (mode === 'nt-horizon') {
      for (let i = 0; i < 4; i++) {
        const y = h * (0.28 + i * 0.15) + Math.sin(globalT * 0.7 + i) * 5;
        const grad = ctx.createLinearGradient(w * 0.42, y, w * 0.96, y);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        grad.addColorStop(0.5, 'rgba(125, 211, 252, 0.24)');
        grad.addColorStop(1, 'rgba(45, 212, 191, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(w * 0.42, y);
        ctx.lineTo(w * 0.96, y);
        ctx.stroke();
      }
    } else {
      // Precision architectural telemetry nodes & soft hairline links
      nodes.forEach((n) => {
        n.x += n.vx * speed;
        n.y += n.vy * speed;
        if (n.x < 0.42 || n.x > 0.97) n.vx *= -1;
        if (n.y < 0.10 || n.y > 0.90) n.vy *= -1;
      });
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = (nodes[i].x - nodes[j].x) * w;
          const dy = (nodes[i].y - nodes[j].y) * h;
          const dist = Math.hypot(dx, dy);
          if (dist < 110) {
            ctx.strokeStyle = `rgba(45, 212, 191, ${((1 - dist / 110) * 0.22).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x * w, nodes[i].y * h);
            ctx.lineTo(nodes[j].x * w, nodes[j].y * h);
            ctx.stroke();
          }
        }
      }
      nodes.forEach((n) => {
        const pulse = 0.55 + Math.sin(globalT * 2 + n.phase) * 0.35;
        ctx.beginPath();
        ctx.arc(n.x * w, n.y * h, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(153, 246, 228, ${pulse.toFixed(3)})`;
        ctx.fill();
      });
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    if (!isReducedMotion()) globalT += dt;
    activeCanvases.forEach((entry, canvas) => {
      if (!document.body.contains(canvas)) {
        activeCanvases.delete(canvas);
        return;
      }
      drawOverlay(entry, dt);
    });
    if (activeCanvases.size > 0) rafId = requestAnimationFrame(loop);
    else rafId = null;
  }

  function registerCanvas(canvas, mode) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    activeCanvases.set(canvas, {
      canvas,
      ctx,
      mode: mode || 'nt-prism',
      nodes: makeNodes(14, (mode || 'nt').length * 733),
    });
    if (!rafId) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  }

  function attachParallax(el) {
    if (!el || el.dataset.pxBound) return;
    el.dataset.pxBound = '1';
    el.addEventListener('pointermove', (e) => {
      if (isReducedMotion()) return;
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
      const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
      el.style.setProperty('--ad-px', `${(-nx * 14).toFixed(2)}px`);
      el.style.setProperty('--ad-py', `${(-ny * 9).toFixed(2)}px`);
    }, { passive: true });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--ad-px', '0px');
      el.style.setProperty('--ad-py', '0px');
    }, { passive: true });
  }

  function runStoryAction(action) {
    if (action === 'open-a11y') {
      document.getElementById('gamma-a11y-fab')?.click();
    } else if (action === 'open-drawer') {
      document.getElementById('nav-drawer-toggle')?.click();
    }
  }

  /* Mount Newsroom Hub */
  const allNews = cfg.newsroom.items || [];
  const intervalMs = cfg.newsroom.rotationIntervalMs || 8400;

  document.querySelectorAll('[data-newsroom-mount]').forEach((mount) => {
    if (!allNews.length) return;
    let activeFilter = 'all';
    let idx = 0;
    let timer = null;
    let paused = false;

    const getVisible = () => (activeFilter === 'all'
      ? allNews
      : allNews.filter((it) => it.category === activeFilter));

    function renderNewsroom() {
      const items = getVisible();
      if (!items.length) return;
      const item = items[idx % items.length];
      const bgImg = resolveAsset(item.imagePath);
      const isAction = Boolean(item.action);
      const numStr = String((idx % items.length) + 1).padStart(2, '0');
      const totalStr = String(items.length).padStart(2, '0');

      const hitTagOpen = isAction
        ? `<button type="button" class="news-hero-hit" data-news-action="${item.action}">`
        : `<a class="news-hero-hit" href="${resolveHref(item.href)}">`;
      const hitTagClose = isAction ? '</button>' : '</a>';

      const prevAria = t('newsPrev', 'Önceki');
      const nextAria = t('newsNext', 'Sonraki');

      mount.innerHTML = `
        <div class="container">
          <div class="newsroom-head">
            <div class="newsroom-head-text">
              <div class="eyebrow">${t('newsroomEyebrow', 'Haberler & Bilgilendirme')}</div>
              <h2 class="section-title">${t('newsroomTitle', 'Noventura Technologies’ten gelişmeler ve site rehberi.')}</h2>
            </div>
            <div class="news-filter-pills" role="tablist" aria-label="${t('newsroomEyebrow', 'Haberler & Bilgilendirme')}">
              <button type="button" class="news-filter-pill${activeFilter === 'all' ? ' active' : ''}" data-news-filter="all" role="tab" aria-selected="${activeFilter === 'all'}">${t('newsFilterAll', 'Tümü')}</button>
              <button type="button" class="news-filter-pill${activeFilter === 'news' ? ' active' : ''}" data-news-filter="news" role="tab" aria-selected="${activeFilter === 'news'}">${t('newsFilterNews', 'Haberler')}</button>
              <button type="button" class="news-filter-pill${activeFilter === 'site' ? ' active' : ''}" data-news-filter="site" role="tab" aria-selected="${activeFilter === 'site'}">${t('newsFilterSite', 'Site Rehberi')}</button>
            </div>
          </div>

          <div class="news-hero-stage" style="--slide-accent:${item.accent || '#2DD4BF'}">
            ${hitTagOpen}
              <img class="promo-bg-img" src="${bgImg}" alt="${String(t(item.titleKey) || 'Noventura Technologies duyuru görseli').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}" />
              <canvas class="ad-live-canvas" aria-hidden="true"></canvas>
              <div class="promo-bg-scrim" aria-hidden="true"></div>
              <div class="news-hero-inner container">
                <div class="news-hero-copy">
                  <div class="news-hero-meta">
                    <span class="ad-tag-bar" aria-hidden="true"></span>
                    <span class="news-hero-tag">${t(item.tagKey)}</span>
                    <span class="promo-meta-dot" aria-hidden="true">·</span>
                    <span class="news-hero-status">${t(item.statusKey)}</span>
                  </div>
                  <h3 class="news-hero-title">${t(item.titleKey)}</h3>
                  <p class="news-hero-desc">${t(item.descKey)}</p>
                  <span class="ad-inline-cue news-inline-cue">${t(item.ctaKey)} <span class="ad-cue-arrow" aria-hidden="true">&#8599;</span></span>
                </div>
              </div>
            ${hitTagClose}

            <div class="news-nav-controls">
              <button type="button" class="news-nav-btn" data-news-dir="-1" aria-label="${prevAria}">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              </button>
              <span class="news-nav-counter" aria-live="polite">${numStr} / ${totalStr}</span>
              <button type="button" class="news-nav-btn" data-news-dir="1" aria-label="${nextAria}">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
              </button>
            </div>
          </div>

          <div class="news-story-strip" role="tablist" aria-label="${t('newsroomEyebrow', 'Haberler & Bilgilendirme')}">
            ${items.map((story, si) => {
              const isActive = si === (idx % items.length);
              return `
                <button type="button" class="news-story-tab${isActive ? ' is-active' : ''}" data-news-idx="${si}" style="--rot-ms:${intervalMs}ms" role="tab" aria-selected="${isActive}">
                  <span class="news-tab-progress" aria-hidden="true">${isActive ? '<span></span>' : ''}</span>
                  <span class="news-tab-meta">
                    <span class="news-tab-tag">${t(story.tagKey)}</span>
                    <span class="news-tab-idx">${String(si + 1).padStart(2, '0')}</span>
                  </span>
                  <span class="news-tab-title">${t(story.shortTitleKey)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;

      const stageEl = mount.querySelector('.news-hero-stage');
      attachParallax(stageEl);
      registerCanvas(mount.querySelector('.ad-live-canvas'), item.visual);

      mount.querySelectorAll('[data-news-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextFilter = btn.getAttribute('data-news-filter') || 'all';
          if (nextFilter === activeFilter) return;
          activeFilter = nextFilter;
          idx = 0;
          renderNewsroom();
          restartTimer();
        });
      });

      mount.querySelectorAll('[data-news-idx]').forEach((tab) => {
        tab.addEventListener('click', () => {
          idx = Number(tab.getAttribute('data-news-idx')) || 0;
          renderNewsroom();
          restartTimer();
        });
      });

      mount.querySelectorAll('[data-news-dir]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const dir = Number(btn.getAttribute('data-news-dir')) || 1;
          const len = getVisible().length;
          idx = (idx + dir + len) % len;
          renderNewsroom();
          restartTimer();
        });
      });

      const actionBtn = mount.querySelector('[data-news-action]');
      if (actionBtn) {
        actionBtn.addEventListener('click', () => runStoryAction(actionBtn.getAttribute('data-news-action')));
      }
    }

    function restartTimer() {
      if (timer) clearInterval(timer);
      timer = setInterval(() => {
        if (paused || isReducedMotion()) return;
        const len = getVisible().length;
        if (len <= 1) return;
        idx = (idx + 1) % len;
        renderNewsroom();
      }, intervalMs);
    }

    mount.addEventListener('mouseenter', () => { paused = true; });
    mount.addEventListener('mouseleave', () => { paused = false; });
    mount.addEventListener('focusin', () => { paused = true; });
    mount.addEventListener('focusout', () => { paused = false; });

    renderNewsroom();
    restartTimer();
    if (window.GAMMA_I18N) window.GAMMA_I18N.onChange(renderNewsroom);
  });
})();
