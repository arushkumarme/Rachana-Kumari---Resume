/* =========================================================
   Rachana Kumari — Storybook Portfolio · interactions
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const PALETTE = ['#E07A3A', '#2F5A43', '#4F86A8', '#C9677A', '#D9A441', '#7A5BA8'];

  /* ---------- split hero name into animated letters ---------- */
  function splitChars(el) {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          [...n.textContent].forEach((ch) => {
            if (!ch.trim()) { frag.appendChild(document.createTextNode(ch)); return; }
            const s = document.createElement('span');
            s.className = 'ch';
            s.style.setProperty('--i', i++);
            s.textContent = ch;
            frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
  }
  splitChars($('#heroName'));

  /* ---------- hero art → stacked layers ----------
     The watercolour filters are expensive. Kept in one SVG, every frame of the
     kite / butterfly animation (and every parallax move) re-runs them all.
     Split into stacked SVGs instead: still layers are painted once and cached
     by the GPU; only the small animated layer repaints; parallax just moves
     cached layers. On touch devices the still parts merge into two layers. */
  (function layerHero() {
    const svg = $('.hero-svg');
    if (!svg) return;
    const NS = 'http://www.w3.org/2000/svg';
    const scene = document.createElement('div');
    scene.className = 'hero-scene';
    scene.setAttribute('role', 'img');
    scene.setAttribute('aria-label', svg.getAttribute('aria-label') || '');
    const vb = svg.getAttribute('viewBox');
    const make = (kind) => {
      const s = document.createElementNS(NS, 'svg');
      s.setAttribute('viewBox', vb);
      s.setAttribute('class', 'hl-layer ' + kind);
      s.setAttribute('aria-hidden', 'true');
      s.setAttribute('focusable', 'false');
      scene.appendChild(s);
      return s;
    };
    let cur = null, curKind = '';
    [...svg.children].forEach((k) => {
      const isPl = k.classList.contains('pl');
      if (isPl && finePointer) {
        // desktop: each depth layer moves on its own with the mouse
        const s = make('pl');
        s.dataset.depth = k.dataset.depth;
        k.classList.remove('pl');
        s.appendChild(k);
        cur = null; curKind = '';
        return;
      }
      const kind = isPl ? 'still' : 'anim';
      if (kind !== curKind) { cur = make(kind); curKind = kind; }
      cur.appendChild(k);
    });
    svg.replaceWith(scene);
  })();

  /* ---------- stars helper ---------- */
  function sprinkleStars(container, n) {
    if (!container) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'star';
      s.style.left = rand(0, 100) + '%';
      s.style.top = rand(0, 100) + '%';
      s.style.setProperty('--s', rand(1, 3).toFixed(1) + 'px');
      s.style.setProperty('--t', rand(2, 5).toFixed(1) + 's');
      s.style.setProperty('--dl', rand(0, 5).toFixed(1) + 's');
      frag.appendChild(s);
    }
    container.appendChild(frag);
  }

  /* =========================================================
     Intro — the storybook opens
     ========================================================= */
  const intro = $('#intro');
  let started = false;
  function startSite() {
    if (started) return;
    started = true;
    body.classList.remove('intro-active');
    body.classList.add('ready');
    requestAnimationFrame(buildTimeline);
  }
  let autoOpen = 0;
  function finishIntro() {
    if (!intro || intro.classList.contains('done')) return;
    clearTimeout(autoOpen);
    const dived = intro.classList.contains('zoom');
    intro.classList.add('done');
    try { sessionStorage.setItem('rk-intro', '1'); } catch (e) { /* ignore */ }
    if (dived) body.classList.add('from-book');
    startSite();
    if (dived) setTimeout(() => document.dispatchEvent(new CustomEvent('rk:landed')), 380);
    setTimeout(() => intro.remove(), 1100);
  }

  // a burst of Hindi letters and confetti flying out of the page, towards you
  function introBurst(x, y) {
    const box = document.createElement('div');
    box.className = 'intro-burst';
    box.setAttribute('aria-hidden', 'true');
    const n = innerWidth < 760 ? 24 : 38;
    const chars = [...'अआइईउकखगघचजटतदनपमरलवसह'];
    const reach = Math.max(innerWidth, innerHeight) * 0.75;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      const letter = i % 3 !== 2;
      s.className = letter ? 'ib' : 'ib bit';
      if (letter) s.textContent = pick(chars);
      const a = rand(0, Math.PI * 2), d = rand(reach * 0.45, reach);
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.setProperty('--dx', (Math.cos(a) * d).toFixed(0) + 'px');
      s.style.setProperty('--dy', (Math.sin(a) * d).toFixed(0) + 'px');
      s.style.setProperty('--r', rand(-260, 260).toFixed(0) + 'deg');
      s.style.setProperty('--s', (letter ? rand(26, 58) : rand(8, 16)).toFixed(0) + 'px');
      s.style.setProperty('--c', pick(PALETTE));
      s.style.setProperty('--dl', rand(0, 0.22).toFixed(2) + 's');
      box.appendChild(s);
    }
    intro.appendChild(box);
  }

  // the camera dives into the right-hand page until it fills the screen
  function diveIn() {
    if (!intro || intro.classList.contains('zoom') || intro.classList.contains('done')) return;
    const b = $('.book3d', intro);
    const w = b.offsetWidth, h = b.offsetHeight;
    const cx = b.offsetLeft + w / 2, cy = b.offsetTop + h / 2;
    const vw = intro.clientWidth, vh = intro.clientHeight;
    const zoom = Math.max((2 * Math.max(cx, vw - cx)) / w, (2 * Math.max(cy, vh - cy)) / h) * 1.14;
    intro.style.setProperty('--zoom', zoom.toFixed(3));
    intro.classList.add('zoom');
    introBurst(cx, cy);
    setTimeout(finishIntro, 1250);
  }
  function openBook() {
    if (!intro || intro.classList.contains('open')) return;
    clearTimeout(autoOpen);
    intro.classList.add('open');
    setTimeout(diveIn, 2600);
  }
  let seen = false;
  try { seen = sessionStorage.getItem('rk-intro') === '1'; } catch (e) { /* ignore */ }
  if (new URLSearchParams(location.search).has('intro')) seen = false;

  if (!intro || seen || reduce) {
    intro && intro.remove();
    startSite();
  } else {
    body.classList.add('intro-active');
    sprinkleStars($('.intro-stars'), 90);
    $('#bookCover').addEventListener('click', openBook);
    $('#introSkip').addEventListener('click', finishIntro);
    // no tap needed: the book opens by itself once it has settled in
    autoOpen = setTimeout(openBook, 1500);
    addEventListener('keydown', (e) => {
      if (!intro.isConnected) return;
      if (e.key === 'Escape') finishIntro();
    });
    $('#bookCover').focus({ preventScroll: true });
  }

  /* =========================================================
     Nav, progress pencil, burger, active link
     ========================================================= */
  const nav = $('#nav');
  const pencil = $('#pencil');
  const burger = $('#burger');
  const navLinks = $('#navLinks');

  let scrollQueued = false;
  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => { scrollQueued = false; scrollFrame(); });
  }
  function scrollFrame() {
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 30);
    const max = document.documentElement.scrollHeight - innerHeight;
    pencil.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    updateTimeline();
  }
  addEventListener('scroll', onScroll, { passive: true });

  // the phone menu (burger) lives in motion.js

  const linkFor = (id) => $(`.nav-links a[href="#${id}"]`);
  const secObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        $$('.nav-links a').forEach((a) => a.classList.remove('active'));
        const l = linkFor(en.target.id);
        l && l.classList.add('active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => secObs.observe(s));

  /* =========================================================
     Language toggle (English ⇄ हिंदी)
     ========================================================= */
  let lang = 'en';
  function applyLang(l) {
    lang = l;
    document.documentElement.lang = l === 'hi' ? 'hi' : 'en';
    $$('[data-hi]').forEach((el) => {
      if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
      el.innerHTML = l === 'hi' ? el.dataset.hi : el.dataset.en;
    });
    $$('.lang-btn').forEach((b) => b.classList.toggle('active', b.dataset.lang === l));
    renderBookDetail();
    if (typeof lessonLang === 'function') lessonLang();
    try { localStorage.setItem('rk-lang', l); } catch (e) { /* ignore */ }
    document.dispatchEvent(new CustomEvent('rk:lang', { detail: l }));
    requestAnimationFrame(buildTimeline);
  }
  $$('.lang-btn').forEach((b) => b.addEventListener('click', () => applyLang(b.dataset.lang)));

  /* =========================================================
     Hero — letters fly out of the book, parallax, grass
     ========================================================= */
  const hero = $('#hero');
  const LETTERS = 'अआइईउऊएऐओऔकखगघचछजझटठडढतथदधनपफबभमयरलवशसह';
  const fl = $('#floatLetters');
  let heroVisible = true;
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe(hero);

  function spawnLetter() {
    if (!heroVisible || document.hidden || !body.classList.contains('ready')) return;
    const s = document.createElement('span');
    s.className = 'fl';
    s.textContent = pick([...LETTERS]);
    s.style.setProperty('--c', pick(PALETTE));
    s.style.setProperty('--s', rand(22, 46).toFixed(0) + 'px');
    s.style.setProperty('--dx', rand(-230, 230).toFixed(0) + 'px');
    s.style.setProperty('--dy', rand(-330, -230).toFixed(0) + 'px');
    s.style.setProperty('--dr', rand(-40, 40).toFixed(0) + 'deg');
    s.style.setProperty('--t', rand(4.2, 6.5).toFixed(1) + 's');
    fl.appendChild(s);
    s.addEventListener('animationend', () => s.remove());
  }
  if (!reduce) setInterval(spawnLetter, 620);

  // grass blades
  const grass = $('#grass');
  if (grass) {
    const NS = 'http://www.w3.org/2000/svg';
    const greens = ['#5F9070', '#7FA88A', '#4E7F5E', '#93B896'];
    for (let i = 0; i < 70; i++) {
      const x = rand(-20, 620), h = rand(18, 54), lean = rand(-14, 14);
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', `M${x.toFixed(1)} 548 q ${(lean / 2).toFixed(1)} ${(-h / 2).toFixed(1)} ${lean.toFixed(1)} ${(-h).toFixed(1)}`);
      p.setAttribute('stroke', pick(greens));
      p.setAttribute('stroke-width', rand(2, 3.6).toFixed(1));
      grass.appendChild(p);
    }
  }

  if (finePointer && !reduce) {
    const layers = $$('.pl', hero);
    hero.addEventListener('mousemove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      layers.forEach((l) => {
        const d = +l.dataset.depth || 0;
        l.style.transform = `translate(${(-x * d * 44).toFixed(1)}px, ${(-y * d * 28).toFixed(1)}px)`;
      });
    });
    hero.addEventListener('mouseleave', () => layers.forEach((l) => (l.style.transform = '')));
  }

  /* =========================================================
     Reveal on scroll + counters
     ========================================================= */
  const revObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); revObs.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => revObs.observe(el));

  function countUp(el) {
    const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
    if (reduce) { el.textContent = to.toFixed(dec); return; }
    const t0 = performance.now(), dur = 1800;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = (to * (1 - Math.pow(1 - p, 3))).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const cntObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      cntObs.unobserve(en.target);
      const go = () => (body.classList.contains('ready') ? setTimeout(() => countUp(en.target), 1100) : setTimeout(go, 250));
      go();
    });
  });
  $$('[data-count]').forEach((el) => cntObs.observe(el));

  /* =========================================================
     Night sky — stars, shooting stars, fireflies
     ========================================================= */
  sprinkleStars($('#stars'), innerWidth < 760 ? 70 : 150);
  const ffBox = $('#fireflies');
  for (let i = 0; i < 16; i++) {
    const f = document.createElement('span');
    f.className = 'firefly';
    f.style.left = rand(3, 97) + '%';
    f.style.top = rand(55, 95) + '%';
    f.style.setProperty('--dx', rand(-80, 80).toFixed(0) + 'px');
    f.style.setProperty('--dy', rand(-90, 30).toFixed(0) + 'px');
    f.style.setProperty('--t', rand(5, 10).toFixed(1) + 's');
    f.style.setProperty('--dl', rand(0, 4).toFixed(1) + 's');
    ffBox.appendChild(f);
  }
  if (!reduce) {
    const sky = $('.night .sky');
    const nightSec = sky.closest('section');
    setInterval(() => {
      if (document.hidden || (nightSec && nightSec.classList.contains('paused'))) return;
      const s = document.createElement('span');
      s.className = 'shooting';
      s.style.left = rand(40, 95) + '%';
      s.style.top = rand(3, 35) + '%';
      sky.appendChild(s);
      s.addEventListener('animationend', () => s.remove());
    }, 4200);
  }

  /* =========================================================
     Gentle 3D tilt on cards
     ========================================================= */
  if (finePointer && !reduce) {
    $$('.tilt').forEach((el) => {
      el.addEventListener('mouseenter', () => { el.style.transition = 'transform .15s ease-out, box-shadow .3s'; });
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 11).toFixed(2)}deg) translateY(-6px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1), box-shadow .3s';
        el.style.transform = '';
      });
    });
  }

  /* =========================================================
     Journey — a winding path drawn as you scroll
     ========================================================= */
  const tl = $('#timeline');
  const tlSvg = $('.tl-svg', tl);
  const pBg = $('.tl-bg', tl);
  const pDraw = $('.tl-draw', tl);
  const plane = $('.tl-plane', tl);
  let L = 0, pts = [];

  function buildTimeline() {
    if (!tl) return;
    const W = tl.offsetWidth, H = tl.offsetHeight;
    tlSvg.setAttribute('width', W);
    tlSvg.setAttribute('height', H);
    tlSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    // layout positions (offset*) ignore the reveal transforms, so the path lands on the dots
    pts = $$('.chapter', tl).map((c) => {
      const d = $('.ch-dot', c);
      return [c.offsetLeft + d.offsetLeft + d.offsetWidth / 2, c.offsetTop + d.offsetTop + d.offsetHeight / 2];
    });
    if (!pts.length) return;
    const amp = innerWidth < 760 ? 0 : 75;
    let d = `M ${pts[0][0]} 0 L ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
      const s = i % 2 ? 1 : -1;
      d += ` C ${x1 + amp * s} ${y1 + (y2 - y1) * 0.35}, ${x2 + amp * s} ${y1 + (y2 - y1) * 0.65}, ${x2} ${y2}`;
    }
    const last = pts[pts.length - 1];
    d += ` L ${last[0]} ${H - 40}`;
    pBg.setAttribute('d', d);
    pDraw.setAttribute('d', d);
    L = pDraw.getTotalLength();
    pDraw.style.strokeDasharray = `${L} ${L}`;
    updateTimeline();
  }

  function updateTimeline() {
    if (!tl || !L) return;
    const r = tl.getBoundingClientRect();
    let p = (innerHeight * 0.62 - r.top) / r.height;
    p = Math.max(0, Math.min(1, p));
    pDraw.style.strokeDashoffset = L * (1 - p);
    const at = L * p;
    const a = pDraw.getPointAtLength(Math.max(0, at - 2));
    const b = pDraw.getPointAtLength(Math.min(L, at + 2));
    const pt = pDraw.getPointAtLength(at);
    const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    plane.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${ang.toFixed(1)})`);
    plane.style.opacity = p > 0.003 && p < 0.997 ? 1 : 0;
    $$('.chapter', tl).forEach((c, i) => c.classList.toggle('lit', !!pts[i] && pts[i][1] <= pt.y + 4));
  }

  let rT;
  addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(buildTimeline, 150); });
  addEventListener('load', buildTimeline);
  if (document.fonts) document.fonts.ready.then(buildTimeline);

  /* =========================================================
     Learning — the bookshelf
     ========================================================= */
  const BOOKS = [
    { spine: 'B.Ed', c: '#2F5A43', h: 248, w: 62, r: 0,
      en: { title: 'Bachelor of Education', inst: 'Islamia T.T. (B.Ed) College, Phulwari Sharif, Patna', note: 'Professional teacher education — the pedagogy, planning and classroom practice behind every lesson.' },
      hi: { title: 'बैचलर ऑफ़ एजुकेशन (बी.एड.)', inst: 'इस्लामिया टी.टी. (बी.एड.) कॉलेज, फुलवारी शरीफ़, पटना', note: 'व्यावसायिक शिक्षक शिक्षा — हर पाठ के पीछे की शिक्षण-पद्धति, योजना और कक्षा अभ्यास।' } },
    { spine: 'P.T.T.', c: '#E07A3A', h: 284, w: 66, r: 0, badge: '80.5%',
      en: { title: 'Primary Teacher Training', inst: 'Rajiv Gandhi Institute, Delhi', note: 'A two-year course in primary teaching, completed with an aggregate of 80.5%.' },
      hi: { title: 'प्राथमिक शिक्षक प्रशिक्षण (PTT)', inst: 'राजीव गांधी इंस्टिट्यूट, दिल्ली', note: 'प्राथमिक शिक्षण का दो वर्षीय पाठ्यक्रम, 80.5% कुल अंकों के साथ पूर्ण।' } },
    { spine: 'Graduation', c: '#4F86A8', h: 262, w: 60, r: 0,
      en: { title: 'Bachelor’s Degree', inst: 'Lalit Narayan Mithila University (L.N.M.U.), Bihar', note: 'Undergraduate degree — the academic foundation for a life in teaching.' },
      hi: { title: 'स्नातक उपाधि', inst: 'ललित नारायण मिथिला विश्वविद्यालय (L.N.M.U.), बिहार', note: 'स्नातक उपाधि — शिक्षण जीवन की शैक्षणिक नींव।' } },
    { spine: 'Art & Craft', c: '#C9677A', h: 232, w: 64, r: -4,
      en: { title: 'Drawing, Art & Craft', inst: 'A lifelong skill', note: 'Comfortable with all types of drawing, art and craft — brought into lessons to make learning visual, hands-on and joyful.' },
      hi: { title: 'चित्रकला, कला एवं शिल्प', inst: 'आजीवन कौशल', note: 'हर प्रकार की चित्रकला, कला और शिल्प में सहज — पाठों को दृश्य, व्यावहारिक और आनंददायक बनाने के लिए।' } },
    { spine: 'C.I.C.', c: '#7A5BA8', h: 214, w: 54, r: 0,
      en: { title: 'Certificate in Computer', inst: 'IGNOU — six-month course', note: 'Office skills: Microsoft Word, Excel, PowerPoint and Access.' },
      hi: { title: 'कंप्यूटर सर्टिफिकेट (CIC)', inst: 'इग्नू — छह माह का पाठ्यक्रम', note: 'ऑफ़िस कौशल: माइक्रोसॉफ्ट वर्ड, एक्सेल, पावरपॉइंट और एक्सेस।' } },
    { spine: 'H.S.C.', c: '#D9A441', h: 238, w: 52, r: 0,
      en: { title: 'Higher Secondary (HSC)', inst: 'Bihar School Examination Board (B.S.E.B.), Patna', note: 'Higher secondary schooling, Bihar board.' },
      hi: { title: 'उच्च माध्यमिक (HSC)', inst: 'बिहार विद्यालय परीक्षा समिति (B.S.E.B.), पटना', note: 'उच्च माध्यमिक शिक्षा, बिहार बोर्ड।' } },
    { spine: 'S.S.C.', c: '#5E8C6A', h: 222, w: 52, r: 6,
      en: { title: 'Secondary (SSC)', inst: 'Bihar School Examination Board (B.S.E.B.), Patna', note: 'Secondary schooling, Bihar board.' },
      hi: { title: 'माध्यमिक (SSC)', inst: 'बिहार विद्यालय परीक्षा समिति (B.S.E.B.), पटना', note: 'माध्यमिक शिक्षा, बिहार बोर्ड।' } },
  ];
  const booksEl = $('#books');
  const detailEl = $('#bookDetail');
  let activeBook = 0;

  BOOKS.forEach((b, i) => {
    const btn = document.createElement('button');
    btn.className = 'book' + (i === 0 ? ' active' : '');
    btn.style.setProperty('--c', b.c);
    btn.style.setProperty('--h', b.h + 'px');
    btn.style.setProperty('--w', b.w + 'px');
    btn.style.setProperty('--r', b.r + 'deg');
    btn.setAttribute('aria-label', b.en.title);
    btn.innerHTML = `<span class="spine">${b.spine}</span>`;
    btn.addEventListener('click', () => {
      activeBook = i;
      $$('.book', booksEl).forEach((x, j) => x.classList.toggle('active', j === i));
      renderBookDetail();
      if (navigator.vibrate) navigator.vibrate(8);
      if (innerWidth < 980) {
        const r = detailEl.getBoundingClientRect();
        if (r.top > innerHeight * 0.55) detailEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
    booksEl.appendChild(btn);
  });
  booksEl.insertAdjacentHTML('beforeend', `
    <svg class="shelf-plant" viewBox="0 0 80 120" aria-hidden="true">
      <g filter="url(#wc)">
        <path d="M40 78 C 20 60, 8 40, 14 22 C 30 30, 40 52, 40 78 Z" fill="#5F9070"/>
        <path d="M40 78 C 60 58, 70 36, 64 16 C 48 26, 40 50, 40 78 Z" fill="#7FA88A"/>
        <path d="M40 80 C 36 56, 38 30, 42 8 C 50 30, 46 58, 40 80 Z" fill="#4E7F5E"/>
      </g>
      <path d="M18 78 H62 L56 118 H24 Z" fill="#E07A3A"/><rect x="14" y="72" width="52" height="10" rx="3" fill="#C25E24"/>
    </svg>`);

  function renderBookDetail() {
    if (!detailEl) return;
    const b = BOOKS[activeBook];
    const t = b[lang] || b.en;
    detailEl.style.setProperty('--c', b.c);
    detailEl.innerHTML = `
      <div class="bd-inner" style="--c:${b.c}">
        <span class="bd-tag">${b.spine}</span>
        <h3>${t.title}</h3>
        <p class="bd-inst">${t.inst}</p>
        <p class="bd-note">${t.note}</p>
      </div>
      ${b.badge ? `<div class="sticker"><b>${b.badge}</b><small>${lang === 'hi' ? 'कुल अंक' : 'aggregate'}</small></div>` : ''}`;
  }
  renderBookDetail();

  /* =========================================================
     Lesson — a Class IX–X Hindi period:
     a Rahim doha on the chalkboard (शब्दार्थ + श्लेष) and an अलंकार quiz
     ========================================================= */
  // speech (Hindi voice if the device has one)
  let hiVoice = null;
  const dohaSpeak = $('#dohaSpeak');
  function findVoice() {
    if (!('speechSynthesis' in window)) return;
    hiVoice = speechSynthesis.getVoices().find((v) => /^hi/i.test(v.lang)) || null;
    if (dohaSpeak) dohaSpeak.hidden = !hiVoice;
  }
  if ('speechSynthesis' in window) { findVoice(); speechSynthesis.addEventListener?.('voiceschanged', findVoice); }
  function speak(text, rate = 0.82) {
    if (!hiVoice) return;
    const u = new SpeechSynthesisUtterance(text);
    u.voice = hiVoice; u.lang = hiVoice.lang; u.rate = rate; u.pitch = 1.05;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }
  const tr = (o) => (lang === 'hi' ? o.hi : o.en);
  const buzz = (p) => { if (navigator.vibrate && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate(p); };

  /* ---------- the doha board ---------- */
  const GLOSS = {
    rahiman: { w: 'रहिमन', hi: 'कवि रहीम स्वयं को संबोधित कर रहे हैं', en: 'Rahim, the poet, speaking to himself' },
    raakhie: { w: 'राखिए', hi: 'बचाकर रखिए', en: 'keep it safe, preserve it' },
    soon:    { w: 'सून', hi: 'सूना, व्यर्थ', en: 'empty, worthless' },
    ubrai:   { w: 'ऊबरै', hi: 'उबरना, फिर से मूल्यवान होना', en: 'to recover, to regain worth' },
    moti:    { w: 'मोती', hi: 'मोती', en: 'a pearl' },
    manush:  { w: 'मानुष', hi: 'मनुष्य', en: 'a human being' },
    choon:   { w: 'चून', hi: 'आटा', en: 'flour' },
  };
  // पानी, read three ways — one for each word it governs
  const SHLESH = [
    { k: 'moti',   of: 'की', hi: 'चमक',   en: 'lustre', i: '✨' },
    { k: 'manush', of: 'का', hi: 'सम्मान', en: 'honour', i: '🙏' },
    { k: 'choon',  of: 'का', hi: 'जल',    en: 'water',  i: '💧' },
  ];
  const DOHA_TEXT = 'रहिमन पानी राखिए, बिन पानी सब सून। पानी गए न ऊबरै, मोती, मानुष, चून॥';

  const dBoard = $('#dohaBoard');
  const doha = $('#doha');
  const gloss = $('#gloss');
  const arcs = $('#shleshArcs');
  const tagsEl = $('#shleshTags');
  const hint = $('#dohaHint');
  const bhav = $('#bhavarth');
  const meaningBtn = $('#dohaMeaning');
  let shleshOn = false, glossTimer = 0, writeTimer = 0, written = false;

  function relRect(el) {
    // relative to the board's padding box, the same box the arcs' SVG and the note are placed in
    const b = dBoard.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: r.left - b.left - dBoard.clientLeft, y: r.top - b.top - dBoard.clientTop, w: r.width, h: r.height };
  }
  function showGloss(btn) {
    const g = GLOSS[btn.dataset.k];
    if (!g) return;
    gloss.innerHTML = `<b lang="hi">${g.w}</b><span>${tr(g)}</span>`;
    const r = relRect(btn), bw = dBoard.clientWidth;
    gloss.style.left = Math.max(10, Math.min(bw - 190, r.x + r.w / 2 - 90)) + 'px';
    gloss.style.top = (r.y - 12) + 'px';
    gloss.classList.remove('show'); void gloss.offsetWidth; gloss.classList.add('show');
    $$('.w.key', doha).forEach((w) => w.classList.toggle('on', w === btn));
    clearTimeout(glossTimer);
    glossTimer = setTimeout(() => { gloss.classList.remove('show'); btn.classList.remove('on'); }, 3400);
    buzz(8);
  }
  function layoutShlesh() {
    if (!shleshOn || !tagsEl.children.length) return;
    const src = relRect($('#paaniMain'));
    // on narrow screens the doha wraps and पानी is no longer on the last line:
    // then the arcs fan out from just under the doha, so they never cross the words
    const last = relRect(doha);
    const sx = src.x + src.w / 2, sy = Math.max(src.y + src.h * 0.94, last.y + last.h - 4);
    arcs.setAttribute('viewBox', `0 0 ${dBoard.clientWidth} ${dBoard.clientHeight}`);
    // offsetLeft/Top ignore the tags' pop-in transform, so the arcs land where the tags end up
    arcs.innerHTML = [...tagsEl.children].map((tag, i) => {
      const tx = tagsEl.offsetLeft + tag.offsetLeft + tag.offsetWidth / 2, ty = tagsEl.offsetTop + tag.offsetTop - 6;
      const bend = Math.max(26, (ty - sy) * 0.55);
      return `<path pathLength="1" style="--i:${i}" d="M${sx.toFixed(1)} ${sy.toFixed(1)} C ${sx.toFixed(1)} ${(sy + bend).toFixed(1)} ${tx.toFixed(1)} ${(ty - bend).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}"/>`;
    }).join('');
  }
  function renderTags() {
    tagsEl.innerHTML = SHLESH.map((m, i) =>
      `<span class="stag" style="--i:${i}"><i>${m.i}</i><b lang="hi">${GLOSS[m.k].w} ${m.of} <em>${m.hi}</em></b>${lang === 'hi' ? '' : `<small><span class="from">${GLOSS[m.k].en.replace(/^an? /, '')} → </span>${m.en}</small>`}</span>`).join('');
  }
  function shlesh() {
    if (!written) {   // tapped while the chalk is still writing: finish the writing at once
      clearTimeout(writeTimer);
      dBoard.classList.remove('writing'); dBoard.classList.add('written'); written = true;
    }
    if (shleshOn) {   // play it again
      dBoard.classList.remove('shlesh'); void dBoard.offsetWidth;
    }
    shleshOn = true;
    renderTags();
    dBoard.classList.add('shlesh');
    layoutShlesh();
    hint.classList.add('done');
    hint.innerHTML = lang === 'hi' ? 'एक शब्द, तीन अर्थ — यही <b>श्लेष अलंकार</b> है!' : 'One word, three meanings: <b>श्लेष अलंकार</b>!';
    speak('पानी... मोती की चमक... मनुष्य का सम्मान... और चून का जल।', 0.9);
    buzz([10, 40, 10, 40, 18]);
  }
  function writeDoha() {
    shleshOn = false; written = false;
    dBoard.classList.remove('shlesh', 'written', 'writing');
    arcs.innerHTML = ''; tagsEl.innerHTML = '';
    gloss.classList.remove('show');
    hint.classList.remove('done');
    hint.innerHTML = lang === 'hi' ? '<b>पानी</b> शब्द को छूकर देखिए ✦' : 'Tap the word <b>पानी</b> and watch ✦';
    void dBoard.offsetWidth;
    clearTimeout(writeTimer);
    if (reduce) { dBoard.classList.add('written'); written = true; return; }
    dBoard.classList.add('writing');
    writeTimer = setTimeout(() => { dBoard.classList.add('written'); written = true; }, 3300);
  }

  $$('.w.key', doha).forEach((b) => b.addEventListener('click', () => showGloss(b)));
  $$('.w.paani', doha).forEach((b) => b.addEventListener('click', shlesh));
  meaningBtn.addEventListener('click', () => {
    const open = bhav.hidden;
    bhav.hidden = !open;
    meaningBtn.setAttribute('aria-expanded', String(open));
    if (open) { bhav.classList.remove('pop'); void bhav.offsetWidth; bhav.classList.add('pop'); }
  });
  $('#dohaReplay').addEventListener('click', writeDoha);
  dohaSpeak?.addEventListener('click', () => speak(DOHA_TEXT, 0.75));
  addEventListener('resize', () => requestAnimationFrame(layoutShlesh));
  if (document.fonts) document.fonts.ready.then(() => requestAnimationFrame(layoutShlesh));
  // the doha writes itself the first time the board comes into view
  new IntersectionObserver(([e], o) => {
    if (e.isIntersecting) { if (!shleshOn) writeDoha(); o.disconnect(); }
  }, { threshold: 0.45 }).observe(dBoard);

  /* ---------- अलंकार पहचानो — Board-exam style quiz ---------- */
  const AL = {
    anupras:   { hi: 'अनुप्रास', en: 'Alliteration' },
    yamak:     { hi: 'यमक', en: 'Same word, new meaning' },
    shlesh:    { hi: 'श्लेष', en: 'Pun' },
    upma:      { hi: 'उपमा', en: 'Simile' },
    roopak:    { hi: 'रूपक', en: 'Metaphor' },
    atishay:   { hi: 'अतिशयोक्ति', en: 'Hyperbole' },
    manavikaran: { hi: 'मानवीकरण', en: 'Personification' },
  };
  // the [[…]] parts light up when the answer is revealed
  const QUIZ = [
    { line: '[[चा]]रु [[चं]]द्र की [[चं]]चल किरणें, खेल रहीं हैं जल-थल में', by: { hi: 'मैथिलीशरण गुप्त', en: 'Maithili Sharan Gupt' },
      a: 'anupras', opts: ['yamak', 'anupras', 'upma', 'shlesh'],
      why: { hi: '‘च’ वर्ण की बार-बार आवृत्ति — यही अनुप्रास है।', en: 'The ‘च’ sound repeats again and again: that is anupras.' } },
    { line: '[[कनक]] [[कनक]] ते सौ गुनी, मादकता अधिकाय', by: { hi: 'बिहारी', en: 'Bihari' },
      a: 'yamak', opts: ['shlesh', 'upma', 'yamak', 'roopak'],
      why: { hi: '‘कनक’ दो बार आया और दोनों बार अर्थ अलग — सोना और धतूरा। यह यमक है।', en: '‘कनक’ appears twice with two meanings, gold and the datura plant. Same word, new meaning: yamak.' } },
    { line: 'पीपर पात [[सरिस]] मन डोला', by: { hi: 'तुलसीदास', en: 'Tulsidas' },
      a: 'upma', opts: ['roopak', 'upma', 'atishay', 'yamak'],
      why: { hi: 'मन की तुलना पीपल के पत्ते से, और वाचक शब्द है ‘सरिस’ — इसलिए उपमा।', en: 'The mind is compared to a peepal leaf, with the comparing word ‘सरिस’ (like): upma.' } },
    { line: '[[चरण-कमल]] बंदौं हरि राई', by: { hi: 'सूरदास', en: 'Surdas' },
      a: 'roopak', opts: ['upma', 'anupras', 'roopak', 'shlesh'],
      why: { hi: 'चरणों को ही कमल मान लिया गया, कोई ‘जैसा’ नहीं — यह रूपक है।', en: 'The feet are not like lotuses, they are lotuses. No ‘like’: roopak.' } },
    { line: 'हनुमान की पूँछ में, [[लगन न पाई आग]]। [[लंका सिगरी जल गई]], गए निसाचर भाग॥', by: { hi: 'पारंपरिक उदाहरण', en: 'A classic textbook example' },
      a: 'atishay', opts: ['roopak', 'yamak', 'upma', 'atishay'],
      why: { hi: 'आग लगने से पहले ही पूरी लंका जल गई — बात को बढ़ा-चढ़ाकर कहना अतिशयोक्ति है।', en: 'Lanka burns before the fire even catches. Stretching beyond the possible: atishayokti.' } },
    { line: 'दिवसावसान का समय, मेघमय आसमान से [[उतर रही है]] वह [[संध्या-सुंदरी]]', by: { hi: 'सूर्यकांत त्रिपाठी ‘निराला’', en: 'Suryakant Tripathi ‘Nirala’' },
      a: 'manavikaran', opts: ['shlesh', 'manavikaran', 'yamak', 'atishay'],
      why: { hi: 'संध्या को एक सुंदरी की तरह आसमान से उतरते दिखाया — प्रकृति पर मानव-भाव, यानी मानवीकरण।', en: 'Evening walks down from the sky like a graceful woman. Nature given human form: manavikaran.' } },
  ];
  const quiz = $('#quiz');
  let qi = 0, score = 0, streak = 0, best = 0, answered = false, results = [];

  const lineHTML = (s) => s.replace(/\[\[(.+?)\]\]/g, '<mark>$1</mark>');
  function quizShell() {
    quiz.innerHTML = `
      <div class="q-top">
        <span class="q-badge"></span>
        <span class="q-streak" aria-label="streak"></span>
        <span class="q-score"></span>
      </div>
      <div class="q-dots">${QUIZ.map(() => '<i></i>').join('')}</div>
      <div class="q-stage"></div>`;
  }
  function updateTop() {
    $('.q-badge', quiz).textContent = lang === 'hi' ? 'बोर्ड परीक्षा · 1 अंक' : 'Board exam · 1 mark';
    $('.q-score', quiz).innerHTML = `<b>${score}</b>/${QUIZ.length}`;
    const st = $('.q-streak', quiz);
    st.textContent = streak >= 2 ? `🔥 ${streak}` : '';
    st.classList.toggle('hot', streak >= 2);
    $$('.q-dots i', quiz).forEach((d, i) => {
      d.className = results[i] === true ? 'ok' : results[i] === false ? 'no' : i === qi ? 'now' : '';
    });
  }
  function renderQ(animate = true) {
    const q = QUIZ[qi], stage = $('.q-stage', quiz);
    stage.innerHTML = `
      <article class="q-card${animate ? ' enter' : ''}">
        <p class="q-ask">${lang === 'hi' ? `प्रश्न ${qi + 1}. इस पंक्ति में कौन-सा अलंकार है?` : `Q${qi + 1}. Which alankar is in this line?`}</p>
        <blockquote class="q-line" lang="hi">${lineHTML(q.line)}</blockquote>
        <p class="q-by">— ${tr(q.by)}</p>
        <div class="q-opts">${q.opts.map((k) => `<button class="q-opt" data-k="${k}"><b lang="hi">${AL[k].hi}</b>${lang === 'hi' ? '' : `<small>${AL[k].en}</small>`}</button>`).join('')}</div>
        <div class="q-why" hidden></div>
        <button class="btn q-next" hidden>${qi < QUIZ.length - 1 ? (lang === 'hi' ? 'अगला प्रश्न →' : 'Next question →') : (lang === 'hi' ? 'परिणाम देखें →' : 'See my result →')}</button>
      </article>`;
    answered = results[qi] !== undefined;
    $$('.q-opt', stage).forEach((b) => b.addEventListener('click', () => answer(b)));
    $('.q-next', stage).addEventListener('click', next);
    if (answered) revealQ(null, true);
    updateTop();
  }
  function revealQ(picked, silent) {
    const q = QUIZ[qi], card = $('.q-card', quiz);
    card.classList.add('done');
    $$('.q-opt', card).forEach((b) => {
      b.disabled = true;
      if (b.dataset.k === q.a) b.classList.add('right');
    });
    if (picked && picked.dataset.k !== q.a) picked.classList.add('wrong');
    const why = $('.q-why', card);
    const ok = results[qi];
    why.innerHTML = `<b>${ok ? (lang === 'hi' ? 'सही उत्तर! ✓' : 'Correct! ✓') : (lang === 'hi' ? `उत्तर: ${AL[q.a].hi}` : `Answer: ${AL[q.a].hi}`)}</b> ${tr(q.why)}`;
    why.hidden = false;
    $('.q-next', card).hidden = false;
    if (!silent) card.classList.add(ok ? 'yay' : 'oops');
  }
  function answer(btn) {
    if (answered) return;
    answered = true;
    const ok = btn.dataset.k === QUIZ[qi].a;
    results[qi] = ok;
    if (ok) { score++; streak++; best = Math.max(best, streak); burstAt(btn, 18); buzz([12, 30, 12]); }
    else { streak = 0; buzz(60); }
    revealQ(btn);
    updateTop();
  }
  function next() {
    const card = $('.q-card', quiz);
    card.classList.add('leave');
    setTimeout(() => {
      if (qi < QUIZ.length - 1) { qi++; renderQ(); }
      else finish();
    }, reduce ? 0 : 380);
  }
  function finish(animate = true) {
    qi = QUIZ.length;
    const full = score === QUIZ.length;
    const msg = full ? { hi: 'पूरे अंक! 🎉', en: 'Full marks! 🎉' }
      : score >= 4 ? { hi: 'बहुत बढ़िया! 👏', en: 'Excellent work! 👏' }
      : { hi: 'अच्छी कोशिश — फिर से करें! 💪', en: 'Good try. Once more! 💪' };
    $('.q-stage', quiz).innerHTML = `
      <article class="q-card q-result${animate ? ' enter' : ''}">
        <p class="q-ask">${lang === 'hi' ? 'आपका परिणाम' : 'Your result'}</p>
        <div class="q-big"><b>${score}</b><span>/${QUIZ.length}</span></div>
        <p class="q-msg">${tr(msg)}</p>
        <p class="q-sub">${lang === 'hi' ? `सबसे लंबी लय: ${best} 🔥 · मेरी कक्षा में हर अलंकार एक कहानी से याद होता है।` : `Best streak: ${best} 🔥 · In my class, every alankar is remembered through a story.`}</p>
        <button class="btn q-again">${lang === 'hi' ? '↺ फिर से खेलें' : '↺ Play again'}</button>
      </article>`;
    $('.q-again', quiz).addEventListener('click', () => {
      qi = 0; score = 0; streak = 0; best = 0; results = [];
      renderQ();
    });
    updateTop();
    $$('.q-dots i', quiz).forEach((d, i) => { d.className = results[i] ? 'ok' : 'no'; });
    if (animate && score >= 4) { setTimeout(() => burstAt($('.q-big', quiz), 40), 250); buzz([20, 40, 20, 40, 40]); }
    if (animate && full) speak('शाबाश! पूरे अंक!');
  }
  function burstAt(el, n) {
    if (reduce) return;
    const r = el.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'spark';
      s.style.left = r.left + r.width / 2 + 'px';
      s.style.top = r.top + r.height / 2 + 'px';
      s.style.setProperty('--c', pick(['#F2D27A', '#F4C95D', '#E8A0A8', '#FBF6EA', '#A9C6A6']));
      s.style.setProperty('--dx', rand(-160, 160).toFixed(0) + 'px');
      s.style.width = s.style.height = rand(8, 16).toFixed(0) + 'px';
      s.style.animationDuration = rand(0.8, 1.4).toFixed(2) + 's';
      s.style.transform = `translateY(${rand(-120, 30).toFixed(0)}px)`;
      body.appendChild(s);
      s.addEventListener('animationend', () => s.remove());
    }
  }
  quizShell();
  renderQ(false);

  // re-draw the lesson's generated text when the language changes
  function lessonLang() {
    if (shleshOn) { renderTags(); layoutShlesh(); hint.innerHTML = lang === 'hi' ? 'एक शब्द, तीन अर्थ — यही <b>श्लेष अलंकार</b> है!' : 'One word, three meanings: <b>श्लेष अलंकार</b>!'; }
    else hint.innerHTML = lang === 'hi' ? '<b>पानी</b> शब्द को छूकर देखिए ✦' : 'Tap the word <b>पानी</b> and watch ✦';
    gloss.classList.remove('show');
    if (qi >= QUIZ.length) finish(false); else renderQ(false);
  }

  /* =========================================================
     Sparkle trail (desktop only)
     ========================================================= */
  if (finePointer && !reduce) {
    let lastT = 0;
    addEventListener('mousemove', (e) => {
      const now = performance.now();
      if (now - lastT < 70 || !body.classList.contains('ready')) return;
      lastT = now;
      const s = document.createElement('span');
      s.className = 'spark';
      s.style.left = e.clientX + 'px';
      s.style.top = e.clientY + 'px';
      s.style.setProperty('--c', pick(['#F4C95D', '#F2A65A', '#E8A0A8']));
      s.style.setProperty('--dx', rand(-16, 16).toFixed(0) + 'px');
      body.appendChild(s);
      s.addEventListener('animationend', () => s.remove());
    }, { passive: true });
  }

  /* ---------- initial language & state ---------- */
  let saved = 'en';
  try { saved = localStorage.getItem('rk-lang') || 'en'; } catch (e) { /* ignore */ }
  if (saved === 'hi') applyLang('hi');
  onScroll();
})();
