/* =========================================================
   CHEVRON — The Rack
   Garments hang from a rail and swing on their hooks when the
   cursor (or a finger) brushes past. Each garment is a two-part
   pendulum: the hanger swings, and the fabric lags behind it.
   ========================================================= */
(() => {
  const rack = document.querySelector('[data-rack]');
  if (!rack) return;
  const holder = rack.querySelector('.rack__items');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Palette: dark olive, dusty rose and their neutrals
  const C = {
    olive: '#4a4a2c', oliveDeep: '#34341f', rose: '#d2a8a5', roseDeep: '#b88783',
    plum: '#5b2c3a', camel: '#b58552', ivory: '#efe8dc', sand: '#d9cbb4',
    ink: '#26261d', navy: '#1f2a44',
  };

  // Garment silhouettes, drawn in a 200 x 380 box; the hanger bar sits at y = 58.
  const SHAPES = {
    tee: (f, d) => `
      <path d="M62 60 L20 80 L6 130 L40 142 L52 112 L52 300 Q100 308 148 300 L148 112 L160 142 L194 130 L180 80 L138 60 Q100 84 62 60 Z" fill="${f}"/>
      <path d="M62 60 Q100 84 138 60" fill="none" stroke="${d}" stroke-width="3"/>
      <path d="M52 112 L52 300 M148 112 L148 300" stroke="${d}" stroke-opacity=".35" stroke-width="1.5"/>`,
    knit: (f, d) => `
      <path d="M64 60 L24 82 L8 250 L34 256 L52 118 L50 296 L150 296 L148 118 L166 256 L192 250 L176 82 L136 60 Q100 82 64 60 Z" fill="${f}"/>
      <path d="M50 284 H150 M8 240 L34 246 M166 246 L192 240" stroke="${d}" stroke-width="10" stroke-opacity=".35"/>
      <path d="M64 60 Q100 82 136 60" fill="none" stroke="${d}" stroke-width="6" stroke-opacity=".5"/>
      ${[70, 90, 110, 130].map((x) => `<path d="M${x} 120 V280" stroke="${d}" stroke-opacity=".12" stroke-width="2"/>`).join('')}`,
    coat: (f, d) => `
      <path d="M60 60 L26 78 L12 262 L40 266 L52 124 L48 356 L152 356 L148 124 L160 266 L188 262 L174 78 L140 60 L100 150 Z" fill="${f}"/>
      <path d="M60 60 L84 118 L100 150 L116 118 L140 60" fill="none" stroke="${d}" stroke-width="3"/>
      <path d="M100 150 V356" stroke="${d}" stroke-width="2" stroke-opacity=".6"/>
      <circle cx="108" cy="190" r="4" fill="${d}"/><circle cx="108" cy="240" r="4" fill="${d}"/>
      <path d="M62 250 H88 M112 250 H138" stroke="${d}" stroke-width="2" stroke-opacity=".5"/>`,
    blazer: (f, d) => `
      <path d="M60 60 L26 78 L12 250 L40 254 L52 122 L50 292 L150 292 L148 122 L160 254 L188 250 L174 78 L140 60 L100 170 Z" fill="${f}"/>
      <path d="M60 60 L78 128 L100 170 L122 128 L140 60" fill="none" stroke="${d}" stroke-width="3"/>
      <path d="M100 170 V292" stroke="${d}" stroke-width="2" stroke-opacity=".6"/>
      <circle cx="106" cy="214" r="4" fill="${d}"/>
      <path d="M64 120 H84" stroke="${d}" stroke-width="2" stroke-opacity=".5"/>`,
    dress: (f, d) => `
      <path d="M74 60 L70 62 Q62 112 78 144 L32 340 Q100 362 168 340 L122 144 Q138 112 130 62 L126 60 Q100 90 74 60 Z" fill="${f}"/>
      <path d="M78 144 Q100 152 122 144" fill="none" stroke="${d}" stroke-width="3"/>
      ${[70, 100, 130].map((x) => `<path d="M${100 + (x - 100) * 0.3} 152 L${x} 346" stroke="${d}" stroke-opacity=".18" stroke-width="2"/>`).join('')}`,
    slip: (f, d) => `
      <path d="M78 58 L80 100 Q60 130 66 170 L48 350 Q100 364 152 350 L134 170 Q140 130 120 100 L122 58" fill="${f}"/>
      <path d="M78 58 V100 M122 58 V100" stroke="${d}" stroke-width="3"/>
      <path d="M80 100 Q100 116 120 100" fill="none" stroke="${d}" stroke-width="2"/>`,
    trousers: (f, d) => `
      <path d="M36 62 H164 L172 336 H114 L100 150 L86 336 H28 Z" fill="${f}"/>
      <path d="M36 82 H164" stroke="${d}" stroke-width="3"/>
      <path d="M100 82 V150 M64 96 V336 M136 96 V336" stroke="${d}" stroke-opacity=".25" stroke-width="2"/>`,
    shirt: (f, d) => `
      <path d="M62 60 L22 80 L8 246 L34 252 L52 116 L52 306 L148 306 L148 116 L166 252 L192 246 L178 80 L138 60 L100 88 Z" fill="${f}"/>
      <path d="M62 60 L82 96 L100 88 L118 96 L138 60" fill="none" stroke="${d}" stroke-width="3"/>
      <path d="M100 88 V306" stroke="${d}" stroke-width="2" stroke-opacity=".5"/>
      ${[120, 160, 200, 240, 280].map((y) => `<circle cx="106" cy="${y}" r="3" fill="${d}"/>`).join('')}`,
  };

  const GARMENTS = [
    { shape: 'coat', fill: C.camel, dark: '#8c6238', name: 'Wool Car Coat', href: 'clothes.html' },
    { shape: 'tee', fill: C.ivory, dark: '#bdb2a0', name: 'Supima Tee — Ivoire', href: 'clothes.html' },
    { shape: 'dress', fill: C.rose, dark: C.roseDeep, name: 'Bias Silk Dress — Rose', href: 'clothes.html' },
    { shape: 'blazer', fill: C.olive, dark: C.oliveDeep, name: 'Soft Blazer — Olive', href: 'clothes.html' },
    { shape: 'knit', fill: C.sand, dark: '#a8977a', name: 'Fine Gauge Crew', href: 'clothes.html' },
    { shape: 'slip', fill: C.plum, dark: '#3b1a25', name: 'Satin Slip — Bordeaux', href: 'clothes.html' },
    { shape: 'shirt', fill: '#e9d2ce', dark: C.roseDeep, name: 'Poplin Shirt — Blush', href: 'clothes.html' },
    { shape: 'trousers', fill: C.ink, dark: '#000', name: 'Pleated Trouser — Noir', href: 'clothes.html' },
    { shape: 'coat', fill: C.oliveDeep, dark: '#1d1d12', name: 'Long Trench — Loden', href: 'clothes.html' },
    { shape: 'knit', fill: C.roseDeep, dark: '#8f615d', name: 'Cashmere Knit — Dusk', href: 'clothes.html' },
    { shape: 'tee', fill: C.navy, dark: '#121a2c', name: 'Heavy Tee — Marine', href: 'clothes.html' },
  ];

  const HANGER = `
    <path d="M100 26 C100 16 110 14 110 7 C110 0 100 -2 95 4" fill="none" stroke="#8a7d62" stroke-width="3" stroke-linecap="round"/>
    <path d="M100 26 L18 56 Q14 60 20 60 H180 Q186 60 182 56 Z" fill="none" stroke="#8a7d62" stroke-width="4" stroke-linejoin="round"/>`;

  holder.innerHTML = GARMENTS.map((g, i) => `
    <a class="garment" href="${g.href}" style="--i:${i}" aria-label="${g.name}">
      <svg class="garment__svg" viewBox="0 -4 200 384" aria-hidden="true">
        <defs>
          <linearGradient id="sh${i}" x1="0" x2="1">
            <stop offset="0" stop-color="#fff" stop-opacity=".16"/>
            <stop offset=".5" stop-color="#fff" stop-opacity="0"/>
            <stop offset="1" stop-color="#000" stop-opacity=".18"/>
          </linearGradient>
        </defs>
        <g class="garment__hanger">${HANGER}</g>
        <g class="garment__body">
          ${SHAPES[g.shape](g.fill, g.dark)}
          <g style="mix-blend-mode:normal">${SHAPES[g.shape](`url(#sh${i})`, 'transparent')}</g>
        </g>
      </svg>
      <span class="garment__label">${g.name}</span>
    </a>`).join('');

  const els = [...holder.querySelectorAll('.garment')];
  const state = els.map(() => ({ a: 0, v: 0, b: 0, bv: 0, cx: 0, w: 0 }));
  let top = 0, bottom = 0;

  const measure = () => {
    els.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      state[i].cx = r.left + r.width / 2;
      state[i].w = r.width;
    });
    const rr = rack.getBoundingClientRect();
    top = rr.top; bottom = rr.bottom;
  };
  measure();
  addEventListener('resize', measure);
  addEventListener('scroll', measure, { passive: true });

  // Pointer brushing: velocity of the pointer pushes garments it passes through
  let lastX = null, lastT = 0;
  const brush = (x, y) => {
    const now = performance.now();
    if (lastX === null || now - lastT > 120) { lastX = x; lastT = now; return; }
    const dx = x - lastX;
    lastX = x; lastT = now;
    if (y < top || y > bottom) return;
    // Where on the garment the hand is: lower = more leverage
    const lever = Math.min(1, Math.max(0.25, (y - top) / (bottom - top)));
    state.forEach((s) => {
      const dist = Math.abs(x - s.cx);
      const reach = s.w * 0.65;
      if (dist > reach) return;
      const fall = 1 - dist / reach;
      s.v += dx * 0.045 * fall * lever;
    });
    kick();
  };
  rack.addEventListener('pointermove', (e) => brush(e.clientX, e.clientY));
  rack.addEventListener('pointerleave', () => { lastX = null; });
  rack.addEventListener('touchmove', (e) => { const t = e.touches[0]; brush(t.clientX, t.clientY); }, { passive: true });

  // Physics loop: runs only while something is moving
  let running = false;
  const MAX = 28;
  const step = () => {
    let energy = 0;
    state.forEach((s, i) => {
      // hanger pendulum
      s.v += -0.018 * s.a;
      s.v *= 0.955;
      s.a = Math.max(-MAX, Math.min(MAX, s.a + s.v));
      // fabric follows the hanger with lag, overshooting slightly
      const target = s.a * 0.55;
      s.bv += (target - s.b) * 0.05 - s.v * 0.08;
      s.bv *= 0.9;
      s.b += s.bv;
      // neighbours bump when they swing into each other
      const n = state[i + 1];
      if (n) {
        const gap = (n.cx - s.cx) / s.w;
        if (s.a - n.a > 18 * gap) { const t = (s.v - n.v) * 0.35; s.v -= t; n.v += t; }
      }
      els[i].style.setProperty('--a', s.a.toFixed(2) + 'deg');
      els[i].style.setProperty('--b', s.b.toFixed(2) + 'deg');
      energy += Math.abs(s.v) + Math.abs(s.a) * 0.05 + Math.abs(s.bv);
    });
    if (energy > 0.02) requestAnimationFrame(step);
    else running = false;
  };
  const kick = () => {
    if (reduced || running) return;
    running = true;
    requestAnimationFrame(step);
  };

  // A gentle settle-in when the rack scrolls into view
  new IntersectionObserver(([en], obs) => {
    if (!en.isIntersecting) return;
    rack.classList.add('in');
    measure();
    state.forEach((s, i) => { s.v = (i % 2 ? -1 : 1) * (1.6 + (i % 3) * 0.5); });
    kick();
    obs.disconnect();
  }, { threshold: 0.35 }).observe(rack);
})();
