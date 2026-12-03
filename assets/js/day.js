/* =========================================================
   CHEVRON: one day, lived in
   - Chevron wipe: each chapter's photograph is revealed behind a
     V-shaped edge (the logo's own angle) that travels up with the scroll,
     while the photograph itself holds still.
   - Or Liquide: the bottle pins while its three notes change the light.
   - The day clock marks which hour of the day you are in.
   ========================================================= */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const body = document.body;

  const scenes = $$('.scene').map((el) => ({
    el,
    pin: $('.scene__pin', el),
    fix: $('.scene__fix', el),
    img: $('.scene__media img', el),
    copy: $('.scene__copy', el),
    hero: el.classList.contains('scene--hero'),
    quiet: el.classList.contains('scene--night'),
  }));
  const pp = $('.parfum-pin');
  const clockLinks = $$('.clock a');
  const chapters = $$('[data-ch]').filter((el) => el.tagName === 'SECTION');

  if (reduced) body.classList.add('is-reduced');

  let vh = innerHeight;
  addEventListener('resize', () => { vh = innerHeight; frame(); });

  const frame = () => {
    // Chevron wipe and slow push-in
    scenes.forEach((s) => {
      const r = s.pin.getBoundingClientRect();
      const sr = s.el.getBoundingClientRect();
      if (!s.hero && !reduced) {
        if (r.top > 0 && r.top < vh) {
          // the photograph stays put while the V edge sweeps up over the section before
          s.fix.style.transform = `translate3d(0, ${-r.top}px, 0)`;
          const depth = Math.min(1, r.top / (vh * 0.3)) * vh * 0.24;
          s.pin.style.clipPath = `polygon(0 ${depth}px, 50% 0, 100% ${depth}px, 100% 100%, 0 100%)`;
        } else {
          s.fix.style.transform = '';
          s.pin.style.clipPath = '';
        }
      }
      // progress through the pinned part of the scene, 0..1
      const span = Math.max(1, sr.height - vh);
      const q = clamp(-sr.top / span);
      const enter = clamp(1 - sr.top / vh);
      if (!reduced && s.img) {
        const z = s.hero ? 1 + q * 0.06 : 1.08 - enter * 0.05 - q * 0.03;
        s.img.style.transform = `scale(${z.toFixed(4)})`;
      }
      if (s.copy) s.copy.classList.toggle('in', s.hero ? true : enter > 0.82);
      if (s.quiet) body.classList.toggle('is-quiet', sr.top <= 1 && sr.bottom > vh * 0.6);
    });

    // Or Liquide: three notes, three lights
    if (pp && !reduced && matchMedia('(min-width: 861px)').matches) {
      const r = pp.getBoundingClientRect();
      const q = clamp(-r.top / Math.max(1, r.height - vh));
      const step = q < 0.34 ? 0 : q < 0.67 ? 1 : 2;
      if (pp.dataset.step !== String(step)) pp.dataset.step = String(step);
      pp.style.setProperty('--q', q.toFixed(3));
    }

    // Which hour are we in?
    let current = 'dawn';
    for (const c of chapters) {
      if (c.getBoundingClientRect().top <= vh * 0.5) current = c.dataset.ch;
    }
    if (body.dataset.ch !== current) {
      body.dataset.ch = current;
      clockLinks.forEach((a) => a.classList.toggle('active', a.dataset.ch === current));
    }
    // the clock fades away over the closing sections
    const shop = $('#shop');
    if (shop) body.classList.toggle('clock-off', shop.getBoundingClientRect().top < vh * 0.6);
  };

  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { frame(); ticking = false; });
  }, { passive: true });
  frame();

  if (pp && (reduced || !matchMedia('(min-width: 861px)').matches)) pp.dataset.step = 'all';
})();
