import { useEffect, useState } from 'react';
import { PROFILE, TECH, CONTACT } from '../data/content.js';
import { Words, Ep, Icon } from './ui.jsx';
import { CertFan } from './Certificates.jsx';
import { game } from '../lib/game.js';

const SECTIONS = ['hero', 'ml', 'security', 'projects', 'certificates', 'contact'];

export function Header() {
  return (
    <header className="fixed top-0 inset-x-0 z-30">
      <nav className="max-w-[1400px] mx-auto px-6 md:px-12 h-20 flex items-center justify-between" aria-label="Main">
        <a href="#hero" className="display text-[22px] tracking-tight">vishal<span className="accent-gold">.</span></a>
        <div className="flex items-center gap-6 text-[15px]">
          <a href="#ml" className="hidden lg:inline hover:text-[color:var(--sakura)]">ML &amp; AI</a>
          <a href="#security" className="hidden lg:inline hover:text-[color:var(--sakura)]">Security</a>
          <a href="#projects" className="hidden md:inline hover:text-[color:var(--sakura)]">Projects</a>
          <a href="#certificates" className="hidden md:inline hover:text-[color:var(--sakura)]">Certificates</a>
          <a href="#contact" className="btn btn-line !py-2 !px-4">Contact</a>
        </div>
      </nav>
    </header>
  );
}

export function Rail() {
  return <nav className="rail" id="rail" aria-label="Sections">{SECTIONS.map(s => <a key={s} href={`#${s}`} aria-label={s} />)}</nav>;
}

function Typewriter({ words }) {
  const [text, setText] = useState(words[0]);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let r = 0, i = 0, del = false, t;
    const step = () => {
      const w = words[r]; setText(w.slice(0, i));
      if (!del && i < w.length) { i++; t = setTimeout(step, 55 + Math.random() * 45); return; }
      if (!del) { del = true; t = setTimeout(step, 1600); return; }
      if (i > 0) { i--; t = setTimeout(step, 28); return; }
      del = false; r = (r + 1) % words.length; t = setTimeout(step, 350);
    };
    i = 0; step();
    return () => clearTimeout(t);
  }, [words]);
  return (
    <p className="up roles mt-5" aria-label={words.join(', ')}>
      <span aria-hidden="true">&gt; </span><span aria-hidden="true">{text}</span><span className="caret" aria-hidden="true" />
    </p>
  );
}

export function Hero() {
  return (
    <section className="chapter hero relative" id="hero" data-shape="0">
      <div className="max-w-[1400px] w-full mx-auto px-6 md:px-12">
        <div className="copy">
          <Ep>{PROFILE.study}</Ep>
          <h1 className="display text-[clamp(3.6rem,9vw,8rem)] mt-4"><Words text={PROFILE.first} /><br /><Words text={PROFILE.rest} start={1} /></h1>
          <Typewriter words={PROFILE.roles} />
          <p className="up mt-6 text-[clamp(1.05rem,1.5vw,1.25rem)] leading-[1.55] max-w-[34ch]">{PROFILE.line}</p>
          <div className="up mt-8 flex flex-wrap gap-3">
            <a href="#projects" className="btn btn-gold">See my projects</a>
            <a href="#certificates" className="btn btn-line">View certificates</a>
          </div>
        </div>
      </div>
      <div className="hint" aria-hidden="true"><span>Scroll</span><i /></div>
    </section>
  );
}

export function Marquee() {
  const row = (items, rev) => (
    <div className={'track' + (rev ? ' rev' : '')}>
      {[0, 1].map(copy => items.map((t, i) => <span key={copy + t} className={'item' + (i % 2 ? ' ghost' : '')} aria-hidden={copy ? 'true' : undefined}>{t}</span>))}
    </div>
  );
  return <div className="marquee" aria-label="Tools I work with">{row(TECH[0])}{row(TECH[1], true)}</div>;
}

export function AreaSection({ id, shape, num, ep, title, area, body, pills, onView }) {
  return (
    <section className="chapter" id={id} data-shape={shape}>
      <span className="ep-num" aria-hidden="true">{num}</span>
      <div className="max-w-[1400px] w-full mx-auto px-6 md:px-12">
        <div className="copy">
          <Ep>{ep}</Ep>
          <h2 className="display text-[clamp(2.6rem,6vw,4.8rem)] mt-3"><Words text={title} /></h2>
          <div className="up mt-9"><CertFan area={area} onView={onView} /></div>
          <p className="up mt-8 leading-relaxed max-w-[46ch] text-[color:var(--text)]/90">{body}</p>
          <div className="up mt-6 flex flex-wrap gap-2">{pills.map(p => <span key={p} className="pill">{p}</span>)}</div>
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  const [copied, setCopied] = useState('');
  const copy = v => { navigator.clipboard?.writeText(v); setCopied(v); game.unlock('hello'); setTimeout(() => setCopied(''), 1200); };
  return (
    <section className="chapter" id="contact" data-shape="5">
      <span className="ep-num" aria-hidden="true">05</span>
      <div className="max-w-[1400px] w-full mx-auto px-6 md:px-12 py-24">
        <div className="lg:max-w-[46rem] mtop">
          <Ep>05 · Contact</Ep>
          <h2 className="display text-[clamp(2.6rem,6vw,4.8rem)] mt-3"><Words text="Let's build something together." /></h2>
          <p className="up mt-4 muted">Based in Hyderabad, India. I usually reply within a day.</p>
          <div className="up mt-10 grid lg:grid-cols-2 gap-3" id="contact-grid">
            {CONTACT.map((c, i) => (
              <div className="contact" key={c.label} style={{ '--d': `${i * 70}ms` }}>
                <span className="ico"><Icon name={c.icon} /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] muted">{c.label}</p>
                  {c.href
                    ? <a className="block [overflow-wrap:anywhere] text-[14.5px] sm:text-[15.5px] hover:text-[color:var(--sakura)]" href={c.href} {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}>{c.value}</a>
                    : <p className="[overflow-wrap:anywhere] text-[14.5px] sm:text-[15.5px]">{c.value}</p>}
                </div>
                {c.copy && <button type="button" className="copybtn" onClick={() => copy(c.value)} aria-label={`Copy ${c.label.toLowerCase()}`}>{copied === c.value ? 'Copied' : 'Copy'}</button>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
