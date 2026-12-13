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
        const img = btn.querySelector('img');
        if (!img) return;
        const src = btn.dataset.full || img.src;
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
    const pts = [];
    // Fibonacci sphere points for a crisp stippled miniature moon
    const N = 84;
    for (let i = 0; i < N; i++) {
      const y = 1 - (2 * (i + 0.5)) / N;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const t = i * 2.399963;
      pts.push([Math.cos(t) * r, y, Math.sin(t) * r]);
    }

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
