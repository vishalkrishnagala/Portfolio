/* Page-wide effects that work on the rendered DOM. Started once by App after mount. */
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { game } from './game.js';

const SKY = [
  ['#3A1C71', '#D7466F', '#FF8C42'], // hero: dusk violet, sakura red, sunset
  ['#0B4D5C', '#1E6FA8', '#2DD4BF'], // ML: deep teal, sky blue, aqua
  ['#5A0F1E', '#A3201F', '#FF7A3D'], // security: crimson, red, ember
  ['#4A1D5C', '#C2407E', '#F6A6C1'], // projects: plum, sakura, petal
  ['#4A3510', '#B07A12', '#FFC857'], // certificates: bronze, gold
  ['#1B2A6B', '#C2407E', '#FF8C42']  // contact: night blue to sunset
];

export function startEffects() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const cleanups = [];
  const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); cleanups.push(() => t.removeEventListener(ev, fn, o)); };
  const sections = [...document.querySelectorAll('.chapter')];

  /* --- reveal sections (adds .in once a section enters) --- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); }), { threshold: 0, rootMargin: '0px 0px -30% 0px' });
  sections.forEach(s => io.observe(s));
  cleanups.push(() => io.disconnect());

  /* --- each project row wipes in when it reaches the viewport --- */
  const rowIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); rowIO.unobserve(e.target); } }), { rootMargin: '0px 0px -18% 0px' });
  document.querySelectorAll('.prow').forEach(r => rowIO.observe(r));
  cleanups.push(() => rowIO.disconnect());

  /* --- current section → rail dots, sky palette, "explorer" achievement --- */
  const rail = document.getElementById('rail'), sky = document.getElementById('sky');
  let skyCur = -1;
  const onScroll = () => {
    // stacked (phone/tablet portrait) layouts switch colours when a section reaches near the top
    const mid = innerHeight * (innerWidth < 900 ? .15 : .5); let cur = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= mid) cur = i; });
    if (rail) [...rail.children].forEach((d, i) => d.classList.toggle('on', i === cur));
    if (cur !== skyCur && sky) { skyCur = cur; const [a, b, c] = SKY[cur] || SKY[0]; sky.style.setProperty('--s1', a); sky.style.setProperty('--s2', b); sky.style.setProperty('--s3', c); }
    if (cur === sections.length - 1) game.unlock('explorer');
    // header frost, progress line, speed lines, parallax numbers
    document.querySelector('header')?.classList.toggle('solid', scrollY > 40);
    const m = document.documentElement.scrollHeight - innerHeight;
    const prog = document.getElementById('progress'); if (prog) prog.style.transform = `scaleX(${m > 0 ? scrollY / m : 0})`;
    const lines = document.getElementById('lines'); if (lines) lines.style.opacity = Math.max(0, .06 * (1 - scrollY / (innerHeight * .8)));
    if (!calm) document.querySelectorAll('.ep-num').forEach(n => n.style.setProperty('--py', (n.parentElement.getBoundingClientRect().top * -.18).toFixed(1)));
  };
  on(window, 'scroll', onScroll, { passive: true }); onScroll();

  /* --- manga speed lines --- */
  const lines = document.getElementById('lines');
  if (lines && !lines.firstChild) {
    let rays = '';
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * Math.PI * 2 + Math.sin(i * 12.9898) * .02, w = .0035 + Math.abs(Math.sin(i * 78.233)) * .006, inner = .16 + Math.abs(Math.sin(i * 3.7)) * .1;
      const p = (ang, r) => `${(50 + Math.cos(ang) * r * 50).toFixed(2)},${(50 + Math.sin(ang) * r * 50).toFixed(2)}`;
      rays += `<polygon points="${p(a - w, 1.5)} ${p(a + w, 1.5)} ${p(a, inner)}"/>`;
    }
    lines.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><g fill="#fff">${rays}</g></svg>`;
    lines.style.setProperty('--lx', innerWidth >= 900 ? '70%' : '50%');
  }

  /* --- episode labels decode when they appear --- */
  const GLYPHS = '!<>-_\\/[]{}=+*^?#01ABCDEF';
  const decode = el => {
    if (el.dataset.done) return; el.dataset.done = 1; if (calm) return;
    const final = el.textContent, start = performance.now();
    (function frame(t) {
      const k = Math.min(1, (t - start) / 750), n = Math.floor(final.length * k);
      el.textContent = final.slice(0, n) + [...final.slice(n)].map(ch => ch === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0]).join('');
      if (k < 1) requestAnimationFrame(frame); else el.textContent = final;
    })(start);
  };
  const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { decode(e.target); io2.unobserve(e.target); } }), { rootMargin: '0px 0px -20% 0px' });
  document.querySelectorAll('.chapter:not(.hero) .ep').forEach(el => io2.observe(el));
  cleanups.push(() => io2.disconnect());

  if (!calm) {
    /* --- shooting stars --- */
    let alive = true; cleanups.push(() => { alive = false; });
    const fire = () => {
      if (!alive) return;
      if (!document.hidden && sky) {
        const s = document.createElement('i'); s.className = 'shoot';
        s.style.left = (45 + Math.random() * 55) + '%'; s.style.top = (Math.random() * 45) + '%';
        s.style.setProperty('--a', (-150 - Math.random() * 25) + 'deg');
        sky.append(s); setTimeout(() => s.remove(), 1400);
      }
      setTimeout(fire, 2600 + Math.random() * 4200);
    };
    setTimeout(fire, 1800);

    /* --- click / tap sparkles --- */
    const COLS = ['#FF8FC7', '#FFB86B', '#7DD3FC', '#FFD6E8', '#C4B5FD'];
    on(window, 'pointerdown', e => {
      if (e.target.closest('input, textarea, dialog')) return;
      const ring = document.createElement('i'); ring.className = 'ripple'; ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px';
      document.body.append(ring); setTimeout(() => ring.remove(), 650);
      for (let k = 0; k < 10; k++) {
        const p = document.createElement('i'), a = (k / 10) * Math.PI * 2 + Math.random() * .5, d = 40 + Math.random() * 50;
        p.className = 'spark'; p.style.left = e.clientX + 'px'; p.style.top = e.clientY + 'px';
        p.style.setProperty('--dx', Math.cos(a) * d + 'px'); p.style.setProperty('--dy', Math.sin(a) * d + 'px');
        p.style.setProperty('--r', (Math.random() * 360) + 'deg'); p.style.setProperty('--col', COLS[k % COLS.length]);
        document.body.append(p); setTimeout(() => p.remove(), 800);
      }
    }, { passive: true });

    startPetals(on, cleanups);
  }

  if (fine && !calm) {
    /* --- cursor ring --- */
    const ring = document.querySelector('.cursor'), dot = document.querySelector('.cursor-dot');
    let cx = innerWidth / 2, cy = innerHeight / 2, rx = cx, ry = cy, raf;
    on(window, 'pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      cx = e.clientX; cy = e.clientY; document.body.classList.add('has-cursor');
      dot.style.transform = `translate(${cx}px, ${cy}px)`;
    }, { passive: true });
    on(document.documentElement, 'pointerleave', () => document.body.classList.remove('has-cursor'));
    on(window, 'pointerdown', () => ring.classList.add('down'));
    on(window, 'pointerup', () => ring.classList.remove('down'));
    (function follow() { rx += (cx - rx) * .2; ry += (cy - ry) * .2; ring.style.transform = `translate(${rx}px, ${ry}px) scale(var(--s, 1))`; raf = requestAnimationFrame(follow); })();
    cleanups.push(() => cancelAnimationFrame(raf));
    on(document, 'pointerover', e => {
      const v = e.target.closest('.proj, .cert, .fan'), h = e.target.closest('a, button, .contact, .fchip');
      ring.classList.toggle('view', !!v); ring.classList.toggle('hover', !v && !!h);
    });

    /* --- magnetic buttons + tilt/glare/foil on cards (event delegation, so React re-renders are fine) --- */
    on(document, 'pointermove', e => {
      const b = e.target.closest('.btn');
      if (b) { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px, ${(e.clientY - r.top - r.height / 2) * .3}px)`; }
      const c = e.target.closest('.proj, .cert');
      if (c) {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.transform = `perspective(1000px) rotateX(${(.5 - y) * 7}deg) rotateY(${(x - .5) * 9}deg) translateY(-4px)`;
        c.style.setProperty('--gx', x * 100 + '%'); c.style.setProperty('--gy', y * 100 + '%');
        c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
        c.style.setProperty('--fx', (x * 100) + '%'); c.style.setProperty('--fy', (y * 100) + '%');
      }
    });
    on(document, 'pointerout', e => {
      const b = e.target.closest('.btn'); if (b && !b.contains(e.relatedTarget)) b.style.transform = '';
      const c = e.target.closest('.proj, .cert'); if (c && !c.contains(e.relatedTarget)) c.style.transform = '';
    });

    /* --- weighted smooth scrolling (mouse/trackpad only) --- */
    const lenis = new Lenis({ lerp: .1 });
    window.__lenis = lenis;
    let lr; const loop = t => { lenis.raf(t); lr = requestAnimationFrame(loop); }; lr = requestAnimationFrame(loop);
    on(document, 'click', e => {
      const a = e.target.closest('a[href^="#"]'); if (!a) return;
      const id = a.getAttribute('href'), el = id.length > 1 && document.querySelector(id); if (!el) return;
      e.preventDefault(); lenis.scrollTo(el, { duration: 1.6 });
    });
    cleanups.push(() => { cancelAnimationFrame(lr); lenis.destroy(); window.__lenis = null; });
  }

  return () => cleanups.forEach(f => f());
}

/* --- falling sakura petals you can catch --- */
function startPetals(on, cleanups) {
  const cv = document.getElementById('petals'); if (!cv) return;
  const ctx = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 1.5);
  const size = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); on(window, 'resize', size);
  const R = Math.random, COUNT = innerWidth < 900 ? 14 : 28;
  const make = top => ({ x: R() * innerWidth, y: top ? -20 - R() * innerHeight : R() * innerHeight, s: 7 + R() * 9, vy: .35 + R() * .6, vx: .2 + R() * .5,
    rot: R() * 6.28, vr: (R() - .5) * .03, flip: R() * 6.28, vf: .02 + R() * .03, sway: R() * 6.28, hue: R() });
  const petals = Array.from({ length: COUNT }, () => make(false));
  let mx = -999, my = -999, last = performance.now(), live = true, raf;
  on(window, 'pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX; my = e.clientY; } }, { passive: true });
  on(window, 'pointerdown', e => {
    for (const p of petals) if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < p.s * 1.8 + 8) { Object.assign(p, make(true)); game.petal(); break; }
  });
  on(document, 'visibilitychange', () => { live = !document.hidden; if (live) { last = performance.now(); raf = requestAnimationFrame(tick); } });
  function draw(p) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(Math.cos(p.flip) * .9 + .1, 1);
    const g = ctx.createLinearGradient(0, -p.s, 0, p.s);
    g.addColorStop(0, p.hue > .5 ? '#FFE3EE' : '#FFD6E8'); g.addColorStop(1, p.hue > .5 ? '#FF8FC7' : '#FF9EB8');
    ctx.fillStyle = g; ctx.globalAlpha = .85; ctx.beginPath(); ctx.moveTo(0, p.s);
    ctx.bezierCurveTo(p.s * .9, p.s * .3, p.s * .7, -p.s * .8, p.s * .12, -p.s); ctx.lineTo(0, -p.s * .72); ctx.lineTo(-p.s * .12, -p.s);
    ctx.bezierCurveTo(-p.s * .7, -p.s * .8, -p.s * .9, p.s * .3, 0, p.s); ctx.fill(); ctx.restore();
  }
  function tick(now) {
    if (!live) return;
    const dt = Math.min(3, (now - last) / 16.7); last = now;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of petals) {
      p.sway += .02 * dt; p.flip += p.vf * dt; p.rot += p.vr * dt;
      p.x += (p.vx + Math.sin(p.sway) * .6) * dt; p.y += p.vy * dt * 1.4;
      const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy);
      if (d < 70 && d > 0) { p.x += dx / d * (70 - d) * .02; p.y += dy / d * (70 - d) * .02; }
      if (p.y > innerHeight + 30 || p.x > innerWidth + 30) Object.assign(p, make(true), { x: R() * innerWidth * .9 - innerWidth * .1 });
      draw(p);
    }
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);
  cleanups.push(() => { live = false; cancelAnimationFrame(raf); });
}
