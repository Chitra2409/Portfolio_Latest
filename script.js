(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';

  $$('.yr').forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- measure draw-on paths ---------- */
  const measure = () => $$('.draw').forEach((p) => {
    try { p.style.setProperty('--len', Math.ceil(p.getTotalLength() + 2)); } catch (_) {}
  });

  /* ---------- career chart (built from data) ---------- */
  const career = $('#career');
  const X0 = 2021.55, X1 = 2027.0, L = 70, R = 960, TOP = 70, BASE = 300;
  const xOf = (yr) => L + ((yr - X0) / (X1 - X0)) * (R - L);
  const yOf = (x) => BASE - (BASE - TOP) * Math.pow((x - L) / (R - L), 1.7);
  const nowYr = (() => { const d = new Date(); return Math.min(d.getFullYear() + d.getMonth() / 12, 2026.95); })();
  const events = [
    { yr: 2021.6, label: 'B.Tech begins · UPES', lx: 78, ly: 262, anchor: 'start', go: 'e-upes' },
    { yr: 2022.4, label: 'Excellence Awards List', lx: 200, ly: 236, anchor: 'start', go: 'e-upes' },
    { yr: 2024.42, label: 'cloud intern @ Whizlabs', lx: 470, ly: 150, anchor: 'end', go: 'e-wl' },
    { yr: 2024.62, label: 'InsightInk ships · 30+ users', lx: 470, ly: 290, anchor: 'start', go: 'e-hs' },
    { yr: 2024.88, label: 'ProfSpector (RAG)', lx: 520, ly: 106, anchor: 'end', go: 'e-hs' },
    { yr: 2025.1, label: 'joined ZS Associates', lx: 700, ly: 258, anchor: 'start', go: 'e-zs' },
    { yr: 2025.45, label: 'graduated · 8.97 GPA', lx: 745, ly: 212, anchor: 'start', go: 'e-upes' },
    { yr: 2026.2, label: 'ReadTrack, side project', lx: 760, ly: 66, anchor: 'end', go: null },
    { yr: nowYr, label: 'today: you, reading this', lx: 958, ly: 30, anchor: 'end', now: true },
  ];
  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    parent && parent.appendChild(n);
    return n;
  };
  if (career) {
    // year grid
    for (let y = 2022; y <= 2026; y++) {
      const x = xOf(y);
      el('line', { x1: x, y1: TOP - 30, x2: x, y2: BASE + 20, class: 'grid-l' }, career);
      el('text', { x, y: BASE + 48, class: 'yr-t' }, career).textContent = y;
    }
    const ink = el('g', { filter: 'url(#wobble)' }, career);
    el('path', { d: `M${L - 10} ${BASE + 22} H ${R + 20} M${L - 10} ${BASE + 22} V ${TOP - 40}`, class: 'axis' }, ink);
    el('text', { x: L + 6, y: TOP - 34, class: 'y-lbl' }, career).textContent = '↑ stuff I know';
    // curve + hatched area
    let d = '';
    for (let x = L; x <= xOf(nowYr) + 0.1; x += 6) d += (d ? ' L' : 'M') + x.toFixed(1) + ' ' + yOf(x).toFixed(1);
    const xe = xOf(nowYr);
    el('path', { d: `${d} L ${xe} ${BASE + 22} L ${L} ${BASE + 22} Z`, class: 'area' }, ink);
    el('path', { d, class: 'curve draw' }, ink);
    // points
    events.forEach((e) => {
      const x = xOf(e.yr), y = yOf(x);
      const g = el('g', { class: 'pt' + (e.now ? ' now' : ''), tabindex: e.go ? 0 : -1, role: e.go ? 'link' : 'img', 'aria-label': e.label }, career);
      el('path', { d: `M${x} ${y} L ${e.lx + (e.anchor === 'end' ? 6 : -6)} ${e.ly - 7}`, class: 'leader' }, g);
      el('circle', { cx: x, cy: y, r: 6.5 }, g);
      el('text', { x: e.lx, y: e.ly, 'text-anchor': e.anchor }, g).textContent = e.label;
      if (e.go) {
        const jump = () => {
          const t = document.getElementById(e.go);
          t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
          t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash');
        };
        g.addEventListener('click', jump);
        g.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); jump(); } });
      }
    });
  }
  measure();
  const cw = $('.career-wrap'); if (cw) cw.scrollLeft = cw.scrollWidth;

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((n, i) => {
    if (!n.closest('.hero')) n.style.transitionDelay = `${(i % 4) * 70}ms`;
    io.observe(n);
  });
  // hero staggers in on load
  $$('.hero .reveal').forEach((n, i) => (n.style.transitionDelay = `${150 + i * 110}ms`));
  $$('.hero .draw').forEach((p) => p.style.transitionDelay = '1s');

  /* ---------- nav state ---------- */
  const nav = $('#nav');
  const links = $$('.nav nav a');
  const secs = links.map((a) => $(a.getAttribute('href')));
  const onScroll = () => {
    nav.classList.toggle('scrolled', scrollY > 30);
    let cur = -1;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.45) cur = i; });
    links.forEach((a, i) => a.classList.toggle('active', i === cur));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- brush-pen ink in the hero ---------- */
  const canvas = $('#ink'), hero = $('#hero');
  if (canvas && !reduced) {
    const ctx = canvas.getContext('2d');
    let pts = [], raf = null, dpr = 1;
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = hero.offsetWidth * dpr; canvas.height = hero.offsetHeight * dpr;
    };
    size(); addEventListener('resize', size);
    const LIFE = 1400;
    hero.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      const p = { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr, t: performance.now() };
      const last = pts[pts.length - 1];
      if (last && p.t - last.t > 120) p.brk = true; // lift the pen after a pause
      if (last && !p.brk) {
        const v = Math.hypot(p.x - last.x, p.y - last.y) / Math.max(p.t - last.t, 1);
        p.w = Math.max(1.4, Math.min(9, 9 - v * 3.2)) * dpr; // slower = thicker, like a brush pen
      } else p.w = 2 * dpr;
      pts.push(p);
      if (!raf) raf = requestAnimationFrame(draw);
    });
    hero.addEventListener('pointerleave', () => { const l = pts[pts.length - 1]; if (l) l.end = true; });
    const draw = () => {
      const now = performance.now();
      pts = pts.filter((p) => now - p.t < LIFE);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        if (b.brk || a.end) continue;
        const age = (now - b.t) / LIFE;
        ctx.strokeStyle = `rgba(30, 43, 79, ${0.85 * (1 - age)})`;
        ctx.lineWidth = b.w * (1 - age * 0.5);
        ctx.beginPath(); ctx.moveTo(a.x, a.y);
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        ctx.quadraticCurveTo(a.x, a.y, mx, my); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      raf = pts.length ? requestAnimationFrame(draw) : null;
    };
  }

  /* ---------- case-file sheets ---------- */
  const sheet = $('#sheet'), body = $('#sheetBody');
  const openCase = (id) => {
    const tpl = document.getElementById('case-' + id);
    if (!tpl) return;
    body.innerHTML = ''; body.appendChild(tpl.content.cloneNode(true));
    sheet.showModal(); document.body.classList.add('locked');
    requestAnimationFrame(() => $$('mark', body).forEach((m) => setTimeout(() => m.classList.add('in'), 250)));
  };
  $$('[data-case]').forEach((b) => b.addEventListener('click', () => openCase(b.dataset.case)));
  $('#sheetClose').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', (e) => {
    const r = sheet.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) sheet.close();
  });
  sheet.addEventListener('close', () => document.body.classList.remove('locked'));

  /* ---------- draggable pinboard ---------- */
  let z = 5;
  $$('.pin').forEach((pin) => {
    let sx, sy, ox = 0, oy = 0, moved = false;
    pin.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      sx = e.clientX; sy = e.clientY; moved = false;
      ox = parseFloat(pin.style.getPropertyValue('--dx')) || 0;
      oy = parseFloat(pin.style.getPropertyValue('--dy')) || 0;
      pin.setPointerCapture(e.pointerId);
      pin.classList.add('dragging'); pin.style.zIndex = ++z;
    });
    pin.addEventListener('pointermove', (e) => {
      if (!pin.hasPointerCapture(e.pointerId)) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
      pin.style.setProperty('--dx', ox + dx + 'px');
      pin.style.setProperty('--dy', oy + dy + 'px');
    });
    const end = (e) => { pin.classList.remove('dragging'); try { pin.releasePointerCapture(e.pointerId); } catch (_) {} };
    pin.addEventListener('pointerup', end);
    pin.addEventListener('pointercancel', end);
    // a drag shouldn't count as a click on the linked polaroid
    pin.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } });
    pin.addEventListener('dragstart', (e) => e.preventDefault());
  });

  /* ---------- copy email ---------- */
  const toast = $('#toast'); let tId;
  const say = (m) => { toast.textContent = m; toast.classList.add('show'); clearTimeout(tId); tId = setTimeout(() => toast.classList.remove('show'), 2000); };
  $$('.copy').forEach((b) => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.email); say('copied! talk soon ✎'); }
    catch (_) { location.href = 'mailto:' + b.dataset.email; }
  }));
})();
