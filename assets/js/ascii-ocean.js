/* zichuanxu.me — Dual-margin ASCII ocean and swimming whales.
   Two procedural glyph whales cruise elliptical tracks in the left and right
   margins beside the 840px reading column, softening smoothly behind content.
   Honors prefers-reduced-motion, ?still screenshot mode, theme changes, and dialogs. */
(() => {
  const water = document.getElementById('whale-water');
  if (!water) return;
  const pen = water.getContext('2d');
  if (!pen) return;

  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stillParam = /[?&]still\b/.test(location.search);
  const tau = Math.PI * 2;
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const COL_WIDTH = 840;
  const currents = [];

  let w = 0;
  let h = 0;
  let pods = [];
  let motes = [];
  let clock = 0.65;
  let frame = 0;
  let last = 0;
  let lastScroll = scrollY;
  let scrollBoost = 0;
  let inkColor = '#1E3E8A';

  function isStill() {
    return stillParam || reduced.matches || !root.classList.contains('has-js');
  }

  function readThemeColor() {
    const val = getComputedStyle(root).getPropertyValue('--whale').trim();
    inkColor = val || (root.dataset.theme === 'dark' ? '#8AA8FF' : '#1E3E8A');
  }

  // Deterministic PRNG so ?still and resizes produce consistent graceful textures.
  function makeRng(seed) {
    let s = seed | 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Sample a whale side profile into stable ASCII glyphs once per viewport resize.
  function createWhale(length, direction, phase, seed) {
    const mask = document.createElement('canvas');
    mask.width = 400;
    mask.height = 210;
    const g = mask.getContext('2d', { willReadFrequently: true });
    function shape(path, gray) {
      g.fillStyle = `rgb(${gray},${gray},${gray})`;
      g.fill(new Path2D(path));
    }
    // Far pectoral fin, main body, tail fluke, ventral belly, near pectoral fin, mouth crease, eye
    shape('M294 108 Q292 151 250 175 Q260 149 254 113Z', 112);
    shape('M36 56 C89 94 126 74 174 70 Q188 69 191 50 Q206 54 217 66 C279 54 357 49 390 91 Q402 109 373 133 C311 177 209 141 162 121 Q99 101 39 81Z', 185);
    shape('M43 88 C21 85 6 64 3 39 Q24 40 45 62 Q55 26 96 19 Q79 59 53 81Z', 191);
    shape('M127 109 C215 118 270 158 389 107 Q344 177 211 139Z', 65);
    shape('M249 104 C246 135 196 181 151 181 Q176 162 196 124 Q211 103 249 104Z', 150);
    shape('M298 111 Q346 117 395 98 Q367 119 298 116Z', 236);
    shape('M278 98 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0', 255);

    const pixels = g.getImageData(0, 0, 400, 210).data;
    const size = Math.max(7, Math.min(10, length / 34));
    const scale = length / 400;
    const rand = makeRng(seed);
    const glyphs = [];

    for (let y = 0; y < 210; y += (size * 0.92) / scale) {
      for (let x = 0; x < 400; x += (size * 0.63) / scale) {
        const idx = 4 * (Math.floor(y) * 400 + Math.floor(x));
        if (pixels[idx + 3] < 115) continue;
        const tone = pixels[idx];
        const r = rand();
        const set =
          tone > 240 ? '●' :
          tone > 210 ? '##' :
          tone > 175 ? 'WM8#%&' :
          tone > 100 ? 'rxSxo+' :
          '·:;~';
        glyphs.push({
          u: x / 400,
          x: (x - 200) * scale,
          y: (y - 100) * scale,
          letter: set[Math.floor(r * set.length)],
          alpha: tone > 230 ? 1.5 : 0.56 + r * 0.34,
        });
      }
    }
    return { length, direction, phase, glyphs, size };
  }

  function resize() {
    w = water.clientWidth || innerWidth;
    h = water.clientHeight || innerHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    water.width = Math.round(w * ratio);
    water.height = Math.round(h * ratio);
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';

    const sideSpace = Math.max(0, w - COL_WIDTH);
    const length = w < 900
      ? Math.min(210, w * 0.48)
      : Math.min(340, Math.max(205, sideSpace * 0.46));

    pods = [createWhale(length, 1, 0, 17)];
    if (w >= 960) pods.push(createWhale(length * 0.82, -1, 2.65, 43));

    const rand = makeRng(109);
    const count = Math.min(110, Math.floor((w * h) / 13000));
    motes = Array.from({ length: count }, () => ({
      x: rand() * w,
      y: rand() * h,
      v: 3 + rand() * 8.5,
      letter: rand() < 0.8 ? '·' : '°',
    }));

    readThemeColor();
    draw();
  }

  // Keep whales rich in the left/right margins and whisper-faint behind the reading column.
  function shade(x) {
    const edge = Math.min(x, w - x);
    if (w < 960) return 0.032 + 0.08 * clamp(1 - edge / (w * 0.22));
    const gutter = Math.max(72, (w - COL_WIDTH) / 2);
    return 0.04 + 0.36 * clamp((gutter + 40 - edge) / 108);
  }

  function swim(p) {
    const { length: L, direction: d, phase: k, glyphs, size } = p;
    const small = w < 960;
    const angle = clock * (d > 0 ? 0.17 : 0.205) + (d > 0 ? -2.05 : 1.04);
    const margin = Math.max(106, (w - COL_WIDTH) / 2);
    const dx = margin * 0.26;
    const dy = h * 0.275;
    const along = margin * 0.5 + dx * Math.cos(angle);
    const cx = small
      ? ((clock * 20 + w * 0.22 + L * 0.5) % (w + L)) - L * 0.5
      : d > 0 ? along : w - along;
    const cy = small
      ? h * (0.58 + 0.12 * Math.sin(clock * 0.44))
      : h * 0.51 - dy * Math.sin(angle);
    const tilt = small
      ? 0.26 * Math.cos(clock * 0.44)
      : Math.atan2(-dy * 0.56 * Math.cos(angle), -dx * Math.sin(angle));
    const cos = Math.cos(tilt);
    const sin = Math.sin(tilt);

    pen.font = `600 ${size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    for (const q of glyphs) {
      const flex = (1 - q.u) ** 2;
      const beat = clock * 2.32 + q.u * 5.05 + k;
      const y = q.y * d + L * 0.075 * flex * Math.sin(beat);
      const x = q.x + L * 0.026 * flex * Math.cos(beat);
      const px = cx + d * (x * cos - y * sin);
      const py = cy + x * sin + y * cos;
      pen.globalAlpha = shade(px) * q.alpha;
      pen.fillText(q.letter, px, py);
    }

    // Rising breath bubbles
    for (let i = 0; i < 7; i++) {
      const age = (clock * 0.23 + i * 0.143 + k) % 1;
      const bx = cx + d * L * (0.23 * cos + 0.13 * sin * d - age * 0.1) + 4.5 * Math.sin(age * 11 + i);
      const by = cy + L * (0.23 * sin - 0.13 * cos * d - 0.36 * age);
      pen.globalAlpha = shade(bx) * Math.sin(age * Math.PI) * 0.8;
      pen.fillText(i % 3 ? '°' : 'o', bx, by);
    }
  }

  function draw() {
    if (!w || !h) return;
    pen.clearRect(0, 0, w, h);
    pen.fillStyle = inkColor;

    // Gentle drifting sea motes
    pen.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace';
    for (const m of motes) {
      pen.globalAlpha = shade(m.x) * 0.48;
      const mx = m.x + 6 * Math.sin(clock * 0.38 + m.v);
      const my = (((m.y - clock * m.v) % h) + h) % h;
      pen.fillText(m.letter, mx, my);
    }

    pods.forEach(swim);

    // Expanding pointer ripples
    for (let i = currents.length - 1; i >= 0; i--) {
      const c = currents[i];
      const age = clock - c.time;
      if (age > 1.25) {
        currents.splice(i, 1);
        continue;
      }
      pen.globalAlpha = 0.32 * (1 - age / 1.25) ** 2;
      const radius = 108 * Math.sqrt(age);
      for (let j = 0; j < 32; j++) {
        const a = (tau * j) / 32;
        pen.fillText(j % 3 ? '·' : '°', c.x + radius * Math.cos(a), c.y + 0.65 * radius * Math.sin(a));
      }
    }

    pen.globalAlpha = 1;
  }

  function animate(now) {
    if (now - last >= 1000 / 25) {
      if (last) {
        const dt = Math.min(0.1, (now - last) / 1000);
        scrollBoost *= Math.exp(-3.4 * dt);
        clock += dt * (1 + scrollBoost);
      }
      last = now;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }

  function play() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    readThemeColor();
    if (document.hidden || document.querySelector('dialog[open]')) return;
    draw();
    if (!isStill()) frame = requestAnimationFrame(animate);
  }

  window.addEventListener('scroll', () => {
    const dy = Math.abs(scrollY - lastScroll);
    lastScroll = scrollY;
    if (!isStill()) scrollBoost = Math.min(2.2, scrollBoost + dy * 0.0045);
  }, { passive: true });

  window.addEventListener('pointerdown', (e) => {
    if (isStill() || e.button !== 0) return;
    if (e.target.closest('a, button, dialog, input, select, textarea, summary, pre, code')) return;
    if (currents.length >= 4) currents.shift();
    currents.push({ x: e.clientX, y: e.clientY, time: clock });
  }, { passive: true });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 90);
  }, { passive: true });

  document.addEventListener('visibilitychange', play);
  reduced.addEventListener?.('change', play);
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => requestAnimationFrame(play));
  document.addEventListener('themechange', () => requestAnimationFrame(play));

  const dialogObserver = new MutationObserver(play);
  document.querySelectorAll('dialog').forEach((el) => {
    dialogObserver.observe(el, { attributes: true, attributeFilter: ['open'] });
  });

  resize();
  play();
})();
