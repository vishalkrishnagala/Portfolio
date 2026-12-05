import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CERTS, AREAS, certImg } from '../data/content.js';
import { Words, Ep, Icon, useDialog } from './ui.jsx';

const AREA_NAME = { ml: 'ML & AI', sec: 'Security', data: 'Data', core: 'Programming' };
export const certsIn = area => (area === 'all' ? CERTS : CERTS.filter(c => c.area === area));

function Thumb({ c, w = 640, ...rest }) {
  return <img src={certImg(c.id, w)} alt={`${c.title} certificate from ${c.issuer}`} loading="lazy" decoding="async" width="640" height="451" {...rest} />;
}

/* Three certificates fanned out like playing cards. Opens the viewer for that area. */
export function CertFan({ area, onView }) {
  const list = certsIn(area);
  return (
    <div className="fan-wrap">
      <button type="button" className="fan" onClick={() => onView(list, 0)} aria-label={`View ${list.length} ${AREA_NAME[area]} certificates`}>
        {list.slice(0, 3).map(c => <span className="fc" key={c.id}><Thumb c={c} alt="" /></span>)}
      </button>
      <div className="fan-label">
        <p className="big">{list.length} certificates</p>
        <button type="button" className="text-[14px] mt-2 lnk" onClick={() => onView(list, 0)}>View them →</button>
      </div>
    </div>
  );
}

/* The gallery section: holographic cards you can filter and open */
/* "21" → "Twenty-one", for the heading; the count and the month span follow the CERTS list */
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const words = n => n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
const countWords = n => { const w = n < 100 ? words(n) : String(n); return w[0].toUpperCase() + w.slice(1); };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthIndex = when => { const [m, y] = when.split('–').pop().trim().split(' '); return +y * 12 + MONTHS.indexOf(m.slice(0, 3)); };
const SPAN_MONTHS = monthIndex(CERTS[0].when) - monthIndex('Jan 2025') + 1;   // counting both the first and the latest month
const FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const LATEST = (() => { const [m, y] = CERTS[0].when.split('–').pop().trim().split(' '); return `${FULL[MONTHS.indexOf(m.slice(0, 3))]} ${y}`; })();

export function CertGallery({ onView }) {
  const [area, setArea] = useState('all');
  const list = certsIn(area);
  return (
    <section className="chapter" id="certificates" data-shape="4">
      <span className="ep-num" aria-hidden="true">04</span>
      <div className="max-w-[1400px] w-full mx-auto px-6 md:px-12 py-28">
        <div className="mtop">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <Ep>04 · Certificates</Ep>
              <h2 className="display text-[clamp(2.6rem,6vw,4.8rem)] mt-3"><Words text={`${countWords(CERTS.length)} certificates, ${words(SPAN_MONTHS)} months.`} /></h2>
              <p className="up muted mt-3">From my first Java course in January 2025 to {CERTS[0].title} in {LATEST}. Click any card to view it full size.</p>
            </div>
            <div className="up fchips flex flex-wrap gap-2" role="group" aria-label="Filter certificates">
              {AREAS.map(a => (
                <button key={a.id} type="button" className="fchip" aria-pressed={area === a.id} onClick={() => setArea(a.id)}>
                  {a.label} <span className="muted text-[12px]">{certsIn(a.id).length}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="mt-10 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5" id="cert-grid">
            {list.map((c, i) => (
              <button type="button" key={c.id} className={`cert area-${c.area}`} style={{ '--d': `${Math.min(i, 12) * 55}ms` }}
                onClick={() => onView(list, i)} aria-label={`View certificate: ${c.title}, ${c.issuer}, ${c.when}`}>
                <span className="face"><Thumb c={c} /><span className="foil" aria-hidden="true" /></span>
                <span className="block px-1 sm:px-1.5 pt-3 sm:pt-4">
                  <span className="area"><i />{AREA_NAME[c.area]}</span>
                  <span className="block mt-1.5 sm:mt-2 text-[13.5px] sm:text-[15.5px] font-medium leading-snug">{c.title}</span>
                  <span className="block mt-1 sm:mt-1.5 text-[11.5px] sm:text-[13px] muted">{c.issuer} · {c.when}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* Full-screen viewer: arrows / swipe / keyboard, click to zoom, thumbnail strip */
export function CertViewer({ state, onClose }) {
  const ref = useRef(null);
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [swap, setSwap] = useState(0);
  const imgRef = useRef(null), stripRef = useRef(null), touch = useRef(null);
  const list = state?.list ?? [];
  const c = list[i];
  useDialog(ref, !!state, onClose);

  useEffect(() => { if (state) { setI(state.index); setZoom(false); } }, [state]);
  useEffect(() => {
    if (!c) return;
    [list[i + 1], list[i - 1]].forEach(n => { if (n) { const im = new Image(); im.src = certImg(n.id, 1600); } }); // preload neighbours
    stripRef.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [c, i, list]);

  const go = useCallback(d => {
    if (list.length < 2) return;
    setZoom(false); setSwap(d);
    setTimeout(() => { setI(x => (x + d + list.length) % list.length); setSwap(0); }, 160);
  }, [list.length]);

  useEffect(() => {
    if (!state) return;
    const key = e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, [state, go]);

  const onImgClick = e => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
    setZoom(z => !z);
  };

  return (
    <dialog id="cviewer" ref={ref} aria-label="Certificate viewer" data-lenis-prevent>
      {c && <>
        <div className="cv-top">
          <p className="mono text-[13px] muted">{i + 1} / {list.length}</p>
          <div className="flex gap-2">
            <a className="btn btn-line !py-2 !px-4 text-[13px]" href={certImg(c.id, 1600)} target="_blank" rel="noopener">Open full size</a>
            <button type="button" className="cv-btn" onClick={() => ref.current.close()} aria-label="Close viewer"><Icon name="close" /></button>
          </div>
        </div>
        <div className="cv-stage"
          onTouchStart={e => { touch.current = e.touches[0].clientX; }}
          onTouchEnd={e => { const dx = e.changedTouches[0].clientX - (touch.current ?? 0); if (Math.abs(dx) > 50 && !zoom) go(dx < 0 ? 1 : -1); }}>
          <img ref={imgRef} key={c.id} src={certImg(c.id, 1600)} alt={`${c.title} certificate from ${c.issuer}`}
            className={'cv-img' + (zoom ? ' zoom' : '') + (swap ? ' swap' : '')} style={{ '--dir': `${swap * -30}px` }}
            onClick={onImgClick} draggable="false" />
        </div>
        {list.length > 1 && <>
          <button type="button" className="cv-btn cv-prev" onClick={() => go(-1)} aria-label="Previous certificate"><Icon name="left" /></button>
          <button type="button" className="cv-btn cv-next" onClick={() => go(1)} aria-label="Next certificate"><Icon name="right" /></button>
        </>}
        <div className="cv-bottom">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 className="display text-[clamp(1.3rem,2.4vw,1.9rem)] leading-tight">{c.title}</h2>
            <p className="text-[14px] muted">{c.issuer} · {c.when}{c.note ? ` · ${c.note}` : ''} · {AREA_NAME[c.area]}</p>
          </div>
          <div className="cv-strip" ref={stripRef}>
            {list.map((t, k) => (
              <button key={t.id} type="button" aria-current={k === i} aria-label={t.title} onClick={() => { setZoom(false); setI(k); }}>
                <Thumb c={t} alt="" />
              </button>
            ))}
          </div>
        </div>
      </>}
    </dialog>
  );
}

export function useCertViewer() {
  const [state, setState] = useState(null);
  const open = useCallback((list, index = 0) => setState({ list, index, t: Date.now() }), []);
  const close = useCallback(() => setState(null), []);
  return useMemo(() => ({ state, open, close }), [state, open, close]);
}
