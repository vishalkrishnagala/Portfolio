import { useEffect, useRef, useState } from 'react';
import { PROJECTS, GH, shotImg } from '../data/content.js';
import { Words, Ep, Icon, useDialog } from './ui.jsx';
import { game } from '../lib/game.js';

const TAGC = { AI: 'accent-mint', ML: 'accent-mint', Security: 'accent-coral' };

/* Every project's visuals as one list: real screenshots first, then real code excerpts */
const slidesOf = (p, withCode) => [
  ...p.shots.map((s, k) => ({ type: 'img', n: s.n ?? k + 1, caption: s.caption, square: s.square, portrait: s.portrait })),
  ...(withCode ? (p.code || []) : []).map(c => ({ type: 'code', caption: c.caption, text: c.text }))
];

/* Screenshot with a loading shimmer; falls back to the smaller file if the large one fails */
function Shot({ p, s, big }) {
  const [state, setState] = useState('loading');
  const [src, setSrc] = useState(shotImg(p.slug, s.n, big ? 1440 : 800));
  useEffect(() => { setState('loading'); setSrc(shotImg(p.slug, s.n, big ? 1440 : 800)); }, [p.slug, s.n, big]);
  const fail = () => {
    const small = shotImg(p.slug, s.n, 800);
    if (src !== small) setSrc(small); else setState('error');
  };
  return (
    <div className={'shotbox' + (state === 'loading' ? ' loading' : '')}>
      {state === 'error'
        ? <div className="shot-missing">Couldn’t load this screenshot. <a className="lnk" href={GH + p.repo} target="_blank" rel="noopener">See it on GitHub</a></div>
        : <img key={src} className={'shot swap-in' + (s.square ? ' square' : '') + (s.portrait ? ' portrait' : '')} src={src}
            srcSet={big ? undefined : `${shotImg(p.slug, s.n, 800)} 800w, ${shotImg(p.slug, s.n, 1440)} 1440w`}
            sizes={big ? undefined : '(min-width:1024px) 55vw, 100vw'} width="1440" height="900"
            loading={big ? 'eager' : 'lazy'} decoding="async" alt={`${p.name}: ${s.caption}`}
            onLoad={() => setState('ok')} onError={fail} />}
    </div>
  );
}

/* Swipe left/right on touch screens to change screenshots; a swipe doesn't count as a tap */
function useSwipe(count, set) {
  const start = useRef(null), swiped = useRef(false);
  return {
    swiped,
    handlers: {
      onTouchStart: e => { const t = e.touches[0]; start.current = [t.clientX, t.clientY]; swiped.current = false; },
      onTouchEnd: e => {
        if (!start.current || count < 2) return;
        const t = e.changedTouches[0], dx = t.clientX - start.current[0], dy = t.clientY - start.current[1]; start.current = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          swiped.current = true; set(c => (c + (dx < 0 ? 1 : -1) + count) % count);
          try { navigator.vibrate?.(8); } catch { /* unsupported */ }
        }
      }
    }
  };
}

function Dots({ n, cur }) {
  if (n < 2) return null;
  return <div className="sdots" aria-hidden="true">{Array.from({ length: n }, (_, k) => <i key={k} className={k === cur ? 'on' : ''} />)}</div>;
}

function Code({ s }) {
  return <pre className="codeview swap-in" aria-label={s.caption}><code>{s.text}</code></pre>;
}

function Visual({ p, s, big }) {
  return s.type === 'code' ? <Code s={s} /> : <Shot p={p} s={s} big={big} />;
}

function Thumbs({ p, slides, cur, set, label }) {
  if (slides.length < 2) return null;
  return (
    <div className="pthumbs" role="group" aria-label={label}>
      {slides.map((s, k) => (
        <button key={k} type="button" aria-pressed={cur === k} aria-label={s.caption} onClick={() => set(k)}>
          {s.type === 'code' ? <span className="codethumb" aria-hidden="true">{'</>'}</span> : <img src={shotImg(p.slug, s.n, 800)} alt="" loading="lazy" decoding="async" />}
        </button>
      ))}
    </div>
  );
}

/* One project as a large row: visual on one side, the short story on the other */
function ProjectRow({ p, i, onOpen }) {
  const slides = slidesOf(p);
  const [cur, setCur] = useState(0);
  const s = slides[cur];
  const { swiped, handlers } = useSwipe(slides.length, setCur);
  const open = () => { if (swiped.current) { swiped.current = false; return; } onOpen(i); game.unlock('curious'); };
  return (
    <article className={'prow' + (i % 2 ? ' flip' : '')} style={{ '--d': `${(i % 2) * 60}ms` }}>
      <div className="proj" onClick={open} role="button" tabIndex={0} aria-label={`${p.name}: open case study`} onKeyDown={e => e.key === 'Enter' && open()}>
        <span className="glare" aria-hidden="true" />
        <div className="frame" {...handlers}><div className="bar"><i /><i /><i /><span>{s.caption}</span></div><Visual p={p} s={s} /><Dots n={slides.length} cur={cur} /></div>
      </div>
      <Thumbs p={p} slides={slides} cur={cur} set={setCur} label={`${p.name} screenshots`} />
      <div className="ptext">
        <p className="mono text-[12px]"><span className={TAGC[p.tag] || 'accent-gold'}>{p.tag}</span><span className="muted"> · {p.year}{p.team ? ` · ${p.team}` : ''}</span></p>
        <h3 className="display text-[clamp(2rem,3.4vw,2.8rem)] mt-2 tracking-tight leading-[1]">{p.name}</h3>
        <p className="mt-4 text-[16px] leading-[1.6] text-[color:var(--text)]/90">{p.oneLiner}</p>
        <p className="mt-4 text-[14.5px] leading-[1.6] muted"><span className="text-[color:var(--text)] font-medium">Problem: </span>{p.problem}</p>
        <ul className="mt-4 space-y-1.5 text-[14.5px]">
          {p.features.slice(0, 3).map(f => <li key={f} className="flex gap-2"><span className="accent-mint">✓</span><span>{f}</span></li>)}
        </ul>
        <p className="mt-5 flex flex-wrap gap-1.5">{p.stack.map(([n]) => <span key={n} className="chip">{n}</span>)}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn btn-gold" onClick={open}>Read case study</button>
          <a className="btn btn-line" href={GH + p.repo} target="_blank" rel="noopener"><Icon name="gh" size={18} /> Code</a>
        </div>
      </div>
    </article>
  );
}

export function Projects({ onOpen }) {
  return (
    <section className="chapter" id="projects" data-shape="3">
      <span className="ep-num" aria-hidden="true">03</span>
      <div className="max-w-[1400px] w-full mx-auto px-6 md:px-12 py-28">
        <div className="mtop">
          <Ep>03 · Projects</Ep>
          <h2 className="display text-[clamp(2.6rem,6vw,4.8rem)] mt-3"><Words text="Things I've built." /></h2>
          <p className="up muted mt-3 max-w-[60ch]">Six projects, each with a short case study: the problem, what I built, how it works, the decisions I made and what I'd improve.</p>
          <nav className="up mt-8 flex flex-wrap gap-2" aria-label="Jump to a project">
            {PROJECTS.map((p, i) => <a key={p.slug} href={`#p-${p.slug}`} className="fchip">{String(i + 1).padStart(2, '0')} · {p.name}</a>)}
          </nav>
          <div className="mt-16 space-y-28" id="project-grid">
            {PROJECTS.map((p, i) => <div id={`p-${p.slug}`} key={p.slug} className="scroll-mt-28"><ProjectRow p={p} i={i} onOpen={onOpen} /></div>)}
          </div>
          <a className="up btn btn-line mt-20" href="https://github.com/vishalkrishnagala?tab=repositories" target="_blank" rel="noopener"><Icon name="gh" size={18} /> All repositories on GitHub</a>
        </div>
      </div>
    </section>
  );
}

function Block({ title, k, children }) {
  return <section className="cs-block" style={{ '--k': k }}><h4 className="cs-h">{title}</h4>{children}</section>;
}

/* The case study, in the order an interviewer reads it */
export function ProjectDialog({ index, onClose }) {
  const ref = useRef(null);
  const [cur, setCur] = useState(0);
  useDialog(ref, index != null, onClose);
  useEffect(() => { setCur(0); if (ref.current) ref.current.scrollTop = 0; }, [index]);
  const p = index != null ? PROJECTS[index] : null;
  const slides = p ? slidesOf(p, true) : [];
  const s = slides[cur];
  const { handlers } = useSwipe(slides.length, setCur);
  return (
    <dialog id="pmodal" ref={ref} aria-labelledby="pm-title" data-lenis-prevent>
      {p && <div className="cs" key={p.slug}>
        <button type="button" className="cv-btn cs-close" onClick={() => ref.current.close()} aria-label="Close case study"><Icon name="close" /></button>

        <header className="px-6 sm:px-10 pt-8 cs-block" style={{ '--k': 0 }}>
          <p className="mono text-[12px]"><span className={TAGC[p.tag] || 'accent-gold'}>{p.tag}</span><span className="muted"> · {p.year}{p.team ? ` · ${p.team}` : ''}</span></p>
          <h3 id="pm-title" className="display text-[clamp(2.2rem,5vw,3.6rem)] mt-2 leading-[1]">{p.name}</h3>
          <p className="mt-4 text-[17px] leading-[1.6] max-w-[70ch] text-[color:var(--text)]/90">{p.oneLiner}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a className="btn btn-gold" href={GH + p.repo} target="_blank" rel="noopener"><Icon name="gh" size={18} /> View code on GitHub</a>
          </div>
        </header>

        {s && <div className="px-4 sm:px-8 mt-8 cs-block" style={{ '--k': 1 }}>
          <figure>
            <div className="frame cs-frame" {...handlers}><div className="bar"><i /><i /><i /><span>{p.name}</span></div><Visual p={p} s={s} big /><Dots n={slides.length} cur={cur} /></div>
            <figcaption className="text-[13px] muted mt-3 px-2">{cur + 1} / {slides.length} · {s.caption}</figcaption>
          </figure>
          <div className="mt-3 px-2"><Thumbs p={p} slides={slides} cur={cur} set={setCur} label={`${p.name} screenshots`} /></div>
          {p.noScreens && <p className="text-[13px] muted mt-3 px-2">{p.noScreens}</p>}
        </div>}

        <div className="px-6 sm:px-10 pb-12 mt-10 grid gap-10">
          <Block title="The problem" k={2}><p>{p.problem}</p></Block>
          <Block title="What I built" k={3}><p>{p.built}</p></Block>
          <div className="grid md:grid-cols-2 gap-10">
            <Block title="Key features" k={4}>
              <ul className="space-y-2">{p.features.map(f => <li key={f} className="flex gap-2.5"><span className="accent-mint">✓</span><span>{f}</span></li>)}</ul>
            </Block>
            <Block title="Tech stack and why" k={5}>
              <ul className="space-y-2.5">{p.stack.map(([n, why]) => <li key={n}><span className="chip !text-[12.5px] !text-[color:var(--text)]">{n}</span> <span className="muted text-[14.5px]">{why}</span></li>)}</ul>
            </Block>
          </div>
          <Block title="How it works" k={6}>
            <ol className="cs-steps">{p.how.map((h, k) => <li key={k}><span className="num">{k + 1}</span><span>{h}</span></li>)}</ol>
          </Block>
          <div className="grid md:grid-cols-2 gap-10">
            <Block title="Technical decisions" k={7}>
              <ul className="space-y-2.5">{p.decisions.map(d => <li key={d} className="flex gap-2.5"><span className="accent-gold">◆</span><span>{d}</span></li>)}</ul>
            </Block>
            <Block title="What I'd improve next" k={8}>
              <ul className="space-y-2.5">{p.next.map(d => <li key={d} className="flex gap-2.5"><span className="accent-coral">→</span><span>{d}</span></li>)}</ul>
            </Block>
          </div>
        </div>
      </div>}
    </dialog>
  );
}
