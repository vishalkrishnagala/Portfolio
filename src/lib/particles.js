/* GPU particle morph: one shape per section, blended in a shader.
   Imported lazily by App (dynamic import), so three.js is a separate chunk. */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import { CERTS } from '../data/content.js';

/* lite: weaker devices get fewer particles, no bloom and a lower resolution.
   calm: "reduce motion" is on, so the shapes turn very slowly and scrolling doesn't spin them. */
export async function startParticles(canvas, { lite = false, calm = false } = {}) {
  await document.fonts.load('700 100px "Clash Grotesk"').catch(() => {});

  const mobile = innerWidth < 900;
  const N = lite ? 4000 : mobile ? 7000 : 15000;
  const rnd = (() => { let s = 1337; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

  /* ------------ shape generators: each returns N xyz points ------------ */
  const fromSampler = (geo, n, out, offset = 0, m = new THREE.Matrix4()) => {
    const s = new MeshSurfaceSampler(new THREE.Mesh(geo)).build(), p = new THREE.Vector3();
    for (let i = 0; i < n; i++) { s.sample(p); p.applyMatrix4(m); out.set([p.x, p.y, p.z], (offset + i) * 3); }
  };
  function sphere() {
    const a = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, r = 1.75 * (0.96 + rnd() * 0.08) * (i % 9 === 0 ? 1 + rnd() * .6 : 1);
      const s = Math.sqrt(1 - u * u); a.set([s * Math.cos(th) * r, u * r, s * Math.sin(th) * r], i * 3);
    }
    return a;
  }
  function padlock() {
    const a = new Float32Array(N * 3), nBody = Math.floor(N * .64), nShackle = Math.floor(N * .3), nHole = N - nBody - nShackle;
    const body = new THREE.BoxGeometry(2.4, 1.85, .7, 8, 8, 4);
    fromSampler(body, nBody, a, 0, new THREE.Matrix4().makeTranslation(0, -.75, 0));
    const shackle = new THREE.TorusGeometry(.78, .16, 12, 64, Math.PI);
    fromSampler(shackle, nShackle, a, nBody, new THREE.Matrix4().makeTranslation(0, .2, 0));
    // keyhole: a small ring on the front face
    for (let i = 0; i < nHole; i++) { const t = rnd() * Math.PI * 2, r = .18 + rnd() * .04; a.set([Math.cos(t) * r, -.6 + Math.sin(t) * r, .37], (nBody + nShackle + i) * 3); }
    return a;
  }
  function network() {
    const a = new Float32Array(N * 3), layers = [4, 6, 6, 3], X = [-1.9, -.65, .65, 1.9], nodes = [];
    layers.forEach((n, L) => { for (let k = 0; k < n; k++) nodes.push({ L, x: X[L], y: (k - (n - 1) / 2) * .62, z: (rnd() - .5) * .4 }); });
    const nNodes = Math.floor(N * .45);
    for (let i = 0; i < N; i++) {
      if (i < nNodes) { // fuzzy spheres at each node
        const nd = nodes[i % nodes.length], u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, r = .13 * Math.cbrt(rnd()), s = Math.sqrt(1 - u * u);
        a.set([nd.x + s * Math.cos(th) * r, nd.y + u * r, nd.z + s * Math.sin(th) * r], i * 3);
      } else { // points along connections between neighbouring layers
        const L = Math.floor(rnd() * 3), A = nodes.filter(n => n.L === L), B = nodes.filter(n => n.L === L + 1);
        const p = A[Math.floor(rnd() * A.length)], q = B[Math.floor(rnd() * B.length)], t = rnd();
        a.set([p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t, p.z + (q.z - p.z) * t], i * 3);
      }
    }
    return a;
  }
  function text(str, width) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let size = 420; x.font = `700 ${size}px "Clash Grotesk", sans-serif`;
    while (x.measureText(str).width > 960 && size > 80) { size -= 10; x.font = `700 ${size}px "Clash Grotesk", sans-serif`; }
    x.fillText(str, 512, 270);
    const d = x.getImageData(0, 0, 1024, 512).data, px = [];
    for (let yy = 0; yy < 512; yy += 2) for (let xx = 0; xx < 1024; xx += 2) if (d[(yy * 1024 + xx) * 4 + 3] > 128) px.push(xx, yy);
    const a = new Float32Array(N * 3), k = px.length / 2, sc = width / 1024;
    for (let i = 0; i < N; i++) { const j = Math.floor(rnd() * k) * 2; a.set([(px[j] - 512) * sc + (rnd() - .5) * .02, -(px[j + 1] - 256) * sc + (rnd() - .5) * .02, (rnd() - .5) * .35], i * 3); }
    return a;
  }
  const SHAPES = [sphere(), network(), padlock(), text('</>', 3.9), text(String(CERTS.length), 4.2), text('hello', 3.9)];
  const TINTS = [[0xFFB86B, 0xFF6FAE], [0x5EEAD4, 0x7DD3FC], [0xFF5C5C, 0xFFB020], [0xFF8FC7, 0xC4B5FD], [0xFFD166, 0xFF9F68], [0xFF7EB6, 0x7AD7FF]]
    .map(([a, b]) => [new THREE.Color(a), new THREE.Color(b)]);

  /* ------------ renderer ------------ */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: lite ? 'default' : 'high-performance' });
  const dpr = lite ? 1 : Math.min(devicePixelRatio || 1, 1.5);
  // if the browser or graphics driver drops WebGL later, App swaps in the 2D fallback
  canvas.addEventListener('webglcontextlost', () => dispatchEvent(new Event('fx-failed')), { once: true });
  renderer.setPixelRatio(dpr); renderer.setSize(innerWidth, innerHeight, false);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, .1, 50);
  camera.position.set(0, 0, 7.5);

  /* ------------ particles: all motion runs on the GPU ------------ */
  // posA/posB hold the two shapes being blended; the shader mixes them.
  const geo = new THREE.BufferGeometry();
  const posA = new Float32Array(N * 3), posB = new Float32Array(N * 3), seed = new Float32Array(N), bright = new Float32Array(N), pick = new Float32Array(N);
  posA.set(SHAPES[0]); posB.set(SHAPES[1]);
  for (let i = 0; i < N; i++) { seed[i] = rnd() * Math.PI * 2; bright[i] = .45 + rnd() * .55 + (rnd() < .04 ? .8 : 0); pick[i] = rnd(); }
  geo.setAttribute('position', new THREE.BufferAttribute(posA, 3)); // also used by three for bounds
  geo.setAttribute('posB', new THREE.BufferAttribute(posB, 3));
  geo.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  geo.setAttribute('bright', new THREE.BufferAttribute(bright, 1));
  geo.setAttribute('pick', new THREE.BufferAttribute(pick, 1));

  const uniforms = {
    uMix: { value: 0 }, uTime: { value: 0 }, uIntro: { value: 0 },
    uMouseNdc: { value: new THREE.Vector2(9, 9) }, uMouseW: { value: new THREE.Vector3() }, uMouseOn: { value: 0 }, uAspect: { value: innerWidth / innerHeight },
    uHold: { value: 0 }, uDim: { value: 1 }, uShockPos: { value: new THREE.Vector2(9, 9) }, uShockT: { value: 99 }, uRainbow: { value: 0 },
    uTintA: { value: new THREE.Color(0xFFB86B) }, uTintB: { value: new THREE.Color(0xFF6FAE) },
    uSize: { value: mobile ? .05 : .042 }, uScale: { value: innerHeight * dpr / 2 }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 posB; attribute float seed; attribute float bright; attribute float pick;
      uniform vec3 uTintA, uTintB; varying vec3 vC;
      uniform float uMix, uTime, uIntro, uSize, uScale, uMouseOn, uAspect, uHold, uShockT, uRainbow, uDim;
      uniform vec2 uMouseNdc, uShockPos; uniform vec3 uMouseW;
      varying float vB;
      void main() {
        float e = uMix * uMix * (3.0 - 2.0 * uMix);
        vec3 p = mix(position, posB, e);
        float sw = sin(e * 3.14159) * 0.45;                                  // swirl mid-morph
        p += vec3(sin(seed * 3.0 + uTime), cos(seed * 2.0 + uTime * 0.8), sin(seed + uTime * 0.6)) * sw;
        p.xy += vec2(sin(uTime * 0.9 + seed), cos(uTime * 0.8 + seed * 1.3)) * 0.012;  // breathing
        float sc = (1.0 - uIntro) * (1.0 - uIntro) * 6.0;                    // intro gather
        p += vec3(cos(seed * 7.0), sin(seed * 5.0) * 0.6, sin(seed * 3.0)) * sc;
        // Everything interactive is measured on SCREEN, so it stays under the cursor while the shape spins.
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vec4 cp = projectionMatrix * viewMatrix * wp;
        vec2 ndc = cp.xy / cp.w;
        vec2 dm = (ndc - uMouseNdc) * vec2(uAspect, 1.0); float lm = length(dm);
        vec2 dirM = lm > 1e-4 ? dm / lm : vec2(0.0);
        float rep = uMouseOn * smoothstep(0.14, 0.0, lm) * (1.0 - uHold);                 // cursor repel
        wp.xy += dirM * rep * 0.35; wp.z += rep * 0.3;
        float att = uHold * smoothstep(1.1, 0.0, lm);                                     // hold = gravity well
        vec3 orbit = vec3(sin(seed * 9.0 + uTime * 2.5), cos(seed * 7.0 + uTime * 2.5), sin(seed * 5.0)) * (0.12 + 0.25 * fract(seed));
        wp.xyz = mix(wp.xyz, uMouseW + orbit, att * 0.9);
        vec2 ds = (ndc - uShockPos) * vec2(uAspect, 1.0); float ls = length(ds);          // click shockwave
        float wave = exp(-pow((ls - uShockT * 1.5) * 6.0, 2.0)) * exp(-uShockT * 1.4);
        wp.xy += (ls > 1e-4 ? ds / ls : vec2(0.0)) * wave * 0.9; wp.z += wave * 0.7;
        vec4 mv = viewMatrix * wp;
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * uScale * (0.75 + bright * 0.5) / -mv.z;
        vC = mix(uTintA, uTintB, smoothstep(0.15, 0.85, pick + 0.25 * sin(uTime * 0.4 + seed)));
        vec3 rb = 0.55 + 0.45 * cos(6.2831 * (fract(seed * 0.16 + uTime * 0.15) + vec3(0.0, 0.33, 0.67)));   // rainbow mode
        vC = mix(vC, rb, uRainbow) * (1.0 + wave * 1.5 + att * 0.6) * uDim;
        vB = bright * (0.85 + 0.15 * sin(uTime * 1.5 + seed * 4.0)) * (0.6 + 0.4 * uIntro);
      }`,
    fragmentShader: `
      varying float vB; varying vec3 vC;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d); a = a * a;
        gl_FragColor = vec4(vC * vB * a * 1.15, a);
      }`
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  const group = new THREE.Group(); group.add(points); scene.add(group);

  // faint dust in the background for depth
  const sprite = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const dustG = new THREE.BufferGeometry(), dp = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) dp.set([(rnd() - .5) * 26, (rnd() - .5) * 16, -4 - rnd() * 10], i * 3);
  dustG.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dustG, new THREE.PointsMaterial({ size: .05, map: sprite, color: 0x8C8676, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(dpr); composer.setSize(innerWidth, innerHeight);
  composer.addPass(new RenderPass(scene, camera));
  if (!lite) composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .85, .55, .1));
  composer.addPass(new OutputPass());

  function layout() {
    const wide = innerWidth >= 900;
    group.position.set(wide ? 2.2 : 0, wide ? 0 : 1.55, 0);
    group.scale.setScalar(wide ? .86 : .62);
  }
  layout();
  let lastW = innerWidth;
  addEventListener('resize', () => {
    // Mobile browsers fire resize when the address bar hides; ignore height-only changes there to avoid jumps.
    if (mobile && innerWidth === lastW) return; lastW = innerWidth;
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false); composer.setSize(innerWidth, innerHeight);
    uniforms.uScale.value = innerHeight * dpr / 2; layout(); measure();
  });

  /* ------------ input: mouse only (touch no longer leaves particles stuck) ------------ */
  const mouse = new THREE.Vector2(0, 0), tilt = new THREE.Vector2(0, 0);
  let mouseActive = false, holding = false, holdTimer = 0, downAt = 0, rainbow = false;
  const toNdc = (x, y, v) => v.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1);
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    toNdc(e.clientX, e.clientY, mouse); mouseActive = true;
  }, { passive: true });
  // Click/tap empty space = shockwave. Hold the mouse = gravity well.
  const interactive = t => t.closest('a, button, input, textarea, select, label, dialog, .proj, .cert, .fan, .contact, #hud');
  addEventListener('pointerdown', e => {
    if (interactive(e.target)) return;
    downAt = performance.now();
    if (e.pointerType === 'mouse') holdTimer = setTimeout(() => { holding = true; }, 260);
  });
  addEventListener('pointerup', e => {
    clearTimeout(holdTimer);
    if (!holding && downAt && performance.now() - downAt < 260 && !interactive(e.target)) {
      toNdc(e.clientX, e.clientY, uniforms.uShockPos.value); uniforms.uShockT.value = 0;
      if (e.pointerType === 'touch') try { navigator.vibrate?.(10); } catch { /* unsupported */ }
    }
    holding = false; downAt = 0;
  });
  addEventListener('rainbow', () => { rainbow = !rainbow; });

  // Phones: tilting the device leans the shape (Android, and iOS once motion access was allowed).
  const gyro = new THREE.Vector2(0, 0); let gyroOn = false, base0 = null;
  addEventListener('deviceorientation', e => {
    if (e.gamma == null || e.beta == null) return;
    if (base0 == null) base0 = e.beta;                               // whatever angle they hold the phone at is "level"
    gyro.set(Math.max(-1, Math.min(1, e.gamma / 30)), Math.max(-1, Math.min(1, (e.beta - base0) / 30)));
    gyroOn = true;
  }, { passive: true });

  // Scrolling fast gives the shape a spin that slowly settles.
  let lastScroll = scrollY, spin = 0;
  document.documentElement.addEventListener('pointerleave', () => { mouseActive = false; });
  addEventListener('blur', () => { mouseActive = false; });
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3(), inv = new THREE.Matrix4();

  /* ------------ scroll → one continuous progress value ------------ */
  // P = section index + how far its shape has morphed toward the next one.
  // Smoothing P itself (instead of a per-section mix) means a shape can never "replay".
  const secs = [...document.querySelectorAll('.chapter')];
  let tops = [];
  function measure() { tops = secs.map(s => s.getBoundingClientRect().top + scrollY); tops.push(document.documentElement.scrollHeight); }
  measure(); addEventListener('load', measure); new ResizeObserver(measure).observe(document.body);
  const smoothstep = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  function targetP() {
    // Phones/tablets in portrait stack the shape above the text, so the shape should only change once
    // the previous section's text has nearly left the top of the screen (not at the middle, as on laptops).
    const stacked = innerWidth < 900;
    const mid = scrollY + innerHeight * (stacked ? .12 : .5), last = secs.length - 1;
    let i = 0; while (i < last && tops[i + 1] <= mid) i++;
    if (i === last) return last;
    const t = (mid - tops[i]) / (tops[i + 1] - tops[i]);
    return i + smoothstep(stacked ? .8 : .55, 1, t);
  }

  /* ------------ loop ------------ */
  const clock = new THREE.Clock(), tint = new THREE.Color();
  let P = targetP(), from = -1, to = -1, running = true;
  const isText = i => i >= 3;
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { clock.getDelta(); loop(); } });

  function setPair(a, b) {
    if (a === from && b === to) return;
    from = a; to = b;
    posA.set(SHAPES[a]); posB.set(SHAPES[b]);
    geo.attributes.position.needsUpdate = true; geo.attributes.posB.needsUpdate = true;
  }

  function loop() {
    if (!running) return;
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    uniforms.uTime.value = t;
    uniforms.uIntro.value = Math.min(1, uniforms.uIntro.value + dt * .55);

    // frame-rate independent smoothing of the scroll progress
    P += (targetP() - P) * (1 - Math.exp(-dt * 5));
    const max = SHAPES.length - 1, base = Math.min(Math.floor(P), max - 1), e = Math.min(1, Math.max(0, P - base));
    setPair(base, base + 1);
    uniforms.uMix.value = e;
    const es = e * e * (3 - 2 * e);
    uniforms.uTintA.value.copy(TINTS[base][0]).lerp(TINTS[base + 1][0], es);
    uniforms.uTintB.value.copy(TINTS[base][1]).lerp(TINTS[base + 1][1], es);

    // cursor: repel strength eases in/out; position in the group's local space
    uniforms.uMouseOn.value += ((mouseActive ? 1 : 0) - uniforms.uMouseOn.value) * .08;
    uniforms.uMouseNdc.value.lerp(mouse, .35);                      // screen-space: no drift while the shape rotates
    ray.setFromCamera(uniforms.uMouseNdc.value, camera);
    if (ray.ray.intersectPlane(plane, hit)) uniforms.uMouseW.value.copy(hit);
    uniforms.uHold.value += ((holding ? 1 : 0) - uniforms.uHold.value) * (1 - Math.exp(-dt * (holding ? 3 : 5)));
    uniforms.uShockT.value += dt;
    uniforms.uRainbow.value += ((rainbow ? 1 : 0) - uniforms.uRainbow.value) * .05;
    uniforms.uAspect.value = camera.aspect;
    // dim the particles behind the reading-heavy sections (projects, certificates)
    uniforms.uDim.value += ((P > 2.55 && P < 4.45 ? .22 : 1) - uniforms.uDim.value) * (1 - Math.exp(-dt * 4));
    tilt.lerp(mouseActive ? mouse : gyroOn ? gyro : new THREE.Vector2(0, 0), .06);
    const sv = scrollY - lastScroll; lastScroll = scrollY;
    spin += (Math.max(-1, Math.min(1, sv / 60)) - spin) * .08; spin *= .96;

    // 3D shapes spin; text shapes settle facing the viewer
    const facing = (isText(base) && es < .5) || (isText(base + 1) && es >= .5) || P >= max - .001;
    if (!facing) group.rotation.y += dt * (calm ? .06 : .35 + spin * 2.2);
    else group.rotation.y += (Math.round(group.rotation.y / (Math.PI * 2)) * Math.PI * 2 - group.rotation.y) * (1 - Math.exp(-dt * 5));
    group.rotation.x += (tilt.y * .25 - group.rotation.x) * .06;
    group.rotation.z = tilt.x * -.05;
    dust.rotation.y = t * .01;
    composer.render();
  }
  loop();
  canvas.classList.add('ready');
}
