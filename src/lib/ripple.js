/* Tap ripples: a soft coloured ring spreads from where a button or card is pressed.
   Works for mouse and touch; skipped for reduced motion. */
const TARGETS = '.btn, .fchip, .cert, .proj, .pthumbs button, .tchips button, #hud button, .copybtn, .cv-btn';

export function startRipples() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const down = e => {
    const el = e.target.closest?.(TARGETS); if (!el) return;
    const r = el.getBoundingClientRect(), size = Math.max(r.width, r.height) * 2.2;
    // a clipping layer inside the element, so the element itself keeps its 3D tilt and glow
    const clip = document.createElement('span'), dot = document.createElement('span');
    clip.className = 'ripple-clip'; dot.className = 'tap-ripple';
    dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    clip.appendChild(dot); el.appendChild(clip);
    dot.addEventListener('animationend', () => clip.remove(), { once: true });
  };
  addEventListener('pointerdown', down, { passive: true });
  return () => removeEventListener('pointerdown', down);
}
