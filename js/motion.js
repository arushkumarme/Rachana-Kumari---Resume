/* =========================================================
   Motion layer — scroll parallax, petals, ribbons, word reveals,
   tap bursts, phone menu, browser-bar colour
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const isPhone = () => innerWidth < 760;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const COLORS = ['#E07A3A', '#2F5A43', '#4F86A8', '#C9677A', '#D9A441', '#7A5BA8'];

  /* ---------- headings: split into words that rise in ---------- */
  function splitWords(el) {
    if (el.querySelector('.sw')) return;
    let wi = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const outer = document.createElement('span');
            outer.className = 'sw';
            const inner = document.createElement('span');
            inner.textContent = part;
            inner.style.setProperty('--wi', wi++);
            outer.appendChild(inner);
            frag.appendChild(outer);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
  }
  const splitAll = () => $$('h2').forEach(splitWords);
  splitAll();
  document.addEventListener('rk:lang', splitAll);

  /* ---------- stagger indices ---------- */
  $$('.book').forEach((b, i) => b.style.setProperty('--bi', i));
  $$('.lcard').forEach((c, i) => c.style.setProperty('--li', i));
  $$('.toolkit .chip').forEach((c, i) => c.style.setProperty('--ki', i));
  $$('.ccard').forEach((c, i) => c.style.setProperty('--rr', [-5, 3, -3][i % 3] + 'deg'));

  /* ---------- sections: in-view flag + browser bar colour ---------- */
  const meta = $('meta[name="theme-color"]');
  const THEME = { hero: '#FBF6EA', story: '#F3EAD3', strengths: '#1A2340', journey: '#FBF6EA', learning: '#F3EAD3', lesson: '#1F4234', contact: '#FBF6EA' };
  const inObs = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in-view'); inObs.unobserve(e.target); }
  }), { threshold: 0.18 });
  const themeObs = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && meta) meta.setAttribute('content', THEME[e.target.id] || '#FBF6EA');
  }), { rootMargin: '0px 0px -92% 0px' });
  // pause looping animations in sections that are well off-screen
  const pauseObs = new IntersectionObserver((es) => es.forEach((e) => {
    e.target.classList.toggle('paused', !e.isIntersecting);
  }), { rootMargin: '150px 0px' });
  $$('main section[id]').forEach((s) => { inObs.observe(s); themeObs.observe(s); pauseObs.observe(s); });

  /* ---------- buttery wheel / trackpad scrolling (desktop only) ----------
     Phones keep their own native momentum scrolling, which is already smooth. */
  let lenis = null;
  if (fine && !reduce && typeof window.Lenis === 'function') {
    lenis = new window.Lenis({
      autoRaf: true,
      lerp: 0.1,
      anchors: true, // lands below the nav via the page's scroll-padding-top
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
    });
    window.__lenis = lenis;
    // stop it while the intro book or the menu covers the page
    const sync = () => {
      const lock = body.classList.contains('intro-active') || body.classList.contains('menu-open');
      lock ? lenis.stop() : lenis.start();
    };
    new MutationObserver(sync).observe(body, { attributes: true, attributeFilter: ['class'] });
    sync();
  }

  /* ---------- intro: rising gold dust ---------- */
  const dust = $('.intro-dust');
  if (dust && !reduce) {
    const n = isPhone() ? 22 : 40;
    for (let i = 0; i < n; i++) {
      const d = document.createElement('span');
      d.className = 'dust';
      d.style.setProperty('--x', rand(0, 100).toFixed(1) + '%');
      d.style.setProperty('--s', rand(2, 5).toFixed(1) + 'px');
      d.style.setProperty('--t', rand(6, 12).toFixed(1) + 's');
      d.style.setProperty('--dl', (-rand(0, 12)).toFixed(1) + 's');
      d.style.setProperty('--dx', rand(-80, 80).toFixed(0) + 'px');
      dust.appendChild(d);
    }
  }

  /* ---------- ribbons ---------- */
  const PHRASES = [
    ['नमस्ते', 'dv'], ['Hindi Teacher'], ['मदर टीचर', 'dv'], ['Art &amp; Craft'], ['B.Ed'],
    ['P.T.T. · 80.5%'], ['कला एवं शिल्प', 'dv'], ['13+ Years'], ['Early Years'], ['हिंदी', 'dv'], ['Patna, Bihar'],
  ];
  $$('.ribbon-band .track').forEach((tr, k) => {
    const list = k ? [...PHRASES].reverse() : PHRASES;
    let half = '';
    for (let r = 0; r < 3; r++) list.forEach(([t, c]) => { half += `<span class="${c || ''}">${t}</span>`; });
    tr.innerHTML = half + half;
  });

  /* ---------- hero: falling petals & leaves ---------- */
  const petals = $('#petals');
  if (petals && !reduce) {
    const n = isPhone() ? 8 : 14;
    const cols = ['#E8A0A8', '#F4C95D', '#A9C6A6', '#F2A65A', '#BBD3E6', '#93B896'];
    for (let i = 0; i < n; i++) {
      const p = document.createElement('span');
      p.className = 'petal';
      p.style.setProperty('--x', rand(0, 100).toFixed(1) + '%');
      p.style.setProperty('--s', rand(10, 18).toFixed(0) + 'px');
      p.style.setProperty('--c', pick(cols));
      p.style.setProperty('--t', rand(10, 18).toFixed(1) + 's');
      p.style.setProperty('--dl', (-rand(0, 18)).toFixed(1) + 's');
      p.style.setProperty('--dx', rand(-140, 140).toFixed(0) + 'px');
      p.style.setProperty('--r', rand(-540, 540).toFixed(0) + 'deg');
      p.style.setProperty('--ft', rand(1.4, 2.8).toFixed(1) + 's');
      p.appendChild(document.createElement('i'));
      petals.appendChild(p);
    }
  }

  /* ---------- hero: tap / click the book → letters burst out ---------- */
  const heroArt = $('.hero-art');
  const fl = $('#floatLetters');
  const LET = 'अआइईउऊकखगघचछजटडतदनपबमयरलवसह';
  function heroBurst(ox, oy, n, spread) {
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'fl burst';
      s.textContent = pick([...LET]);
      s.style.left = ox + '%';
      s.style.top = oy + '%';
      const a = rand(0, Math.PI * 2), d = rand(80, spread);
      s.style.setProperty('--c', pick(COLORS));
      s.style.setProperty('--s', rand(22, 44).toFixed(0) + 'px');
      s.style.setProperty('--dx', (Math.cos(a) * d).toFixed(0) + 'px');
      s.style.setProperty('--dy', (Math.sin(a) * d - 70).toFixed(0) + 'px');
      s.style.setProperty('--dr', rand(-90, 90).toFixed(0) + 'deg');
      s.style.setProperty('--t', rand(1.3, 2.1).toFixed(2) + 's');
      fl.appendChild(s);
      s.addEventListener('animationend', () => s.remove());
    }
  }
  heroArt.addEventListener('pointerdown', (e) => {
    if (reduce) return;
    const r = heroArt.getBoundingClientRect();
    heroBurst(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100, 12, 200);
    if (navigator.vibrate) navigator.vibrate(10);
  });
  // arriving from the intro book: the open book in the picture erupts with letters
  document.addEventListener('rk:landed', () => {
    if (reduce) return;
    heroBurst(50, 66, isPhone() ? 14 : 20, isPhone() ? 190 : 260);
  });

  /* ---------- scroll parallax (+ phone tilt on Android) ---------- */
  const heroCopy = $('.hero-copy');
  const night = $('#strengths');
  const moon = $('.moon');
  const starsEl = $('#stars');
  const constel = $('.constellation');
  let gx = 0, gy = 0, ticking = false;

  function frame() {
    ticking = false;
    if (reduce) return;
    const y = scrollY, vh = innerHeight;
    if (y < vh * 1.4) {
      heroArt.style.translate = `${gx.toFixed(1)}px ${(y * 0.16 + gy).toFixed(1)}px`;
      heroCopy.style.translate = `0 ${(y * -0.05).toFixed(1)}px`;
    }
    const r = night.getBoundingClientRect();
    if (r.bottom > 0 && r.top < vh) {
      const p = (vh - r.top) / (vh + r.height);
      moon.style.translate = `${(p * 40).toFixed(1)}px ${(70 - p * 170).toFixed(1)}px`;
      starsEl.style.translate = `0 ${(p * -70).toFixed(1)}px`;
      if (constel) constel.style.translate = `0 ${(p * -36).toFixed(1)}px`;
    }
  }
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  frame();

  if (!reduce && !fine && 'DeviceOrientationEvent' in window &&
      typeof DeviceOrientationEvent.requestPermission !== 'function') {
    addEventListener('deviceorientation', (e) => {
      if (e.gamma == null) return;
      gx = Math.max(-1, Math.min(1, e.gamma / 30)) * 14;
      gy = Math.max(-1, Math.min(1, (e.beta - 45) / 30)) * 10;
      request();
    }, { passive: true });
  }

  /* ---------- touch: little sparkle bursts where you tap ---------- */
  if (!fine && !reduce) {
    addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch' || e.target.closest('canvas, .hero-art, .mnav')) return;
      for (let i = 0; i < 7; i++) {
        const s = document.createElement('span');
        s.className = 'spark';
        s.style.left = e.clientX + 'px';
        s.style.top = e.clientY + 'px';
        s.style.setProperty('--c', pick(['#F4C95D', '#F2A65A', '#E8A0A8', '#A9C6A6']));
        s.style.setProperty('--dx', rand(-40, 40).toFixed(0) + 'px');
        body.appendChild(s);
        s.addEventListener('animationend', () => s.remove());
      }
    }, { passive: true });
  }

  /* ---------- desktop: magnetic buttons ---------- */
  if (fine && !reduce) {
    $$('.btn').forEach((b) => {
      b.addEventListener('mousemove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.translate = `${(((e.clientX - r.left) / r.width) - 0.5) * 12}px ${(((e.clientY - r.top) / r.height) - 0.5) * 10}px`;
      });
      b.addEventListener('mouseleave', () => { b.style.translate = ''; });
    });
  }

  /* ---------- contact cards ----------
     Email: Gmail compose in a new tab on computers; on phones the mail app
     (Gmail app for most people) opens directly.
     Call: dials on phones; on computers (no dialer) copies the number. */
  const touch = matchMedia('(pointer: coarse)').matches;
  const ccMail = $('#ccMail');
  if (ccMail && touch) {
    ccMail.href = ccMail.dataset.mailto;
    ccMail.removeAttribute('target');
  }
  const toast = (msg) => {
    let t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); body.appendChild(t); }
    t.textContent = msg;
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600);
  };
  const ccCall = $('#ccCall');
  if (ccCall && !touch) {
    ccCall.addEventListener('click', (e) => {
      e.preventDefault();
      const num = '+91 89683 70912';
      const hi = document.documentElement.lang === 'hi';
      const done = () => toast(hi ? `नंबर कॉपी हो गया ✓ ${num}` : `Number copied ✓ ${num}`);
      if (navigator.clipboard) navigator.clipboard.writeText(num).then(done, () => toast(num));
      else toast(num);
    });
  }

  /* ---------- phone menu ---------- */
  const burger = $('#burger');
  const mnav = document.createElement('div');
  mnav.className = 'mnav';
  mnav.id = 'mnav';
  mnav.setAttribute('aria-hidden', 'true');
  const mlist = document.createElement('nav');
  mlist.setAttribute('aria-label', 'Menu');
  $$('#navLinks a').forEach((a, i) => {
    const m = document.createElement('a');
    m.href = a.getAttribute('href');
    m.className = 'mlink';
    m.style.setProperty('--mi', i);
    m.innerHTML = `<i>0${i + 1}</i>`;
    const sp = document.createElement('span');
    sp.innerHTML = a.innerHTML;
    sp.dataset.hi = a.dataset.hi;
    if (a.dataset.en !== undefined) sp.dataset.en = a.dataset.en;
    m.appendChild(sp);
    mlist.appendChild(m);
  });
  mnav.appendChild(mlist);
  mnav.insertAdjacentHTML('beforeend',
    '<div class="mnav-foot"><a href="mailto:iamrachanadas@gmail.com">iamrachanadas@gmail.com</a><a href="tel:+918968370912">+91 89683 70912</a></div>');
  body.appendChild(mnav);

  const setMenu = (open) => {
    body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mnav.setAttribute('aria-hidden', String(!open));
  };
  burger.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  mnav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  addEventListener('resize', () => { if (innerWidth > 980) setMenu(false); });
})();
