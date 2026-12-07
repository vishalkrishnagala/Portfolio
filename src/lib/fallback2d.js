/* A lightweight 2D stand-in for the 3D particles, used when WebGL is missing, blocked
   (privacy shields, some ad blockers, hardware acceleration turned off) or fails to start.
   A glowing dotted globe drawn on a plain 2D canvas: it works on every browser. */
export function startFallback(canvas, { calm = false } = {}) {
  const ctx = canvas.getContext('2d'); if (!ctx) return () => {};
  const N = 900, pts = [];
  for (let i = 0; i < N; i++) {                                  // evenly spread points on a sphere
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = i * 2.399963;
    pts.push([Math.cos(t) * r, y, Math.sin(t) * r]);
  }
  const COLORS = ['#FFB86B', '#FF8FC7', '#C4B5FD', '#7DD3FC'];
  let w = 0, h = 0, dpr = 1, raf = 0, angle = 0, last = performance.now();
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size(); addEventListener('resize', size);

  const draw = now => {
    const dt = Math.min((now - last) / 1000, .05); last = now;
    if (!calm) angle += dt * .25;
    const wide = w >= 900;
    const cx = wide ? w * .7 : w * .5, cy = wide ? h * .5 : h * .26, R = Math.min(w, h) * (wide ? .3 : .3);
    // fade the globe behind the reading-heavy sections, as the 3D version does
    const dim = (() => {
      const mid = innerHeight * (wide ? .5 : .15);
      const sec = [...document.querySelectorAll('.chapter')].filter(s => s.getBoundingClientRect().top <= mid).pop();
      return sec && (sec.id === 'projects' || sec.id === 'certificates') ? .22 : 1;
    })();
    ctx.clearRect(0, 0, w, h);
    const s = Math.sin(angle), c = Math.cos(angle), tilt = .35, st = Math.sin(tilt), ct = Math.cos(tilt);
    for (let i = 0; i < N; i++) {
      const [x0, y0, z0] = pts[i];
      const x = x0 * c - z0 * s, z1 = x0 * s + z0 * c;            // spin around the vertical axis
      const y = y0 * ct - z1 * st, z = y0 * st + z1 * ct;         // tilt toward the viewer
      const depth = (z + 1) / 2;                                  // 0 = back, 1 = front
      ctx.globalAlpha = (.15 + depth * .85) * dim;
      ctx.fillStyle = COLORS[i % COLORS.length];
      ctx.beginPath(); ctx.arc(cx + x * R, cy + y * R, .6 + depth * 1.4, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!document.hidden) raf = requestAnimationFrame(draw);
  };
  const onVis = () => { if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(draw); } };
  document.addEventListener('visibilitychange', onVis);
  raf = requestAnimationFrame(draw);
  canvas.classList.add('ready');
  return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); document.removeEventListener('visibilitychange', onVis); };
}
