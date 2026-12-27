/* zichuanxu.me — Shared interactions, living orbital monogram, stippled crescent plates,
   glass specular highlights, lightbox, scrollspy indicator, reading progress, copy & toast. */
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stillParam = /[?&]still\b/.test(location.search);
  const still = stillParam || reduced.matches || !root.classList.contains('has-js');

  /* ------------------------------------------------------------------
     Toast helper
     ------------------------------------------------------------------ */
  let toastEl = document.getElementById('site-toast');
  let toastTimer = 0;
  function showToast(message) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.id = 'site-toast';
      toastEl.className = 'site-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }
  window.__toast = showToast;

  /* ------------------------------------------------------------------
     Trailing pointer orbit ring & click wave (fine pointer + motion only)
     ------------------------------------------------------------------ */
  (() => {
    const enabled = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)');
    const ring = document.createElement('div');
    ring.className = 'pointer-orbit';
    ring.setAttribute('aria-hidden', 'true');
    ring.hidden = true;
    document.body.append(ring);

    const hide = () => { ring.hidden = true; };
    const pos = (e) => `${e.clientX}px ${e.clientY}px`;

    document.addEventListener('pointermove', (e) => {
      if (stillParam || !enabled.matches || e.pointerType !== 'mouse' || e.buttons) return hide();
      const zoom = e.target.closest('.zoom-figure');
      const interactive = !zoom && e.target.closest('a[href], button:enabled, summary, [role="button"]');
      if (!zoom && !interactive && e.target.closest('p, blockquote, input, textarea, [contenteditable="true"], pre, code, .pub-authors, .prose li')) {
        return hide();
      }
      ring.style.translate = pos(e);
      ring.classList.toggle('over-link', !!interactive);
      ring.classList.toggle('over-zoom', !!zoom);
      ring.hidden = false;
    }, { passive: true });

    document.addEventListener('pointerdown', (e) => {
      if (stillParam || !enabled.matches || e.pointerType !== 'mouse' || e.button !== 0) return;
      const wave = document.createElement('div');
      wave.className = 'pointer-wave';
      wave.setAttribute('aria-hidden', 'true');
      wave.style.translate = pos(e);
      document.body.append(wave);
      setTimeout(() => wave.remove(), 480);
    }, { passive: true });

    root.addEventListener('pointerleave', hide);
    document.addEventListener('pointercancel', hide);
    addEventListener('blur', hide);
    addEventListener('scroll', hide, { passive: true });
    enabled.addEventListener?.('change', () => {
      hide();
      document.querySelectorAll('.pointer-wave').forEach((w) => w.remove());
    });
  })();

  /* ------------------------------------------------------------------
     Pointer-driven glass specular rim sheen & row spotlight
     ------------------------------------------------------------------ */
  const glassSurfaces = document.querySelectorAll('.glass-monogram, .glass-nav, .theme-toggle, .back-to-top');
  glassSurfaces.forEach((surface) => {
    surface.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || still) return;
      const r = surface.getBoundingClientRect();
      surface.style.setProperty('--shine-x', `${e.clientX - r.left}px`);
      surface.style.setProperty('--shine-y', `${e.clientY - r.top}px`);
    }, { passive: true });
  });

  const main = document.getElementById('main');
  if (main) {
    main.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || still) return;
      const row = e.target.closest('.spot-row');
      if (!row) return;
      const r = row.getBoundingClientRect();
      row.style.setProperty('--light', `${e.clientX - r.left + 14}px`);
      row.style.setProperty('--light-y', `${e.clientY - r.top - 2}px`);
    }, { passive: true });
  }

  /* ------------------------------------------------------------------
     Floating glass pill navigation indicator + scrolled state + progress
     ------------------------------------------------------------------ */
  const header = document.querySelector('.glass-header');
  const nav = document.querySelector('.glass-nav');
  const navLinks = nav ? [...nav.querySelectorAll('a')] : [];
  const indicator = nav?.querySelector('.glass-nav-indicator');
  const progress = document.querySelector('.reading-progress');
  const backToTop = document.getElementById('back-to-top');
  const spyLinks = navLinks.filter((a) => a.hasAttribute('data-spy'));

  function moveIndicator(link, instant = false) {
    if (!indicator || !link) return;
    const width = link.offsetWidth;
    const left = link.offsetLeft;
    if (!width) return;
    if (instant) indicator.classList.remove('is-ready');
    indicator.style.width = `${width}px`;
    indicator.style.transform = `translateX(${left}px)`;
    indicator.style.opacity = '1';
    if (nav && nav.scrollWidth > nav.clientWidth) {
      const targetLeft = left - (nav.clientWidth - width) / 2;
      nav.scrollTo({ left: Math.max(0, targetLeft), behavior: instant || still ? 'instant' : 'smooth' });
    }
    if (instant) {
      requestAnimationFrame(() => indicator.classList.add('is-ready'));
    }
  }

  function setActiveNav(link, instant = false) {
    if (!link) return;
    navLinks.forEach((item) => {
      if (item === link) item.setAttribute('aria-current', item.hasAttribute('data-spy') ? 'location' : 'page');
      else item.removeAttribute('aria-current');
    });
    moveIndicator(link, instant);
  }

  let scrollQueued = false;
  let initialized = false;
  function updateScrollUI(instant = false) {
    scrollQueued = false;
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 24);
    }
    if (progress) {
      const max = document.documentElement.scrollHeight - innerHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      progress.style.transform = `scaleX(${pct})`;
    }
    if (backToTop) {
      backToTop.classList.toggle('visible', scrollY > 360);
    }
    const snap = instant || !initialized;
    if (spyLinks.length) {
      const line = Math.min(200, innerHeight * 0.28);
      let active = spyLinks[0];
      for (const link of spyLinks) {
        const target = document.getElementById(link.dataset.spy);
        if (target && target.getBoundingClientRect().top <= line) active = link;
      }
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 16) {
        active = spyLinks[spyLinks.length - 1];
      }
      setActiveNav(active, snap);
    } else if (navLinks.length) {
      const current = navLinks.find((a) => a.hasAttribute('aria-current')) || null;
      if (current) moveIndicator(current, snap);
      else if (indicator) indicator.style.opacity = '0';
    }
    initialized = true;
  }

  function scheduleScrollUI() {
    if (!scrollQueued) {
      scrollQueued = true;
      requestAnimationFrame(() => updateScrollUI(false));
    }
  }

  addEventListener('scroll', scheduleScrollUI, { passive: true });
  addEventListener('resize', () => updateScrollUI(true), { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => updateScrollUI(true));
  }
  updateScrollUI(true);

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' });
    });
  }

  /* ------------------------------------------------------------------
     In-page clean hash navigation (homepage sections without URL pollution)
     ------------------------------------------------------------------ */
  const legacy = {
    'stop-initial-s': 'initial-s',
    'stop-rakuten': 'rakuten',
    'stop-dameng': 'dameng',
    'stop-nsfocus': 'nsfocus',
    'stop-vt': 'virginia-tech',
    'edu-osaka': 'osaka',
    'edu-wqu': 'worldquant',
    'edu-hust': 'hust',
    'pub-toolbottleneckbench': 'toolbottleneckbench',
  };

  function resolveTarget(hash) {
    let id = (hash || '').replace(/^#/, '');
    try { id = decodeURIComponent(id); } catch (_) { return null; }
    return id ? document.getElementById(legacy[id] || id) : null;
  }

  function cleanHash() {
    if (location.hash) {
      history.replaceState(history.state, '', location.pathname + location.search);
    }
  }

  function scrollToEl(el, smooth) {
    el.scrollIntoView({ behavior: smooth && !still ? 'smooth' : 'instant', block: 'start' });
    if (!el.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) {
      el.setAttribute('tabindex', '-1');
    }
    el.focus({ preventScroll: true });
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const el = resolveTarget(a.getAttribute('href'));
    if (!el) return;
    e.preventDefault();
    if (a.hasAttribute('data-spy')) setActiveNav(a);
    scrollToEl(el, true);
    cleanHash();
  });

  function arriveAtHash(later) {
    if (!location.hash) return;
    const el = resolveTarget(location.hash);
    if (el) (later ? requestAnimationFrame : (fn) => fn())(() => scrollToEl(el, !later));
    cleanHash();
  }
  arriveAtHash(true);
  addEventListener('hashchange', () => arriveAtHash(false));

  /* ------------------------------------------------------------------
     Copy email & BibTeX toggles / copy buttons
     ------------------------------------------------------------------ */
  async function copyText(text, okMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast(okMsg);
        return true;
      }
    } catch (_) {}
    // Fallback textarea copy
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(okMsg);
      return true;
    } catch (_) {
      showToast('Press Cmd+C to copy');
      return false;
    }
  }

  document.querySelectorAll('[data-copy-email]').forEach((el) => {
    let resetTimer = 0;
    const origHint = el.getAttribute('data-hint');
    el.addEventListener('click', async (e) => {
      e.preventDefault();
      const addr = el.dataset.copyEmail || 'zichuanxu28@gmail.com';
      const ok = await copyText(addr, `Copied ${addr}`);
      if (!ok) return;
      el.classList.add('is-copied');
      if (origHint) el.setAttribute('data-hint', 'Copied!');
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        el.classList.remove('is-copied');
        if (origHint) el.setAttribute('data-hint', origHint);
      }, 1800);
    });
  });

  document.querySelectorAll('[aria-controls^="bib-"]').forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      panel.classList.toggle('open', open);
    });
  });

  document.querySelectorAll('[data-copy-from]').forEach((btn) => {
    let resetTimer = 0;
    btn.addEventListener('click', async () => {
      const src = document.getElementById(btn.dataset.copyFrom);
      if (!src) return;
      const ok = await copyText(src.textContent, 'BibTeX copied');
      if (!ok) return;
      const label = btn.querySelector('.btn-label');
      btn.classList.add('is-copied');
      if (label) label.textContent = 'Copied';
      else btn.textContent = 'Copied';
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        btn.classList.remove('is-copied');
        if (label) label.textContent = 'Copy';
        else btn.textContent = 'Copy';
      }, 1800);
    });
  });

  /* ------------------------------------------------------------------
     Publication Figure Lightbox (<dialog id="figure-view">)
     ------------------------------------------------------------------ */
  const figDialog = document.getElementById('figure-view');
  if (figDialog) {
    const figImg = figDialog.querySelector('.lightbox-img');
    const figTitle = figDialog.querySelector('.lightbox-title');
    const figRaw = figDialog.querySelector('.lightbox-raw');
    const figClose = figDialog.querySelector('.lightbox-close');

    document.querySelectorAll('.zoom-figure').forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.dataset.full;
        const title = btn.dataset.title || '';
        figImg.src = src;
        figImg.alt = title ? `Figure from ${title}` : '';
        if (figTitle) figTitle.textContent = title;
        if (figRaw) figRaw.href = src;
        figDialog.showModal();
      });
    });

    figClose?.addEventListener('click', () => figDialog.close());
    figDialog.addEventListener('click', (e) => {
      if (e.target === figDialog) figDialog.close();
    });
  }

  /* Fibonacci sphere: n evenly spaced points [x, y, z], for the monogram and the hero */
  const spherePoints = (n) => Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    const t = i * 2.399963;
    return [Math.cos(t) * r, y, Math.sin(t) * r];
  });

  /* ------------------------------------------------------------------
     Stippled forms, for the hero and the section headings. Each `make(n)` returns
     about n points [x, y, z], grouped into strands that are drawn as one thread.
     ------------------------------------------------------------------ */
  const TAU = Math.PI * 2;
  const times = (n, f) => Array.from({ length: Math.round(n) }, (_, i) => f(i));
  const noise = (i) => { const h = Math.sin(i * 127.1 + 3.7) * 43758.5453; return h - Math.floor(h); };

  const forms = {
    // Memory. Hopf fibration: every ring is linked through every other ring
    rings: { tilt: 0.62, make: (n) => times(32, (k) => {
      const inner = k < 10;
      const eta = inner ? 0.4 : 0.82;
      const phase = TAU * (inner ? k / 10 : (k - 10) / 22);
      return times(n / 32, (i) => {
        const t = (TAU * i) / (n / 32 - 1);
        const w = 1 - Math.sin(eta) * Math.sin(t + phase);
        return [(Math.cos(eta) * Math.cos(t)) / w, (Math.sin(eta) * Math.cos(t + phase)) / w, (Math.cos(eta) * Math.sin(t)) / w];
      });
    }) },

    // Tools. Four trunks from one point, each forking five times: 128 tips
    coral: { tilt: 0.3, make: (n) => {
      const strands = [];
      const per = Math.round(n / 252);
      const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const mix = (a, b, p, q) => a.map((v, i) => v * p + b[i] * q);
      const grow = (from, dir, side, len, level) => {
        const to = mix(from, dir, 1, len);
        strands.push(times(per, (i) => mix(from, to, 1 - i / (per - 1), i / (per - 1))));
        if (level === 5) return;
        const up = cross(dir, side);
        for (const sign of [-1, 1]) {
          const bend = 0.42 + 0.26 * noise(strands.length);
          const next = mix(dir, side, Math.cos(bend), sign * Math.sin(bend));
          grow(to, next, mix(up, cross(next, up), Math.cos(0.4), Math.sin(0.4)), len * (0.74 + 0.16 * noise(strands.length + 400)), level + 1);
        }
      };
      const q = Math.sqrt(1 / 3);
      for (const [a, b, c] of [[q, q, q], [q, -q, -q], [-q, q, -q], [-q, -q, q]]) {
        grow([0, 0, 0], [a, b, c], [a * Math.SQRT1_2, b * Math.SQRT1_2, -c * Math.SQRT2], 1, 0);
      }
      return strands;
    } },

    // Agent. Halvorsen attractor: three lobes, one path that never repeats
    orbit: { tilt: 0.95, make: (n) => {
      let [x, y, z] = [-1.48, -1.51, 2.04];
      const path = [];
      for (let i = 0; path.length < n; i++) {
        const dx = -1.4 * x - 4 * y - 4 * z - y * y;
        const dy = -1.4 * y - 4 * z - 4 * x - z * z;
        const dz = -1.4 * z - 4 * x - 4 * y - x * x;
        x += dx * 0.001; y += dy * 0.001; z += dz * 0.001;
        // turn the (1,1,1) symmetry axis upright, so the lobes spin like a wheel
        if (i > 4000 && i % 12 === 0) path.push([(x - y) / Math.SQRT2, (x + y + z) / Math.sqrt(3), (x + y - 2 * z) / Math.sqrt(6)]);
      }
      return [path];
    } },

    // Benchmark. Gyroid: one folded surface, sampled on a fixed grid and filled from the bottom up (4th value = fill order)
    lattice: { tilt: 0.5, make: () => {
      const pts = [];
      const G = 32;
      const L = 7.6;
      for (let i = 0; i < G ** 3; i++) {
        let p = [i % G, Math.floor(i / G) % G, Math.floor(i / G / G)].map((v) => (v / (G - 1) - 0.5) * L);
        for (let step = 0; step < 3; step++) {
          const [sn, cs] = [p.map(Math.sin), p.map(Math.cos)];
          const g = sn[0] * cs[1] + sn[1] * cs[2] + sn[2] * cs[0];
          if (!step && Math.abs(g) > 0.16) { p = null; break; }
          const d = [cs[0] * cs[1] - sn[2] * sn[0], cs[1] * cs[2] - sn[0] * sn[1], cs[2] * cs[0] - sn[1] * sn[2]];
          const m = g / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2);
          p = p.map((v, a) => v - m * d[a]);
        }
        if (p) pts.push([[...p, -p[1]]]);
      }
      return pts;
    } },

    // Section headings
    ripple: { tilt: 0.62, make: (n) => times(9, (k) => times((n * (k + 1)) / 45, (i) => {
      const t = (TAU * i) / ((n * (k + 1)) / 45 - 1);
      return [Math.cos(t) * (k + 1), 1.5 * Math.cos(k * 1.5) * (1 - k / 12), Math.sin(t) * (k + 1)];
    })) },
    pages: { tilt: 0.5, make: (n) => times(5, (k) => times(6, (row) => times(n / 30, (i) => {
      const u = i / (n / 30 - 1);
      const open = 0.3 + (k / 4) * 2.54 + (k / 4 - 0.5) * 1.1 * u * u;
      return [u * Math.cos(open), -u * Math.sin(open), (row / 5 - 0.5) * 1.5];
    }))).flat() },
    knot: { tilt: 1.05, make: (n) => [times(n, (i) => {
      const t = (TAU * i) / (n - 1);
      const r = 1 + 0.42 * Math.cos(8 * t);
      return [r * Math.cos(3 * t), 0.42 * Math.sin(8 * t), r * Math.sin(3 * t)];
    })] },
    spiral: { tilt: 0.6, make: (n) => times(2, (k) => times(n / 2, (i) => {
      const u = i / (n / 2 - 1);
      const t = u * TAU * 2.5 + k * Math.PI;
      return [0.56 * Math.cos(t), 0.95 - 1.9 * u, 0.56 * Math.sin(t)];
    })) },
    seeds: { tilt: 0.95, make: (n) => times(n, (i) => {
      const r = Math.sqrt((i + 0.5) / n);
      return [[r * Math.cos(i * 2.399963), 0.45 * r * r, r * Math.sin(i * 2.399963), noise(i % 21)]]; // colour whole spiral arms
    }) },
    burst: { tilt: 0.3, make: (n) => spherePoints(48).map((d, k) => times(n / 48, (i) => {
      const r = (0.18 + (0.82 * i) / (n / 48 - 1)) * (0.62 + 0.38 * noise(k));
      return d.map((v) => v * r);
    })) },
  };

  // Centre a form, fit it to the unit ball, and rank its dots: colouring rank < share
  // lights whole strands one after another, and exactly that share of the dots.
  function buildForm(name, n) {
    const { tilt, make } = forms[name];
    const strands = make(n);
    const pts = strands.flat();
    const mid = [0, 1, 2].map((a) => {
      const v = pts.map((p) => p[a]);
      return (Math.min(...v) + Math.max(...v)) / 2;
    });
    const fit = 1 / Math.max(...pts.map((p) => Math.hypot(p[0] - mid[0], p[1] - mid[1], p[2] - mid[2])));
    const xyz = new Float32Array(pts.length * 3);
    pts.forEach((p, i) => mid.forEach((m, a) => { xyz[i * 3 + a] = (p[a] - m) * fit; }));
    const head = new Uint8Array(pts.length);
    const order = [];
    let at = 0;
    strands.forEach((strand, k) => {
      head[at] = 1;
      strand.forEach((p, i) => order.push([p[3] ?? noise(k) + i * 1e-7, at + i]));
      at += strand.length;
    });
    const rank = new Float32Array(pts.length);
    order.sort((a, b) => a[0] - b[0]).forEach(([, i], r) => { rank[i] = r / pts.length; });
    return { tilt, xyz, head, rank, count: pts.length };
  }

  // Draw a form at (x, y) with radius r, seen from above. `thread` is the opacity of the strand lines.
  function drawForm(ctx, form, { xyz = form.xyz, x, y, r, spin, share, tone, ink, dot, thread }) {
    const LEVELS = 5;
    const paths = times(LEVELS * 2, () => new Path2D());
    const lines = [new Path2D(), new Path2D()];
    const [cs, sn, ct, st] = [Math.cos(spin), Math.sin(spin), Math.cos(form.tilt), Math.sin(form.tilt)];
    let px = 0;
    let py = 0;
    for (let i = 0; i < form.count; i++) {
      const x0 = xyz[i * 3];
      const y0 = xyz[i * 3 + 1];
      const z0 = xyz[i * 3 + 2];
      const z1 = z0 * cs - x0 * sn;
      const z = z1 * ct - y0 * st;
      const near = Math.min(0.999, Math.max(0, (z + 1) / 2));
      const zoom = r * (0.92 + 0.08 * z);
      const sx = x + (x0 * cs + z0 * sn) * zoom;
      const sy = y + (y0 * ct + z1 * st) * zoom;
      const hot = form.rank[i] < share ? 1 : 0;
      const size = dot * (0.6 + 0.7 * near) * (hot ? 1.12 : 1);
      const path = paths[hot * LEVELS + Math.floor(near * LEVELS)];
      path.moveTo(sx + size, sy);
      path.arc(sx, sy, size, 0, TAU);
      if (thread && !form.head[i]) {
        lines[hot].moveTo(px, py);
        lines[hot].lineTo(sx, sy);
      }
      px = sx;
      py = sy;
    }
    ctx.lineWidth = 0.8;
    lines.forEach((path, hot) => {
      ctx.globalAlpha = thread * (hot ? 1 : 0.7);
      ctx.strokeStyle = hot ? tone : ink;
      ctx.stroke(path);
    });
    paths.forEach((path, k) => {
      const hot = k >= LEVELS;
      const near = (k % LEVELS) / (LEVELS - 1);
      ctx.globalAlpha = hot ? 0.34 + 0.66 * near : 0.14 + 0.42 * near;
      ctx.fillStyle = hot ? tone : ink;
      ctx.fill(path);
    });
    ctx.globalAlpha = 1;
  }

  const palette = () => {
    const cs = getComputedStyle(root);
    const css = (name) => cs.getPropertyValue(name).trim();
    return { ink: css('--ink'), accent: css('--accent'), loss: css('--chart-b'), guide: css('--guide') };
  };
  // Match a canvas to its CSS size and the screen's pixel density
  const fitCanvas = (canvas, ctx) => {
    const d = Math.min(3, devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * d);
    canvas.height = Math.round(canvas.clientHeight * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
  };

  /* ------------------------------------------------------------------
     Hero stage: the dots flow into the selected topic's form, then the
     coloured share moves from the result's "before" to its "after".
     ------------------------------------------------------------------ */
  (() => {
    const stage = document.querySelector('.stage');
    const canvas = stage?.querySelector('canvas');
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    const DOTS = 2600;
    const MORPH = 1300;
    const HOLD = 900;
    const FILL = 1500;
    const tabs = [...stage.querySelectorAll('[role="tab"]')];
    const results = tabs.map((tab) => ({
      from: tab.dataset.from / 100,
      to: tab.dataset.to / 100,
      loss: 'loss' in tab.dataset,
      panel: document.getElementById(tab.getAttribute('aria-controls')),
    }));
    const built = {};
    const formOf = (i) => (built[i] ??= buildForm(tabs[i].dataset.form, DOTS));

    let active = 0;
    let age = still ? Infinity : 0; // ms since the topic was selected
    let start = new Float32Array(spherePoints(DOTS).flat()); // where the dots flow from
    let spin = 0.5;
    let clock = 0;
    let frame = 0;
    let last = 0;
    let visible = true;
    let color = {};

    // the dots' positions right now, on their way from `start` to the form
    function place(form) {
      if (age >= MORPH) return form.xyz;
      const held = start.length / 3;
      const out = new Float32Array(form.count * 3);
      for (let i = 0; i < form.count; i++) {
        const t = Math.min(1, Math.max(0, (age - 400 * noise(i)) / (MORPH - 400)));
        const m = t * t * (3 - 2 * t);
        const s = Math.floor((i * held) / form.count) * 3;
        for (let a = 0; a < 3; a++) out[i * 3 + a] = start[s + a] * (1 - m) + form.xyz[i * 3 + a] * m;
      }
      return out;
    }

    function draw() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const chips = Math.max(...tabs.map((tab) => tab.offsetWidth));
      const r = Math.min(h * 0.49, (w - chips) * 0.47);
      const cx = w - r - 4;
      const cy = h / 2;
      const { from, to, loss } = results[active];
      const tone = loss ? color.loss : color.accent;
      const t = Math.min(1, Math.max(0, (age - HOLD) / FILL));
      ctx.clearRect(0, 0, w, h);

      // topic lines fade out inside the form; pulses run along the selected one
      tabs.forEach((tab, i) => {
        const x0 = tab.offsetLeft + tab.offsetWidth + 7;
        const y0 = tab.offsetTop + tab.offsetHeight / 2;
        const x1 = cx - r * 0.42;
        const y1 = cy + (i - (tabs.length - 1) / 2) * r * 0.2;
        const xm = (x0 + x1) / 2;
        const on = i === active;
        const fade = ctx.createLinearGradient(x0, 0, x1, 0);
        fade.addColorStop(0.35, on ? tone : color.guide);
        fade.addColorStop(1, 'transparent');
        ctx.globalAlpha = 1;
        ctx.strokeStyle = fade;
        ctx.lineWidth = on ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.bezierCurveTo(xm, y0, xm, y1, x1, y1);
        ctx.stroke();
        if (!on || still) return;
        ctx.fillStyle = tone;
        for (let k = 0; k < 2; k++) {
          const s = (clock * 0.00042 + k / 2) % 1;
          const q = 1 - s;
          ctx.globalAlpha = Math.sin(s * Math.PI);
          ctx.beginPath();
          ctx.arc(q ** 3 * x0 + 3 * q * s * xm + s ** 3 * x1, (q ** 3 + 3 * q * q * s) * y0 + (3 * q * s * s + s ** 3) * y1, 2.8, 0, TAU);
          ctx.fill();
        }
      });

      const form = formOf(active);
      drawForm(ctx, form, {
        xyz: place(form),
        x: cx, y: cy, r, spin, tone,
        ink: color.ink,
        dot: r / 118,
        share: from + (to - from) * (1 - (1 - t) ** 3),
        thread: 0.3 * Math.min(1, Math.max(0, (age - MORPH * 0.7) / 600)),
      });
    }

    function tick(time) {
      if (!last || time - last >= 32) {
        const dt = last ? Math.min(60, time - last) : 0;
        last = time;
        age += dt;
        clock += dt;
        spin += dt * 0.00026;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }

    function refresh() {
      cancelAnimationFrame(frame);
      last = 0;
      if (document.hidden || !visible || !canvas.clientWidth) return;
      color = palette();
      fitCanvas(canvas, ctx);
      draw();
      if (!still) frame = requestAnimationFrame(tick);
    }

    function select(i, focus = false) {
      const next = (i + tabs.length) % tabs.length;
      if (next !== active && !still) {
        start = place(formOf(active)).slice();
        age = 0;
      }
      active = next;
      tabs.forEach((tab, k) => {
        const on = k === active;
        tab.classList.toggle('on', on);
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        results[k].panel.hidden = !on;
      });
      if (focus) tabs[active].focus();
      if (still) draw();
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i));
      tab.addEventListener('keydown', (e) => {
        const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        select(to, true);
      });
    });
    stage.querySelectorAll('[data-step]').forEach((btn) => {
      btn.addEventListener('click', () => select(active + Number(btn.dataset.step)));
    });

    new ResizeObserver(refresh).observe(canvas);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    }).observe(canvas);
    document.addEventListener('visibilitychange', refresh);
    document.addEventListener('themechange', () => requestAnimationFrame(refresh));
    matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => requestAnimationFrame(refresh));
    document.fonts?.ready.then(refresh);
  })();

  /* ------------------------------------------------------------------
     Homepage section ornaments: one small form on each heading's line.
     They turn only while the page scrolls.
     ------------------------------------------------------------------ */
  (() => {
    if (!document.getElementById('about-me')) return;
    const names = { news: 'ripple', publications: 'pages', blog: 'knot', experience: 'spiral', education: 'seeds', honors: 'burst' };
    const arts = Object.entries(names).flatMap(([id, name]) => {
      const rule = document.querySelector(`#${id} .sec-head .rule`);
      if (!rule) return [];
      const canvas = document.createElement('canvas');
      canvas.className = 'sec-art';
      canvas.setAttribute('aria-hidden', 'true');
      rule.after(canvas);
      return [{ canvas, ctx: canvas.getContext('2d'), form: buildForm(name, 600) }];
    });

    let color = palette();
    let queued = false;
    function draw() {
      queued = false;
      for (const { canvas, ctx, form } of arts) {
        const box = canvas.getBoundingClientRect();
        if (!box.width || (!still && (box.bottom < 0 || box.top > innerHeight))) continue;
        const c = box.width / 2;
        ctx.clearRect(0, 0, box.width, box.height);
        drawForm(ctx, form, {
          x: c, y: c, r: c - 2,
          spin: still ? 0.6 : 0.6 + (box.top / innerHeight - 0.5) * 2.2,
          share: 0.24, tone: color.accent, ink: color.ink, dot: c / 52, thread: 0.32,
        });
      }
    }
    const queue = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(draw);
    };
    const refresh = () => {
      color = palette();
      arts.forEach(({ canvas, ctx }) => fitCanvas(canvas, ctx));
      queue();
    };
    refresh();
    addEventListener('resize', refresh);
    if (!still) addEventListener('scroll', queue, { passive: true });
    document.addEventListener('themechange', () => requestAnimationFrame(refresh));
    matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => requestAnimationFrame(refresh));
  })();

  /* ------------------------------------------------------------------
     Header animated Canvas monogram: mini rotating stippled orbital mark
     Fuses Between's stippled celestial sphere with a Klein-blue satellite.
     ------------------------------------------------------------------ */
  (() => {
    const home = document.querySelector('.glass-monogram');
    const canvas = home?.querySelector('canvas');
    if (!home || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const tau = Math.PI * 2;
    const pts = spherePoints(84);

    let phase = 0.7;
    let scrollSpin = 0;
    let speed = 1;
    let targetSpeed = 1;
    let frame = 0;
    let last = 0;

    function colors() {
      const cs = getComputedStyle(root);
      return {
        ink: cs.getPropertyValue('--ink').trim() || '#1F201E',
        blue: cs.getPropertyValue('--accent').trim() || '#1834D4',
        guide: cs.getPropertyValue('--frame').trim() || '#8C908E',
      };
    }

    function draw() {
      const scale = canvas.width / 48;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, 48, 48);
      const { ink, blue, guide } = colors();
      const cx = 24;
      const cy = 24;
      const R = 10.6;

      // Subtle architectural square brackets flanking the orbital sphere
      ctx.strokeStyle = guide;
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'square';
      ctx.beginPath();
      ctx.moveTo(9.5, 11); ctx.lineTo(5.5, 11); ctx.lineTo(5.5, 37); ctx.lineTo(9.5, 37);
      ctx.moveTo(38.5, 11); ctx.lineTo(42.5, 11); ctx.lineTo(42.5, 37); ctx.lineTo(38.5, 37);
      ctx.stroke();

      // Back half of tilted elliptical orbit
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.42);
      ctx.strokeStyle = guide;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(0, 0, 16.5, 5.4, 0, Math.PI, tau);
      ctx.stroke();
      ctx.restore();

      // Rotating stippled sphere (responds smoothly to scroll as well)
      const angle = phase + scrollSpin;
      const ca = Math.cos(angle);
      const sa = Math.sin(angle);
      const tilt = 0.28;
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      ctx.fillStyle = ink;
      for (let i = 0; i < pts.length; i++) {
        const [x0, y0, z0] = pts[i];
        const x1 = x0 * ca + z0 * sa;
        const z1 = -x0 * sa + z0 * ca;
        const y2 = y0 * ct - z1 * st;
        const z2 = y0 * st + z1 * ct;
        if (z2 <= -0.05) continue;
        // Light from upper-left: stipple slightly denser on shadowed side
        const lit = x1 * -0.5 + y2 * -0.55 + z2 * 0.65;
        const shade = 0.3 + 0.7 * Math.max(0, 1 - Math.max(0, lit) * 0.72);
        ctx.globalAlpha = (0.28 + 0.65 * Math.max(0, z2)) * shade;
        ctx.beginPath();
        ctx.arc(cx + x1 * R, cy + y2 * R, 0.72 + 0.25 * Math.max(0, z2), 0, tau);
        ctx.fill();
      }

      // Front half of tilted orbit + Klein-blue satellite
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.42);
      ctx.strokeStyle = ink;
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(0, 0, 16.5, 5.4, 0, 0, Math.PI);
      ctx.stroke();

      const orbAngle = (phase + scrollSpin) * 1.45;
      const sx = 16.5 * Math.cos(orbAngle);
      const sy = 5.4 * Math.sin(orbAngle);
      ctx.globalAlpha = 1;
      ctx.fillStyle = blue;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.35, 0, tau);
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    function tick(now) {
      frame = 0;
      if (!last || now - last >= 32) {
        speed += (targetSpeed - speed) * 0.14;
        scrollSpin += (scrollY * 0.0022 - scrollSpin) * 0.08;
        phase += Math.min(60, last ? now - last : 0) * 0.00055 * speed;
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }

    function refresh() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      if (document.hidden || !canvas.offsetWidth) return;
      const d = Math.max(2, Math.ceil(devicePixelRatio || 1));
      canvas.width = 48 * d;
      canvas.height = 48 * d;
      draw();
      if (!still) frame = requestAnimationFrame(tick);
    }

    home.addEventListener('pointerenter', () => { targetSpeed = 2.8; });
    home.addEventListener('pointerleave', () => { targetSpeed = 1; });
    reduced.addEventListener?.('change', refresh);
    document.addEventListener('visibilitychange', refresh);
    document.addEventListener('themechange', () => requestAnimationFrame(refresh));
    matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => requestAnimationFrame(refresh));
    new ResizeObserver(refresh).observe(home);
    refresh();
  })();

  /* ------------------------------------------------------------------
     Stippled crescent moon plate (Footer & 404 — preserved Between DNA)
     ------------------------------------------------------------------ */
  const crescents = [...document.querySelectorAll('canvas[data-art="crescent"]')];
  if (crescents.length) {
    const rng = (seed) => () => {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const hash = (x, y, z) => {
      const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
      return h - Math.floor(h);
    };
    const sm = (t) => t * t * (3 - 2 * t);
    const mix = (a, b, t) => a + (b - a) * t;
    const noise = (x, y, z) => {
      const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
      const u = sm(x - xi), v = sm(y - yi), w = sm(z - zi);
      return mix(
        mix(mix(hash(xi, yi, zi), hash(xi + 1, yi, zi), u), mix(hash(xi, yi + 1, zi), hash(xi + 1, yi + 1, zi), u), v),
        mix(mix(hash(xi, yi, zi + 1), hash(xi + 1, yi, zi + 1), u), mix(hash(xi, yi + 1, zi + 1), hash(xi + 1, yi + 1, zi + 1), u), v),
        w
      );
    };
    const fbm = (x, y, z, o) => {
      let a = 0.5, f = 1, s = 0, n = 0;
      for (let i = 0; i < o; i++) { s += a * noise(x * f, y * f, z * f); n += a; a *= 0.5; f *= 2.03; }
      return s / n;
    };
    const step = (a, b, x) => sm(Math.min(1, Math.max(0, (x - a) / (b - a))));
    const unit = (v) => { const n = Math.hypot(...v); return v.map((c) => c / n); };
    const side = unit([0.6, -0.22, -0.77]);

    let pal = null;
    const colours = () => pal || (pal = (() => {
      const c = getComputedStyle(root);
      return { ink: c.getPropertyValue('--ink').trim(), paper: c.getPropertyValue('--paper').trim() };
    })());

    const fit = (cv) => {
      const d = Math.min(2, devicePixelRatio || 1);
      const w = Math.round(cv.clientWidth * d);
      const h = Math.round(cv.clientHeight * d);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      return d;
    };

    const rot = (ax, ay, az) => {
      const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay), cz = Math.cos(az), sz = Math.sin(az);
      const a = [cy, 0, sy, sx * sy, cx, -sx * cy, -cx * sy, sx, cx * cy];
      return [
        cz * a[0] - sz * a[3], cz * a[1] - sz * a[4], cz * a[2] - sz * a[5],
        sz * a[0] + cz * a[3], sz * a[1] + cz * a[4], sz * a[2] + cz * a[5],
        a[6], a[7], a[8],
      ];
    };

    const sphere = (N, done) => {
      const r = rng(7);
      const P = new Float32Array(N * 8);
      const craters = [];
      const e = 0.006, B = 1.9;
      for (let i = 0; i < 18; i++) {
        const y = r() * 2 - 1, t = r() * 6.2832, q = Math.sqrt(1 - y * y);
        craters.push([Math.cos(t) * q, y, Math.sin(t) * q, 0.05 + r() * r() * 0.3]);
      }
      const height = (x, y, z) => {
        let h = fbm(x * 2.3 + 3, y * 2.3, z * 2.3, 4) * 0.34;
        for (const c of craters) {
          const k = Math.acos(Math.max(-1, Math.min(1, x * c[0] + y * c[1] + z * c[2]))) / c[3];
          if (k < 1.5) h += c[3] * (k < 1 ? -0.42 * (1 - k * k) : 0) + c[3] * 0.2 * Math.exp(-(((k - 1) / 0.16) ** 2));
        }
        return h;
      };
      let i = 0;
      const slice = () => {
        const t0 = performance.now();
        for (; i < N && performance.now() - t0 < 7; i++) {
          let y = 1 - (2 * (i + 0.5)) / N, q = Math.sqrt(1 - y * y), t = i * 2.399963;
          let x = Math.cos(t) * q, z = Math.sin(t) * q;
          x += (r() - 0.5) * 0.02; y += (r() - 0.5) * 0.02; z += (r() - 0.5) * 0.02;
          const n = Math.hypot(x, y, z); x /= n; y /= n; z /= n;
          const gx = (height(x + e, y, z) - height(x - e, y, z)) / (2 * e);
          const gy = (height(x, y + e, z) - height(x, y - e, z)) / (2 * e);
          const gz = (height(x, y, z + e) - height(x, y, z - e)) / (2 * e);
          const gn = gx * x + gy * y + gz * z;
          const nx = x - B * (gx - gn * x), ny = y - B * (gy - gn * y), nz = z - B * (gz - gn * z);
          const m = Math.hypot(nx, ny, nz);
          P.set([x, y, z, nx / m, ny / m, nz / m, r(), step(0.47, 0.64, fbm(x * 1.5 + 9, y * 1.5, z * 1.5, 3)) * 0.26 + (r() - 0.5) * 0.08], i * 8);
        }
        if (i < N) setTimeout(slice, 0);
        else done(P);
      };
      slice();
    };

    const stippleCrescent = (cv, P, m) => {
      const d = fit(cv), W = cv.width, H = cv.height;
      if (!W || !H) return;
      const ctx = cv.getContext('2d'), c = colours();
      const S = Math.min(W, H) * 0.31, cx = W / 2, cy = H / 2;
      const n = P.length / 8, rad = 0.5 * d;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = c.ink;
      ctx.beginPath();
      for (let i = 0, j = 0; i < n; i++, j += 8) {
        const z = m[6] * P[j] + m[7] * P[j + 1] + m[8] * P[j + 2];
        if (z <= 0) continue;
        const x = m[0] * P[j] + m[1] * P[j + 1] + m[2] * P[j + 2];
        const y = m[3] * P[j] + m[4] * P[j + 1] + m[5] * P[j + 2];
        const lamB =
          (m[0] * P[j + 3] + m[1] * P[j + 4] + m[2] * P[j + 5]) * side[0] +
          (m[3] * P[j + 3] + m[4] * P[j + 4] + m[5] * P[j + 5]) * side[1] +
          (m[6] * P[j + 3] + m[7] * P[j + 4] + m[8] * P[j + 5]) * side[2];
        const lam = Math.max(0, mix(x * side[0] + y * side[1] + z * side[2], lamB, 0.3));
        let dk = Math.pow(lam, 0.6) * 1.2 - P[j + 7] * 0.35 + 0.03;
        dk = Math.pow(Math.min(0.95, Math.max(0, dk)), 1.2) * 0.94;
        if (P[j + 6] > dk) continue;
        const q = rad * (0.72 + (0.5 * P[j + 6]) / (dk + 0.001));
        const px = cx + x * S, py = cy + y * S;
        ctx.moveTo(px + q, py);
        ctx.arc(px, py, q, 0, 6.2832);
      }
      ctx.fill();
    };

    let moon = null;
    const items = crescents.map((cv) => ({ cv, on: false, last: -1e9 }));
    const paintAll = (ts = 0) => {
      pal = null;
      if (!moon) return;
      for (const a of items) {
        a.last = ts;
        stippleCrescent(a.cv, moon, rot(0.2, (ts / 1000) * 0.05 + 3.6, 0.25));
      }
    };

    sphere(14000, (P) => {
      moon = P;
      paintAll(0);
    });

    new ResizeObserver(() => paintAll(performance.now())).observe(document.body);
    matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => requestAnimationFrame(() => paintAll(performance.now())));
    document.addEventListener('themechange', () => requestAnimationFrame(() => paintAll(performance.now())));

    if (!still) {
      const seen = new IntersectionObserver((es) => {
        es.forEach((e) => {
          const item = items.find((a) => a.cv === e.target);
          if (item) item.on = e.isIntersecting;
        });
      });
      items.forEach((a) => seen.observe(a.cv));
      const loop = (ts) => {
        if (moon && !document.hidden) {
          for (const a of items) {
            if (a.on && ts - a.last > 45) {
              a.last = ts;
              stippleCrescent(a.cv, moon, rot(0.2, (ts / 1000) * 0.05 + 3.6, 0.25));
            }
          }
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
  }

  /* ------------------------------------------------------------------
     Subtle reveal on scroll
     ------------------------------------------------------------------ */
  if (!still && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.rv').forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll('.rv').forEach((el) => el.classList.add('in'));
  }

  /* Signal to theme-init.html that the script arrived cleanly */
  window.__site = true;
})();
