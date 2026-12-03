/* =========================================================
   CHEVRON — The Rack
   A real photograph of clothes on a rail. The image is drawn as thin
   vertical strips hinged at the rail; each strip is sheared like a
   pendulum, driven by a row of coupled springs. Brushing the cursor
   across pushes the springs, and the motion ripples along the rail
   the way hanging garments knock into one another.
   ========================================================= */
(() => {
  const rack = document.querySelector('[data-rack]');
  if (!rack) return;
  const canvas = rack.querySelector('.rack__canvas');
  const ctx = canvas.getContext('2d');
  const RAIL = parseFloat(rack.dataset.railY || '0.17');   // rail height, fraction of image
  const START = parseFloat(rack.dataset.start || '0');    // where garments begin, fraction of width
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const img = new Image();
  img.decoding = 'async';
  img.src = rack.dataset.src;

  // Spring field across the rail
  const N = 72;
  const pos = new Float32Array(N);   // shear (horizontal px per px below rail, i.e. tan of angle)
  const vel = new Float32Array(N);
  const MAX = 0.2;                   // ~11 degrees

  let W = 0, H = 0, dpr = 1, strip = 3, wall = '#fff', running = false, ready = false;

  const sampleWall = () => {
    // read the wall colour from the photo's empty top-left area
    try { sampleWallUnsafe(); } catch { wall = '#fff'; }
  };
  const sampleWallUnsafe = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 8;
    const x = c.getContext('2d');
    x.drawImage(img, img.naturalWidth * 0.04, img.naturalHeight * 0.4, 40, 40, 0, 0, 8, 8);
    const d = x.getImageData(0, 0, 8, 8).data;
    let r = 0, g = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
    const n = d.length / 4;
    wall = `rgb(${(r / n) | 0},${(g / n) | 0},${(b / n) | 0})`;
  };

  const resize = () => {
    if (!ready) return;
    const rect = rack.getBoundingClientRect();
    dpr = Math.min(2, devicePixelRatio || 1);
    W = Math.round(rect.width);
    H = Math.round(W * img.naturalHeight / img.naturalWidth);
    canvas.style.height = H + 'px';
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    strip = Math.max(3, Math.round(3 * dpr));
    draw();
  };

  const fieldAt = (fx) => {
    // linear interpolation of the spring field at fraction fx (0..1)
    const t = fx * (N - 1);
    const i = Math.floor(t), f = t - i;
    const a = pos[Math.max(0, Math.min(N - 1, i))];
    const b = pos[Math.max(0, Math.min(N - 1, i + 1))];
    return a + (b - a) * f;
  };

  const draw = () => {
    const cw = canvas.width, ch = canvas.height;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const railY = ch * RAIL;
    const sy = iw / cw;                       // source px per canvas px
    // 1. wall + everything above the rail stays still
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, 0, 0, iw, ih * RAIL, 0, 0, cw, railY);
    // 2. below the rail, each strip swings about the rail line
    const below = ch - railY;
    // underlay: the whole lower image at the average swing, so no wall shows between strips
    let mean = 0;
    for (let i = 0; i < N; i++) mean += pos[i];
    mean /= N;
    ctx.setTransform(1, 0, mean, 1, -mean * railY, 0);
    ctx.drawImage(img, 0, ih * RAIL, iw, ih * (1 - RAIL), 0, railY, cw, below);
    for (let x = 0; x < cw; x += strip) {
      const fx = x / cw;
      const k = fieldAt(fx);
      const w = Math.min(strip * 2 + 2, cw - x);  // generous overlap hides seams
      if (Math.abs(k) < 0.0005) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      } else {
        // shear about the rail: x' = x + k * (y - railY)
        ctx.setTransform(1, 0, k, 1, -k * railY, 0);
      }
      ctx.drawImage(img, x * sy, ih * RAIL, w * sy, ih * (1 - RAIL), x, railY, w, below);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  };

  // Garments only start after the rack's upright post
  const weight = (fx) => {
    if (fx < START) return 0;
    return Math.min(1, (fx - START) / 0.03);
  };

  const step = () => {
    let energy = 0;
    for (let i = 0; i < N; i++) {
      const wgt = weight(i / (N - 1));
      if (!wgt) { pos[i] = 0; vel[i] = 0; continue; }
      const l = i > 0 && weight((i - 1) / (N - 1)) ? pos[i - 1] : pos[i];
      const r = i < N - 1 ? pos[i + 1] : pos[i];
      // restoring force + coupling to neighbours (garments touching)
      vel[i] += -0.016 * pos[i] + 0.11 * (l + r - 2 * pos[i]);
      vel[i] *= 0.955;
    }
    for (let i = 0; i < N; i++) {
      pos[i] = Math.max(-MAX, Math.min(MAX, pos[i] + vel[i]));
      energy += Math.abs(vel[i]) + Math.abs(pos[i]) * 0.1;
    }
    draw();
    if (energy > 0.0015) requestAnimationFrame(step);
    else { pos.fill(0); vel.fill(0); draw(); running = false; }
  };
  const kick = () => {
    if (reduced || running || !ready) return;
    running = true;
    requestAnimationFrame(step);
  };

  // Brushing: the pointer's horizontal speed pushes the springs it passes through
  let lastX = null, lastT = 0;
  const brush = (clientX, clientY) => {
    const r = canvas.getBoundingClientRect();
    const now = performance.now();
    if (lastX === null || now - lastT > 120) { lastX = clientX; lastT = now; return; }
    const dx = clientX - lastX;
    lastX = clientX; lastT = now;
    const fy = (clientY - r.top) / r.height;
    if (fy < RAIL + 0.08 || fy > 1) return;            // only when touching the garments
    const lever = Math.min(1, (fy - RAIL) / (1 - RAIL) * 1.4);
    const fx = (clientX - r.left) / r.width;
    const push = (dx / r.width) * 2.2 * lever;
    for (let i = 0; i < N; i++) {
      const d = (i / (N - 1) - fx) / 0.05;
      const g = Math.exp(-d * d);
      if (g > 0.01) vel[i] += push * g * weight(i / (N - 1));
    }
    kick();
  };
  rack.addEventListener('pointermove', (e) => brush(e.clientX, e.clientY));
  rack.addEventListener('pointerleave', () => { lastX = null; });
  rack.addEventListener('touchmove', (e) => { const t = e.touches[0]; brush(t.clientX, t.clientY); }, { passive: true });

  const init = () => {
    ready = true;
    sampleWall();
    rack.classList.add('is-live');
    resize();
    addEventListener('resize', resize);
    // a soft sway as the rack scrolls into view, so people see it is alive
    new IntersectionObserver(([en], obs) => {
      if (!en.isIntersecting) return;
      for (let i = 0; i < N; i++) vel[i] = 0.012 * Math.sin(i / 5) * weight(i / (N - 1));
      kick();
      obs.disconnect();
    }, { threshold: 0.5 }).observe(rack);
  };
  if (img.complete && img.naturalWidth) init();
  else img.addEventListener('load', init, { once: true });
})();
