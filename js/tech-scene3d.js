/* ==========================================================================
   Noventura Technologies (NT) — Frameless 3D Architectural Glass Sculpture
   Scroll-Reactive Layered Frosted Slabs & Orbital Precision Rings
   ========================================================================== */

(function () {
  const canvases = Array.from(document.querySelectorAll('canvas[data-nt-scene]'));
  if (!canvases.length) return;

  const prefersReduced = () =>
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.getAttribute('data-a11y-motion') === 'reduce';

  const getPalette = () => {
    const t = document.documentElement.getAttribute('data-site-theme') || 'light';
    const isDark = ['dark', 'nordic', 'emerald', 'graphite'].includes(t);
    const accentMap = {
      light: [15, 118, 110],
      dark: [45, 212, 191],
      nordic: [56, 189, 248],
      platinum: [51, 65, 85],
      sandstone: [180, 83, 9],
      emerald: [16, 185, 129],
      ocean: [2, 132, 199],
      graphite: [245, 158, 11],
    };
    const [ar, ag, ab] = accentMap[t] || accentMap.light;
    return {
      isDark,
      ar,
      ag,
      ab,
      metal: isDark ? 'rgba(226, 236, 248,' : 'rgba(30, 44, 62,',
      glass: isDark ? 'rgba(241, 245, 249,' : 'rgba(255, 255, 255,',
      rim: isDark ? 'rgba(255, 255, 255,' : 'rgba(15, 23, 42,',
    };
  };

  let scrollY = window.scrollY || 0;
  let targetScroll = scrollY;
  let mx = 0;
  let my = 0;
  let tmx = 0;
  let tmy = 0;

  window.addEventListener('scroll', () => { targetScroll = window.scrollY || 0; }, { passive: true });
  window.addEventListener('pointermove', (e) => {
    tmx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    tmy = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  }, { passive: true });

  const scenes = canvases.map((canvas) => {
    const ctx = canvas.getContext('2d');
    const variant = canvas.getAttribute('data-nt-scene') || 'hero';
    return { canvas, ctx, variant, w: 0, h: 0, dpr: 1 };
  });

  const resizeAll = () => {
    scenes.forEach((s) => {
      const rect = s.canvas.getBoundingClientRect();
      s.dpr = Math.min(window.devicePixelRatio || 1, 2);
      s.w = Math.max(240, Math.round(rect.width));
      s.h = Math.max(200, Math.round(rect.height));
      s.canvas.width = Math.round(s.w * s.dpr);
      s.canvas.height = Math.round(s.h * s.dpr);
      s.ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
    });
  };
  resizeAll();
  window.addEventListener('resize', resizeAll, { passive: true });

  function project(x, y, z, yaw, pitch, cx, cy, scale) {
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const x1 = x * cyaw - z * syaw;
    const z1 = x * syaw + z * cyaw;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    const persp = 4.6 / (4.6 + z2);
    return { x: cx + x1 * scale * persp, y: cy + y2 * scale * persp, z: z2, p: persp };
  }

  function drawSlab(ctx, cx, cy, scale, yaw, pitch, opts, pal) {
    const { ox, oy, oz, sx, sy, sz, isAccent } = opts;
    const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
    const verts = [
      [-hx, -hy, -hz], [hx, -hy, -hz], [hx, hy, -hz], [-hx, hy, -hz],
      [-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz],
    ].map(([vx, vy, vz]) => project(vx + ox, vy + oy, vz + oz, yaw, pitch, cx, cy, scale));

    const faces = [
      { idx: [0, 1, 2, 3], shade: 0.92 },
      { idx: [4, 5, 6, 7], shade: 0.85 },
      { idx: [0, 1, 5, 4], shade: 1.0 },
      { idx: [2, 3, 7, 6], shade: 0.65 },
      { idx: [1, 2, 6, 5], shade: 0.78 },
      { idx: [0, 3, 7, 4], shade: 0.72 },
    ].map((f) => ({
      ...f,
      depth: f.idx.reduce((acc, i) => acc + verts[i].z, 0) / 4,
    })).sort((a, b) => b.depth - a.depth);

    faces.forEach((f) => {
      ctx.beginPath();
      f.idx.forEach((vi, k) => {
        if (k === 0) ctx.moveTo(verts[vi].x, verts[vi].y);
        else ctx.lineTo(verts[vi].x, verts[vi].y);
      });
      ctx.closePath();

      if (isAccent) {
        const alpha = (pal.isDark ? 0.22 : 0.16) * f.shade;
        ctx.fillStyle = `rgba(${pal.ar}, ${pal.ag}, ${pal.ab}, ${alpha.toFixed(3)})`;
        ctx.strokeStyle = `rgba(${pal.ar}, ${pal.ag}, ${pal.ab}, ${(pal.isDark ? 0.56 : 0.44).toFixed(3)})`;
      } else {
        const alpha = (pal.isDark ? 0.11 : 0.52) * f.shade;
        ctx.fillStyle = pal.isDark
          ? `rgba(218, 232, 246, ${alpha.toFixed(3)})`
          : `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.strokeStyle = `${pal.rim} ${(pal.isDark ? 0.20 : 0.15).toFixed(3)})`;
      }
      ctx.lineWidth = 1.1;
      ctx.fill();
      ctx.stroke();
    });
  }

  function renderScene(s, time) {
    const { ctx, w, h, variant } = s;
    ctx.clearRect(0, 0, w, h);
    const pal = getPalette();
    const cx = w * 0.52;
    const cy = h * 0.5;
    const scale = Math.min(w, h) * (variant === 'services' ? 0.29 : 0.27);
    const scrollPhase = Math.min(scrollY / 900, 1.4);

    // Subtle luminous architectural aura
    const aura = ctx.createRadialGradient(cx, cy, scale * 0.1, cx, cy, scale * 2.1);
    aura.addColorStop(0, `rgba(${pal.ar}, ${pal.ag}, ${pal.ab}, ${pal.isDark ? 0.18 : 0.12})`);
    aura.addColorStop(0.55, `rgba(${pal.ar}, ${pal.ag}, ${pal.ab}, ${pal.isDark ? 0.05 : 0.035})`);
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);

    const yaw = 0.56 + time * 0.18 + scrollPhase * 0.65 + mx * 0.22;
    const pitch = 0.42 + Math.sin(time * 0.35) * 0.06 + scrollPhase * 0.16 + my * 0.14;

    // Precision tilted orbital rings
    [1.42, 1.78].forEach((r, idx) => {
      ctx.beginPath();
      const segs = 72;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const tilt = idx === 0 ? 0.28 : -0.34;
        const rx = Math.cos(a) * r;
        const ry = Math.sin(a) * r * Math.sin(tilt);
        const rz = Math.sin(a) * r * Math.cos(tilt);
        const p = project(rx, ry, rz, yaw * (idx === 0 ? 1 : -0.65), pitch, cx, cy, scale);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = idx === 0
        ? `rgba(${pal.ar}, ${pal.ag}, ${pal.ab}, ${pal.isDark ? 0.34 : 0.28})`
        : `${pal.rim} ${pal.isDark ? 0.14 : 0.11})`;
      ctx.lineWidth = idx === 0 ? 1.25 : 0.9;
      ctx.stroke();

      // Traveling optical telemetry node on ring
      const nodeA = time * (idx === 0 ? 0.65 : -0.45) + idx * 2.1;
      const tilt = idx === 0 ? 0.28 : -0.34;
      const np = project(
        Math.cos(nodeA) * r,
        Math.sin(nodeA) * r * Math.sin(tilt),
        Math.sin(nodeA) * r * Math.cos(tilt),
        yaw * (idx === 0 ? 1 : -0.65),
        pitch,
        cx,
        cy,
        scale
      );
      ctx.beginPath();
      ctx.arc(np.x, np.y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${pal.ar}, ${pal.ag}, ${pal.ab}, 0.92)`;
      ctx.fill();
    });

    // Stacked architectural frosted glass & accent monolith layers
    const floatA = Math.sin(time * 0.9) * 0.08;
    const floatB = Math.cos(time * 0.75 + 1.1) * 0.08;
    const spread = 0.42 + scrollPhase * 0.18;

    const slabs = [
      { ox: 0.05, oy: spread + floatB, oz: -0.04, sx: 1.56, sy: 0.14, sz: 1.18, isAccent: false },
      { ox: -0.06, oy: 0.0 + floatA, oz: 0.05, sx: 1.32, sy: 0.16, sz: 1.04, isAccent: true },
      { ox: 0.08, oy: -spread - floatA * 0.8, oz: -0.02, sx: 1.08, sy: 0.13, sz: 0.86, isAccent: false },
      { ox: -0.32, oy: -spread * 1.55 + floatB, oz: 0.24, sx: 0.56, sy: 0.11, sz: 0.48, isAccent: true },
    ];

    // Sort slabs back-to-front by projected center depth
    slabs
      .map((sl) => ({ sl, d: project(sl.ox, sl.oy, sl.oz, yaw, pitch, cx, cy, scale).z }))
      .sort((a, b) => b.d - a.d)
      .forEach(({ sl }) => drawSlab(ctx, cx, cy, scale, yaw, pitch, sl, pal));
  }

  let rafId = null;
  let last = performance.now();
  let elapsed = 0;

  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const reduced = prefersReduced();
    if (!reduced) elapsed += dt;

    scrollY += (targetScroll - scrollY) * (reduced ? 1 : 0.08);
    mx += (tmx - mx) * (reduced ? 1 : 0.07);
    my += (tmy - my) * (reduced ? 1 : 0.07);

    scenes.forEach((s) => renderScene(s, elapsed));
    rafId = requestAnimationFrame(tick);
  }

  rafId = requestAnimationFrame(tick);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !rafId) {
      last = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  });
})();
