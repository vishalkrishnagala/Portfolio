import { useEffect, useRef, useState } from 'react';
import { PROJECTS, CERTS, PROFILE } from '../data/content.js';
import { useDialog } from './ui.jsx';

export function Hud({ onTerminal }) {
  return (
    <div id="hud">
      <button type="button" onClick={onTerminal} title="Open terminal (press `)"><span className="mono" aria-hidden="true">&gt;_</span><span className="hidden sm:inline">Terminal</span></button>
    </div>
  );
}

const C = ({ c = 'c3', children }) => <span className={c}>{children}</span>;

export function Terminal({ open, onClose, openProject, openCert }) {
  const ref = useRef(null), outRef = useRef(null), inRef = useRef(null);
  const [lines, setLines] = useState([<span key="w"><C c="c1">Welcome to vishal@portfolio</C> <C c="dim">— type</C> <C>help</C> <C c="dim">to start</C></span>]);
  const hist = useRef([]), hi = useRef(0);
  useDialog(ref, open, onClose);
  // on phones, don't pop the keyboard open straight away: the command chips are easier to tap
  const fine = () => matchMedia('(pointer: fine)').matches;
  useEffect(() => { if (open && fine()) setTimeout(() => inRef.current?.focus(), 30); }, [open]);
  useEffect(() => { if (outRef.current) outRef.current.scrollTop = outRef.current.scrollHeight; }, [lines]);
  const print = (...nodes) => setLines(l => [...l, ...nodes.map((n, k) => <span key={l.length + k + Math.random()}>{n}</span>)]);
  const close = () => ref.current?.close();
  const goto = id => { close(); const el = document.getElementById(id); if (!el) return; window.__lenis ? window.__lenis.scrollTo(el, { duration: 1.6 }) : el.scrollIntoView({ behavior: 'smooth' }); };

  const CMDS = {
    help: () => print(<><C c="c1">Available commands</C>{'\n'}
      {[['whoami', 'who is Vishal'], ['skills', 'what I work with'], ['projects', 'list my projects'], ['open <n>', 'open project n'], ['certs', 'list my certificates'], ['cert <n>', 'view certificate n'], ['contact', 'how to reach me'], ['rainbow', 'toggle rainbow particles'], ['goto <section>', 'ml · security · projects · certificates · contact'], ['clear · exit', '']]
        .map(([a, b]) => <span key={a}>{'  '}<C>{a.padEnd(15)}</C>{b}{'\n'}</span>)}</>),
    whoami: () => print(<><C c="c2">{PROFILE.name}</C> · {PROFILE.study.replaceAll(' · ', ', ')}{'\n'}Building with machine learning, learning to break things so I can protect them.</>),
    skills: () => print(<><C c="c1">ML & AI </C>    Python · scikit-learn · pandas · Groq/Llama · Power BI{'\n'}<C c="c1">Security</C>    Ethical hacking · Burp Suite · Autopsy · Cisco networking{'\n'}<C c="c1">Build   </C>    Java · JavaScript · Flask · Supabase · Flutter · JavaFX · SQL</>),
    projects: () => print(<>{PROJECTS.map((p, i) => <span key={p.repo}>{'  '}<C>[{i + 1}]</C> {p.name} <C c="dim">— {p.tag}</C>{'\n'}</span>)}<C c="dim">type</C> open 1</>),
    open: a => { const i = parseInt(a[0], 10) - 1; if (!PROJECTS[i]) return print(<><C c="c2">no such project.</C> try <C>projects</C></>); close(); openProject(i); },
    certs: () => print(<>{CERTS.map((c, i) => <span key={c.id}>{'  '}<C>[{String(i + 1).padStart(2)}]</C> {c.title} <C c="dim">— {c.issuer}, {c.when}</C>{'\n'}</span>)}<C c="dim">type</C> cert 1</>),
    cert: a => { const i = parseInt(a[0], 10) - 1; if (!CERTS[i]) return print(<><C c="c2">no such certificate.</C> try <C>certs</C></>); close(); openCert(CERTS, i); },
    contact: () => print(<>email     <C c="c2">vishalkrishna.gala@gmail.com</C>{'\n'}phone     +91 90212 88696{'\n'}github    github.com/vishalkrishnagala{'\n'}linkedin  linkedin.com/in/vishal-krishna-gala-85152a340</>),
    rainbow: () => { dispatchEvent(new Event('rainbow')); print('rainbow mode toggled ✨'); },
    goto: a => goto(a[0]),
    sudo: a => {
      const hire = /hire/.test(a.join(' '));
      print(hire ? <><C>[sudo]</C> password for recruiter: ********{'\n'}<C c="c1">Access granted.</C> Great choice. Opening contact… 🎉</> : <><C>[sudo]</C> nice try. <C c="dim">(hint: sudo hire vishal)</C></>);
      if (hire) setTimeout(() => goto('contact'), 1200);
    },
    ls: () => print('about.txt  projects/  certificates/  secrets.txt'),
    cat: a => print(a[0] === 'secrets.txt' ? <C c="c2">↑ ↑ ↓ ↓ ← → ← → B A</C> : a[0] === 'about.txt' ? 'CS student. ML + security. Watches anime. Likes making things glow.' : `cat: ${a[0] || ''}: no such file`),
    clear: () => setLines([]),
    exit: close
  };

  const run = raw => {
    const line = raw.trim(); if (!line) return;
    hist.current.push(line); hi.current = hist.current.length;
    print(<><C c="c1">vishal@portfolio</C><C c="dim">:~$</C> {line}</>);
    const [cmd, ...args] = line.split(/\s+/); const fn = CMDS[cmd.toLowerCase()];
    fn ? fn(args) : print(<><C c="c2">command not found:</C> {cmd} <C c="dim">— try</C> <C>help</C></>);
  };
  const submit = e => { e.preventDefault(); const v = inRef.current.value; inRef.current.value = ''; run(v); };
  const QUICK = ['help', 'whoami', 'skills', 'projects', 'certs', 'contact', 'sudo hire vishal'];
  const onKey = e => {
    const h = hist.current; if (!h.length) return;
    if (e.key === 'ArrowUp') { hi.current = Math.max(0, hi.current - 1); e.target.value = h[hi.current]; e.preventDefault(); }
    if (e.key === 'ArrowDown') { hi.current = Math.min(h.length, hi.current + 1); e.target.value = h[hi.current] || ''; e.preventDefault(); }
  };

  return (
    <dialog id="term" ref={ref} aria-label="Terminal" data-lenis-prevent onClick={e => { if (e.target !== ref.current && fine() && !e.target.closest('button')) inRef.current?.focus(); }}>
      <div className="tbar"><i style={{ background: '#FF6B6B' }} /><i style={{ background: '#FFB020' }} /><i style={{ background: '#5EEAD4' }} /><span className="ml-2">vishal@portfolio: ~</span>
        <button type="button" className="tclose" onClick={close} aria-label="Close terminal">✕</button></div>
      <div id="term-out" ref={outRef}>{lines.map((l, k) => <div key={k}>{l}</div>)}</div>
      <div className="tchips" role="group" aria-label="Quick commands">
        {QUICK.map(q => <button key={q} type="button" onClick={() => run(q)}>{q}</button>)}
      </div>
      <form id="term-form" autoComplete="off" onSubmit={submit}>
        <span className="tuser" style={{ color: 'var(--mint)' }}>vishal@portfolio</span><span style={{ color: '#7C8798' }}>:~$</span>
        <input ref={inRef} aria-label="Terminal command" spellCheck="false" autoCapitalize="off" autoCorrect="off" enterKeyHint="go" placeholder="type a command…" onKeyDown={onKey} />
      </form>
    </dialog>
  );
}
