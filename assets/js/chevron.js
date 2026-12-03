/* =========================================================
   CHEVRON — interactions
   ========================================================= */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const PRODUCTS = window.CHEVRON_PRODUCTS || [];
  const byId = (id) => PRODUCTS.find((p) => p.id === id);
  const money = (n) => '$' + n.toLocaleString('en-US');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const page = document.body.dataset.page || '';

  const CHEV = '<svg viewBox="0 0 46 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M2 4l10 10L22 4l10 10L44 4"/><path d="M2 12l10 10 10-10 10 10 12-10" opacity=".45"/></svg>';
  const ARROW = '<span class="arrow">→</span>';

  /* ---------- Shared chrome: nav, menu, footer, cursor, toast ---------- */
  const navLinks = [
    ['clothes.html', 'Clothes', 'clothes'],
    ['footwear.html', 'Footwear', 'footwear'],
    ['lifestyle.html', 'Lifestyle', 'lifestyle'],
  ];
  const navEl = $('[data-nav]');
  if (navEl) {
    navEl.outerHTML = `
      <header class="nav" id="nav">
        <a class="nav__logo" href="index.html" aria-label="Chevron home">${CHEV}Chevron</a>
        <nav class="nav__links">${navLinks.map(([h, l, k]) => `<a class="link-u ${page === k ? 'is-current' : ''}" href="${h}">${l}</a>`).join('')}</nav>
        <div class="nav__right">
          <a class="link-u hide-sm" href="signup.html">The Circle</a>
          <a class="nav__bag" href="cart.html">Bag <span class="count" data-bag-count>0</span></a>
          <button class="nav__burger" aria-label="Menu"><span></span><span></span></button>
        </div>
      </header>
      <div class="menu" aria-hidden="true">
        <a href="index.html">Home</a>
        ${navLinks.map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}
        <a href="signup.html">The Circle</a>
        <p class="eyebrow">Chevron. From first light to lamplight.</p>
      </div>`;
    $('.nav__burger').addEventListener('click', () => document.body.classList.toggle('menu-open'));
  }

  const footEl = $('[data-footer]');
  if (footEl) {
    footEl.outerHTML = `
      <footer class="footer on-dark">
        <div class="footer__top">
          <div class="footer__news">
            <p>Letters from the house, <em>at first light.</em></p>
            <form class="footer__form" onsubmit="event.preventDefault(); this.querySelector('input').value=''; this.querySelector('button').textContent='Subscribed ✓';">
              <input type="email" placeholder="Your email address" required aria-label="Email" />
              <button type="submit">Subscribe →</button>
            </form>
          </div>
          <div><h4>Shop</h4><ul>${navLinks.map(([h, l]) => `<li><a class="link-u" href="${h}">${l}</a></li>`).join('')}<li><a class="link-u" href="cart.html">Bag</a></li></ul></div>
          <div><h4>The house</h4><ul><li><a class="link-u" href="index.html#dawn">The day</a></li><li><a class="link-u" href="index.html#making">How we make</a></li><li><a class="link-u" href="signup.html">The Circle</a></li></ul></div>
          <div><h4>Client care</h4><ul><li><a class="link-u" href="#care">Delivery and returns</a></li><li><a class="link-u" href="#care">Garment care</a></li><li><a class="link-u" href="#care">Contact us</a></li></ul></div>
        </div>
        <div class="footer__mark" aria-hidden="true">${'Chevron'.split('').map((c) => `<span>${c}</span>`).join('')}</div>
        <div class="footer__bottom">
          <span>© Chevron ${new Date().getFullYear()}. All rights reserved.</span>
          <div class="footer__social">
            <a class="link-u" href="#">Instagram</a><a class="link-u" href="#">Facebook</a><a class="link-u" href="#">YouTube</a><a class="link-u" href="#">Twitter</a>
          </div>
          <span>From first light to lamplight</span>
        </div>
      </footer>`;
  }

  document.body.insertAdjacentHTML('beforeend', '<div class="cursor"><span></span></div><div class="toast" role="status"></div>');

  /* ---------- Bag (localStorage) ---------- */
  const BAG_KEY = 'chevron-bag';
  const getBag = () => { try { return JSON.parse(localStorage.getItem(BAG_KEY)) || []; } catch { return []; } };
  const setBag = (b) => { localStorage.setItem(BAG_KEY, JSON.stringify(b)); updateCount(true); };
  const updateCount = (bump) => {
    const n = getBag().reduce((s, i) => s + i.qty, 0);
    $$('[data-bag-count]').forEach((el) => {
      el.textContent = n;
      if (bump) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    });
  };
  const addToBag = (id) => {
    const bag = getBag();
    const item = bag.find((i) => i.id === id);
    item ? item.qty++ : bag.push({ id, qty: 1 });
    setBag(bag);
    const p = byId(id);
    toast(`<img src="${p.img}" alt=""><span>${p.name} added</span><a href="cart.html">View bag</a>`);
  };
  updateCount(false);

  let toastT;
  const toast = (html) => {
    const t = $('.toast');
    t.innerHTML = html;
    t.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('show'), 3200);
  };

  /* ---------- Product card ---------- */
  const card = (p, i = 0) => `
    <article class="card" style="animation-delay:${(i % 8) * 70}ms" data-cursor="View">
      <div class="card__media">
        ${p.tag ? `<span class="card__tag">${p.tag}</span>` : ''}
        <a class="card__link" href="product.html?id=${p.id}" aria-label="${p.name}"><img src="${p.img}" alt="${p.name}" loading="lazy" /></a>
        <button class="card__add" data-add="${p.id}" aria-label="Add ${p.name} to bag">Add to bag <span>+</span></button>
      </div>
      <div class="card__info">
        <div><h3 class="card__name"><a href="product.html?id=${p.id}">${p.name}</a></h3><p class="card__sub">${(window.CHEVRON_HOURS || {})[p.hour] ? window.CHEVRON_HOURS[p.hour].label + ' · ' : ''}${p.sub}</p></div>
        <span class="card__price">${money(p.price)}</span>
      </div>
    </article>`;

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    e.preventDefault();
    addToBag(b.dataset.add);
    b.classList.add('added');
    b.innerHTML = 'Added ✓';
    setTimeout(() => { b.classList.remove('added'); b.innerHTML = 'Add to bag <span>+</span>'; }, 1600);
  });

  /* ---------- Home: featured rail ---------- */
  $$('[data-rail]').forEach((rail) => {
    const ids = (rail.dataset.rail || '').split(',').map((x) => x.trim()).filter(Boolean);
    const picks = (ids.length ? ids.map(byId) : PRODUCTS.slice(0, 8)).filter(Boolean);
    rail.innerHTML = picks.map(card).join('');
  });
  $$('[data-rail-dir]').forEach((b) => b.addEventListener('click', () => {
    const rail = $(b.dataset.target || '[data-rail]');
    rail.scrollBy({ left: rail.clientWidth * 0.7 * Number(b.dataset.railDir), behavior: 'smooth' });
  }));

  /* ---------- Product page ---------- */
  const pdp = $('[data-product]');
  if (pdp) {
    const id = new URLSearchParams(location.search).get('id');
    const p = byId(id) || PRODUCTS[0];
    const H = (window.CHEVRON_HOURS || {})[p.hour] || { label: '', time: '', line: '', img: '' };
    const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const sizes = p.cat === 'clothes' ? ['XS', 'S', 'M', 'L', 'XL'] : p.cat === 'footwear' ? ['36', '37', '38', '39', '40', '41', '42'] : [];
    const catLabel = p.cat[0].toUpperCase() + p.cat.slice(1);
    document.title = `${p.name} — Chevron`;
    pdp.innerHTML = `
      <div class="pdp__media"><img src="${p.img}" alt="${esc(p.name)}" /></div>
      <div class="pdp__info">
        <nav class="crumbs eyebrow" aria-label="Breadcrumb"><a class="link-u" href="index.html">Chevron</a><span>/</span><a class="link-u" href="${p.cat}.html">${catLabel}</a></nav>
        <h1 class="pdp__name">${esc(p.name)}</h1>
        <p class="pdp__price">${money(p.price)}</p>
        <p class="pdp__story">${esc(p.story)}</p>
        ${sizes.length ? `<div class="pdp__sizes" role="radiogroup" aria-label="Size">${sizes.map((s, i) => `<button class="size ${i === 2 ? 'active' : ''}" role="radio" aria-checked="${i === 2}">${s}</button>`).join('')}</div>` : ''}
        <button class="btn btn--ink pdp__add" data-add="${p.id}">Add to bag <span>+</span></button>
        <a class="pdp__hour" href="index.html#${H.anchor || 'dawn'}">
          <img src="${H.img}" alt="" />
          <span><small>Worn at ${H.label.toLowerCase()}, ${H.time}</small>${H.line}. See it in the day</span>
        </a>
        <dl class="pdp__facts">
          <div><dt>Material</dt><dd>${esc(p.material)}</dd></div>
          <div><dt>How it is made</dt><dd>${esc(p.made)}</dd></div>
          <div><dt>Care</dt><dd>${esc(p.care)}</dd></div>
        </dl>
      </div>`;
    pdp.addEventListener('click', (e) => {
      const b = e.target.closest('.size');
      if (!b) return;
      $$('.size', pdp).forEach((x) => { x.classList.toggle('active', x === b); x.setAttribute('aria-checked', x === b); });
    });
    const more = $('[data-more]');
    if (more) {
      const same = PRODUCTS.filter((x) => x.hour === p.hour && x.id !== p.id).slice(0, 4);
      more.innerHTML = same.map(card).join('');
      const t = $('[data-more-title]');
      if (t) t.textContent = `Also worn at ${H.label.toLowerCase()}`;
    }
  }

  /* ---------- Shop page ---------- */
  const shop = $('[data-shop]');
  if (shop) {
    const cat = shop.dataset.shop;
    const items = PRODUCTS.filter((p) => p.cat === cat);
    const subs = ['All', ...new Set(items.map((p) => p.sub))];
    const chips = $('[data-chips]');
    const sortSel = $('[data-sort]');
    let active = 'All';
    chips.innerHTML = subs.map((s) => `<button class="chip ${s === 'All' ? 'active' : ''}" role="tab" aria-selected="${s === 'All'}" data-sub="${s}">${s}</button>`).join('');
    const countLabel = $('[data-count-label]');
    const render = () => {
      let list = items.filter((p) => active === 'All' || p.sub === active);
      const s = sortSel.value;
      if (s === 'low') list = [...list].sort((a, b) => a.price - b.price);
      if (s === 'high') list = [...list].sort((a, b) => b.price - a.price);
      shop.innerHTML = list.map(card).join('');
      shop.classList.toggle('grid--plain', list.length < 5);
      if (countLabel) countLabel.textContent = `${list.length} ${list.length === 1 ? 'piece' : 'pieces'}`;
      bindCursorTargets();
    };
    chips.addEventListener('click', (e) => {
      const c = e.target.closest('.chip');
      if (!c) return;
      active = c.dataset.sub;
      $$('.chip', chips).forEach((x) => { x.classList.toggle('active', x === c); x.setAttribute('aria-selected', x === c); });
      render();
    });
    sortSel.addEventListener('change', render);
    render();
  }

  /* ---------- Bag page ---------- */
  const bagEl = $('[data-bag]');
  if (bagEl) {
    const renderBag = () => {
      const bag = getBag().filter((i) => byId(i.id));
      if (!bag.length) {
        bagEl.innerHTML = `<div class="bag__empty"><p>Your bag is beautifully empty.</p><a class="btn btn--ink" href="clothes.html">Start shopping ${ARROW}</a></div>`;
        return;
      }
      const sub = bag.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
      const ship = sub >= 250 ? 0 : 15;
      const tax = Math.round(sub * 0.08);
      bagEl.innerHTML = `
        <ul class="bag__list">${bag.map((i) => { const p = byId(i.id); return `
          <li class="bag__item">
            <img src="${p.img}" alt="${p.name}" />
            <div>
              <h3>${p.name}</h3>
              <p class="muted">${p.cat[0].toUpperCase() + p.cat.slice(1)} · ${p.sub} · ${money(p.price)}</p>
              <div class="qty"><button data-q="-1" data-id="${p.id}" aria-label="Decrease">−</button><span>${i.qty}</span><button data-q="1" data-id="${p.id}" aria-label="Increase">+</button></div>
              <button class="remove link-u" data-rm="${p.id}">Remove</button>
            </div>
            <span class="price">${money(p.price * i.qty)}</span>
          </li>`; }).join('')}</ul>
        <aside class="bag__summary on-dark">
          <h2>Summary</h2>
          <div class="bag__row"><span>Subtotal</span><span>${money(sub)}</span></div>
          <div class="bag__row"><span>Shipping</span><span>${ship ? money(ship) : 'Complimentary'}</span></div>
          <div class="bag__row"><span>Estimated tax</span><span>${money(tax)}</span></div>
          <div class="bag__row total"><span>Total</span><span>${money(sub + ship + tax)}</span></div>
          <a class="btn btn--bone" href="chekout.html">Checkout ${ARROW}</a>
          <p class="muted" style="font-size:12px;margin-top:16px;color:rgba(242,237,228,.5)">Complimentary shipping on orders over $250.</p>
        </aside>`;
    };
    bagEl.addEventListener('click', (e) => {
      const q = e.target.closest('[data-q]');
      const rm = e.target.closest('[data-rm]');
      let bag = getBag();
      if (q) {
        const it = bag.find((i) => i.id === q.dataset.id);
        it.qty += Number(q.dataset.q);
        if (it.qty < 1) bag = bag.filter((i) => i !== it);
      } else if (rm) {
        bag = bag.filter((i) => i.id !== rm.dataset.rm);
      } else return;
      setBag(bag);
      renderBag();
    });
    renderBag();
  }

  /* ---------- Preloader (home, once per session) ---------- */
  const loader = $('.loader');
  const startPage = () => {
    document.body.classList.remove('is-loading');
    $('.hero')?.classList.add('in');
    window.dispatchEvent(new Event('scroll'));
  };
  if (loader) {
    if (sessionStorage.getItem('chevron-seen') || reduced) {
      loader.remove();
      requestAnimationFrame(startPage);
    } else {
      document.body.classList.add('is-loading');
      const num = $('.loader__count', loader);
      const bar = $('.loader__bar span', loader);
      const t0 = performance.now();
      const DUR = 1800;
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / DUR);
        const e = 1 - Math.pow(1 - k, 3);
        num.textContent = Math.round(e * 100);
        bar.style.transform = `scaleX(${e})`;
        if (k < 1) requestAnimationFrame(tick);
        else {
          sessionStorage.setItem('chevron-seen', '1');
          loader.classList.add('done');
          setTimeout(startPage, 350);
          setTimeout(() => loader.remove(), 1300);
        }
      };
      requestAnimationFrame(tick);
    }
  } else {
    requestAnimationFrame(startPage);
  }

  /* ---------- Hero title split ---------- */
  $$('[data-split]').forEach((el) => {
    el.innerHTML = el.textContent.trim().split('').map((c, i) =>
      `<span class="char"><span style="transition-delay:${i * 60}ms">${c}</span></span>`).join('');
  });

  /* ---------- Reveal on scroll ---------- */
  /* Reveals only hide things once this script is running, and a fail-safe shows
     everything after a few seconds even if the observer never fires. */
  document.documentElement.classList.add('js-anim');
  setTimeout(() => {
    $$('.reveal, .img-reveal, [data-reveal], .line-mask').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) el.classList.add('in');
    });
  }, 2500);
  addEventListener('scroll', () => {
    $$('.reveal:not(.in), .img-reveal:not(.in), .line-mask:not(.in)').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.95 && r.bottom > 0) el.classList.add('in');
    });
  }, { passive: true });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
  $$('.reveal, .img-reveal, [data-reveal], .line-mask').forEach((el) => io.observe(el));

  /* ---------- Statement word highlight ---------- */
  const statement = $('[data-words]');
  if (statement) {
    statement.innerHTML = statement.innerHTML.replace(/(<[^>]+>)|([^\s<]+)/g, (m, tag, word) => tag || `<span class="w">${word}</span>`);
  }
  const words = statement ? $$('.w', statement) : [];

  /* ---------- Collections slider ---------- */
  const col = $('[data-collections]');
  let colIndex = 0, colTimer;
  if (col) {
    const items = $$('.collections__list li', col);
    const slides = $$('.collections__slide', col);
    const copies = $$('.collections__copy p', col);
    const bars = $$('.collections__progress span', col);
    const panel = $('.collections__panel', col);
    const cta = $('.collections__cta', col);
    const DUR = 6000;
    col.style.setProperty('--dur', DUR + 'ms');
    const go = (n) => {
      const prev = colIndex;
      colIndex = (n + items.length) % items.length;
      slides.forEach((s, i) => {
        s.classList.toggle('leaving', i === prev && prev !== colIndex);
        s.classList.toggle('active', i === colIndex);
      });
      setTimeout(() => slides[prev]?.classList.remove('leaving'), 1300);
      items.forEach((s, i) => s.classList.toggle('active', i === colIndex));
      copies.forEach((s, i) => s.classList.toggle('active', i === colIndex));
      bars.forEach((b, i) => {
        b.classList.remove('active');
        b.classList.toggle('done', i < colIndex);
      });
      void bars[colIndex].offsetWidth;
      bars[colIndex].classList.add('active');
      panel.style.backgroundColor = items[colIndex].dataset.color;
      cta.href = items[colIndex].dataset.href;
      clearTimeout(colTimer);
      if (!reduced) colTimer = setTimeout(() => go(colIndex + 1), DUR);
    };
    items.forEach((li, i) => $('button', li).addEventListener('click', () => go(i)));
    document.addEventListener('keydown', (e) => {
      const r = col.getBoundingClientRect();
      if (r.top > innerHeight * 0.5 || r.bottom < innerHeight * 0.5) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); go(colIndex + 1); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); go(colIndex - 1); }
    });
    // only auto-advance while visible
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting) go(colIndex); else clearTimeout(colTimer);
    }, { threshold: 0.4 }).observe(col);
  }

  /* ---------- Counters ---------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target, end = Number(el.dataset.count), suf = el.dataset.suffix || '';
      const t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / 1600);
        el.textContent = Math.round((1 - Math.pow(1 - k, 3)) * end) + suf;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      countIO.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach((el) => countIO.observe(el));

  /* ---------- Scroll loop: nav hide, parallax, statement ---------- */
  const nav = $('#nav');
  const parallax = $$('[data-parallax]');
  let lastY = scrollY, ticking = false;
  const onScroll = () => {
    const y = scrollY;
    if (nav && !document.body.classList.contains('menu-open')) {
      nav.classList.toggle('hide', y > lastY && y > 200);
      const solid = (y > 40 && !document.body.classList.contains('day-page')) || document.body.dataset.page === 'join';
      nav.classList.toggle('nav--solid', solid);
      // light text when the nav sits over dark imagery or dark sections
      let dark = false;
      if (!solid) {
        const under = document.elementsFromPoint(innerWidth / 2, 34).find((el) => el !== document.body && el !== document.documentElement && !el.closest('#nav, .cursor, .loader'));
        dark = !!under?.closest('[data-dark], .on-dark, .hero, .footer, .scene, .ch-dusk, .ch-night');
      }
      nav.classList.toggle('nav--light', dark);
    }
    lastY = y;
    if (!reduced) parallax.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      el.style.transform = `translate3d(0, ${(r.top) * -Number(el.dataset.parallax)}px, 0)`;
    });
    if (words.length) {
      const r = statement.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
      const lit = Math.floor(k * words.length * 1.05);
      words.forEach((w, i) => w.classList.toggle('lit', i < lit));
    }
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  /* ---------- Cursor ---------- */
  const cursor = $('.cursor');
  const cLabel = $('span', cursor);
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; });
  const loop = () => {
    cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    requestAnimationFrame(loop);
  };
  loop();
  function bindCursorTargets() {
    $$('a, button, [data-cursor]').forEach((el) => {
      if (el.dataset.cursorBound) return;
      el.dataset.cursorBound = 1;
      el.addEventListener('mouseenter', () => {
        const host = el.closest('[data-cursor]');
        const isInner = el.matches('a, button') && host && el !== host;
        if (host && !isInner) { cLabel.textContent = host.dataset.cursor; cursor.classList.add('label'); }
        else cursor.classList.add('grow');
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('grow');
        const host = el.closest('[data-cursor]');
        if (!host || el === host) cursor.classList.remove('label');
        else if (host.matches(':hover')) { cLabel.textContent = host.dataset.cursor; cursor.classList.add('label'); }
      });
    });
  }
  bindCursorTargets();

  /* ---------- Magnetic buttons ---------- */
  $$('.magnetic').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });
})();

/* Wave labels: the original letter-by-letter form animation */
document.querySelectorAll('[data-wave]').forEach((label) => {
  label.innerHTML = label.textContent.split('').map((ch, i) =>
    `<span style="transition-delay:${i * 30}ms">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
});
