/* ==========================================================================
   Noventura Technologies (NT) — Interactive Architecture & Services Explorer
   ========================================================================== */

(function () {
  const shell = document.getElementById('nt-services-explorer');
  if (!shell) return;

  const t = (key, fb) => (window.GAMMA_I18N ? window.GAMMA_I18N.t(key) : (fb || key));
  const isReduced = () =>
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.getAttribute('data-a11y-motion') === 'reduce';

  const DOMAINS = {
    web: {
      code: 'NT-ARCH 01',
      titleKey: 'svcWebTitle',
      descKey: 'svcWebLong',
      chipKey: 'expChipWeb',
      deliverables: ['expWebD1', 'expWebD2', 'expWebD3', 'expWebD4'],
      layers: ['Presentation UI', 'Design System', 'Edge Caching', 'Performance & SEO'],
      color: [45, 212, 191],
    },
    mobile: {
      code: 'NT-ARCH 02',
      titleKey: 'svcMobileTitle',
      descKey: 'svcMobileLong',
      chipKey: 'expChipMobile',
      deliverables: ['expMobD1', 'expMobD2', 'expMobD3', 'expMobD4'],
      layers: ['iOS & Android UI', 'Offline Sync', 'Native Bridge', 'Store Release Pipeline'],
      color: [56, 189, 248],
    },
    systems: {
      code: 'NT-ARCH 03',
      titleKey: 'svcSysTitle',
      descKey: 'svcSysLong',
      chipKey: 'expChipSys',
      deliverables: ['expSysD1', 'expSysD2', 'expSysD3', 'expSysD4'],
      layers: ['API Gateway', 'Modular Core', 'Data Integrity', 'Observability'],
      color: [52, 211, 153],
    },
    'ux-a11y': {
      code: 'NT-ARCH 04',
      titleKey: 'svcUxTitle',
      descKey: 'svcUxLong',
      chipKey: 'expChipUx',
      deliverables: ['expUxD1', 'expUxD2', 'expUxD3', 'expUxD4'],
      layers: ['WCAG AAA Contrast', 'Keyboard & Motor Flow', '11-Lang RTL/LTR', 'Motion Ergonomics'],
      color: [125, 211, 252],
    },
  };

  let active = 'web';
  const hashId = (window.location.hash || '').replace('#', '');
  if (DOMAINS[hashId]) active = hashId;

  const codeEl = document.getElementById('exp-code');
  const titleEl = document.getElementById('exp-title');
  const descEl = document.getElementById('exp-desc');
  const delivEl = document.getElementById('exp-deliverables');
  const chipEl = document.getElementById('exp-chip');
  const layersEl = document.getElementById('exp-layers');
  const canvas = document.getElementById('nt-arch-canvas');
  const ctx = canvas?.getContext('2d');

  function syncUI() {
    const d = DOMAINS[active] || DOMAINS.web;
    shell.querySelectorAll('[data-exp-domain]').forEach((btn) => {
      const match = btn.getAttribute('data-exp-domain') === active;
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-selected', String(match));
    });
    if (codeEl) codeEl.textContent = d.code;
    if (titleEl) titleEl.textContent = t(d.titleKey);
    if (descEl) descEl.textContent = t(d.descKey);
    if (chipEl) chipEl.textContent = t(d.chipKey);
    if (delivEl) {
      delivEl.innerHTML = d.deliverables.map((k) => `
        <div class="nt-deliverable-item">
          <span class="nt-deliverable-dot" aria-hidden="true"></span>
          <span>${t(k)}</span>
        </div>
      `).join('');
    }
    if (layersEl) {
      layersEl.innerHTML = d.layers.map((l) => `<span class="nt-arch-layer-pill">${l}</span>`).join('');
    }
  }

  shell.querySelectorAll('[data-exp-domain]').forEach((btn) => {
    btn.addEventListener('click', () => {
      active = btn.getAttribute('data-exp-domain') || 'web';
      window.addEventListener('hashchange', () => {
    const id = (window.location.hash || '').replace('#', '');
    if (DOMAINS[id]) {
      active = id;
      syncUI();
      const target = document.getElementById('mimari-inceleyici');
      if (target && window.GAMMA_SCROLL) window.GAMMA_SCROLL.scrollTo(target, 600);
    }
  });

  syncUI();
      if (window.GAMMA_A11Y?.caption) {
        window.GAMMA_A11Y.caption(t(DOMAINS[active].titleKey), 'Noventura Technologies');
      }
    });
  });

  // Live isometric layered architecture stack visualizer
  let animT = 0;
  let last = performance.now();

  function drawArch(now) {
    if (!canvas || !ctx) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!isReduced()) animT += dt;

    const rect = canvas.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width));
    const h = Math.max(220, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const d = DOMAINS[active] || DOMAINS.web;
    const [r, g, b] = d.color;
    const cx = w * 0.5;
    const cy = h * 0.52;

    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.min(w, h) * 0.55);
    glow.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.24)`);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    const rx = Math.min(w * 0.28, 128);
    const ry = rx * 0.42;

    // Draw 4 precision isometric stacked layers
    for (let i = 3; i >= 0; i--) {
      const floatY = Math.sin(animT * 1.4 + i * 0.85) * 4;
      const ly = cy + (i - 1.5) * 34 + floatY;
      const activePulse = Math.floor(animT * 0.8) % 4 === (3 - i);

      ctx.beginPath();
      ctx.moveTo(cx, ly - ry);
      ctx.lineTo(cx + rx, ly);
      ctx.lineTo(cx, ly + ry);
      ctx.lineTo(cx - rx, ly);
      ctx.closePath();

      ctx.fillStyle = activePulse
        ? `rgba(${r}, ${g}, ${b}, 0.24)`
        : 'rgba(226, 240, 248, 0.08)';
      ctx.strokeStyle = activePulse
        ? `rgba(${r}, ${g}, ${b}, 0.82)`
        : `rgba(${r}, ${g}, ${b}, 0.28)`;
      ctx.lineWidth = activePulse ? 1.6 : 1;
      ctx.fill();
      ctx.stroke();

      // Vertical spine connector pulse
      if (i > 0) {
        ctx.beginPath();
        ctx.moveTo(cx, ly - ry * 0.4);
        ctx.lineTo(cx, ly - 34 + ry * 0.4);
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.35)`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    requestAnimationFrame(drawArch);
  }

  syncUI();
  if (window.GAMMA_I18N) window.GAMMA_I18N.onChange(syncUI);
  requestAnimationFrame(drawArch);
})();
