import { useCallback, useEffect, useRef, useState } from 'react';
import { Header, Rail, Hero, Marquee, AreaSection, Contact } from './components/Sections.jsx';
import { Projects, ProjectDialog } from './components/Projects.jsx';
import { CertGallery, CertViewer, useCertViewer } from './components/Certificates.jsx';
import { Hud, Terminal } from './components/Game.jsx';
import { startEffects } from './lib/effects.js';
import { startRipples } from './lib/ripple.js';
import { startFallback } from './lib/fallback2d.js';

/* Short intro: the name draws in and the curtain lifts. Once per visit; skipped for reduced motion. */
function Intro() {
  const [show] = useState(() => {
    try { if (sessionStorage.getItem('vkg-intro') || matchMedia('(prefers-reduced-motion: reduce)').matches) return false; sessionStorage.setItem('vkg-intro', '1'); } catch { return false; }
    return true;
  });
  const [gone, setGone] = useState(!show);
  useEffect(() => { if (show) { const t = setTimeout(() => setGone(true), 2300); return () => clearTimeout(t); } }, [show]);
  if (gone) return null;
  return (
    <div id="intro" aria-hidden="true">
      <div className="mark">{'vishal.'.split('').map((c, i) => <span key={i} style={{ '--i': i }}>{c}</span>)}</div>
      <div className="line" />
    </div>
  );
}

/* Back-to-top: shows after the first screen, its ring fills as you scroll */
function ToTop() {
  const ref = useRef(null);
  useEffect(() => {
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const el = ref.current; if (!el) return;
      const max = document.documentElement.scrollHeight - innerHeight;
      el.classList.toggle('show', scrollY > innerHeight * 1.2);
      el.style.setProperty('--sp', max > 0 ? (scrollY / max).toFixed(3) : 0);
    }); };
    on(); addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  const up = () => window.__lenis ? window.__lenis.scrollTo(0, { duration: 1.6 }) : scrollTo({ top: 0, behavior: 'smooth' });
  return <button id="totop" ref={ref} type="button" onClick={up} aria-label="Back to top">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
  </button>;
}

export default function App() {
  const canvas = useRef(null), canvas2d = useRef(null);
  const viewer = useCertViewer();
  const [project, setProject] = useState(null);
  const [term, setTerm] = useState(false);
  const closeProject = useCallback(() => setProject(null), []);
  const closeTerm = useCallback(() => setTerm(false), []);

  useEffect(() => {
    const stop = startEffects(), stopRipples = startRipples();

    // 3D particles load once the page has painted and the browser is idle.
    // Reduce-motion devices get a calm version, low-memory devices a lighter one. Where WebGL is
    // missing or blocked (privacy shields, ad blockers, hardware acceleration off) or the 3D fails
    // to load, a 2D dotted globe takes its place, so every visitor sees something.
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lite = (navigator.deviceMemory && navigator.deviceMemory < 4) || !!navigator.connection?.saveData;
    const gl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
    let idle, stopFallback;
    const fallback = () => {
      if (stopFallback || !canvas2d.current) return;
      canvas.current?.classList.remove('ready'); if (canvas.current) canvas.current.style.display = 'none';
      stopFallback = startFallback(canvas2d.current, { calm: reduce });
    };
    addEventListener('fx-failed', fallback);
    if (gl) {
      const go = () => import('./lib/particles.js')
        .then(m => m.startParticles(canvas.current, { lite, calm: reduce }))
        .catch(e => { console.warn('3D unavailable, using 2D fallback', e); fallback(); });
      idle = 'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 300);
    } else fallback();

    // keyboard: ` opens the terminal · ↑↑↓↓←→←→BA toggles rainbow mode
    const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a']; let k = 0;
    const onKey = e => {
      if (e.target.closest?.('input, textarea')) return;
      if (e.key === '`' || e.key === '~') { e.preventDefault(); setTerm(true); return; }
      const key = e.key.toLowerCase();
      k = key === KONAMI[k] ? k + 1 : (key === KONAMI[0] ? 1 : 0);
      if (k === KONAMI.length) { k = 0; dispatchEvent(new Event('rainbow')); }
    };
    addEventListener('keydown', onKey);
    return () => { stop(); stopRipples(); stopFallback?.(); removeEventListener('fx-failed', fallback); removeEventListener('keydown', onKey); if (idle && 'cancelIdleCallback' in window) cancelIdleCallback(idle); };
  }, []);

  return <>
    <Intro />
    <div id="sky" aria-hidden="true"><i /><b /></div>
    <div id="lines" aria-hidden="true" />
    <canvas id="fx" ref={canvas} aria-hidden="true" />
    <canvas id="fx2d" ref={canvas2d} aria-hidden="true" />
    <div id="progress" aria-hidden="true" />
    <div className="grain" aria-hidden="true" />
    <canvas id="petals" aria-hidden="true" />
    <div className="cursor" aria-hidden="true"><span>View</span></div><div className="cursor-dot" aria-hidden="true" />

    <Header />
    <Rail />
    <main>
      <Hero />
      <Marquee />
      <AreaSection id="ml" shape="1" num="01" ep="01 · Machine learning & AI" area="ml" onView={viewer.open}
        title="Teaching machines to see patterns."
        body="I've built a code analyser on Llama 3.3 70B, and two Flask dashboards that forecast sales and predict student marks with scikit-learn."
        pills={['Python', 'scikit-learn', 'pandas', 'Groq API', 'Power BI']} />
      <AreaSection id="security" shape="2" num="02" ep="02 · Security" area="sec" onView={viewer.open}
        title="Learning to break things, so I can protect them."
        body="A 12-week NPTEL course in ethical hacking, plus Cisco's courses on cybersecurity and networking. Outside class I practise with Burp Suite and Autopsy."
        pills={['Ethical hacking', 'Burp Suite', 'Autopsy', 'Cisco Packet Tracer', 'Networking']} />
      <Projects onOpen={setProject} />
      <CertGallery onView={viewer.open} />
      <Contact />
    </main>

    <Hud onTerminal={() => setTerm(true)} />
    <ToTop />
    <ProjectDialog index={project} onClose={closeProject} />
    <CertViewer state={viewer.state} onClose={viewer.close} />
    <Terminal open={term} onClose={closeTerm} openProject={setProject} openCert={viewer.open} />
  </>;
}
