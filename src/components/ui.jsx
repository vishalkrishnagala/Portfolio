import { useEffect } from 'react';

/* Headline that reveals word by word when its section gets the .in class */
export function Words({ text, start = 0 }) {
  let i = start;
  return text.split(/(\s+)/).map((part, k) =>
    /^\s+$/.test(part) || !part ? part : <span className="w" key={k}><span style={{ '--i': i++ }}>{part}</span></span>
  );
}

export function Ep({ children }) {
  return <p className="up ep">{children}</p>;
}

/* Native <dialog> driven by React state; pauses smooth scrolling while open */
export function useDialog(ref, open, onClose) {
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) { d.showModal(); window.__lenis?.stop(); }
    if (!open && d.open) d.close();
  }, [open, ref]);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    const close = () => { window.__lenis?.start(); onClose(); };
    const backdrop = e => { if (e.target === d) d.close(); };
    d.addEventListener('close', close); d.addEventListener('click', backdrop);
    return () => { d.removeEventListener('close', close); d.removeEventListener('click', backdrop); };
  }, [ref, onClose]);
}

export const ICON = {
  mail: <><path d="M4 6h16v12H4z" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.6" /></>,
  phone: <path d="M6.6 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.1 6.1l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />,
  in: <><rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M8 10v6M8 7.5v.01M11.5 16v-3.5a2 2 0 0 1 4 0V16M11.5 10v6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></>,
  gh: <path d="M12 3a9 9 0 0 0-2.8 17.5c.4.1.6-.2.6-.4v-1.6c-2.5.5-3-1.1-3-1.1-.4-1-1-1.3-1-1.3-.8-.6.1-.6.1-.6.9.1 1.4 1 1.4 1 .8 1.4 2.1 1 2.6.8.1-.6.3-1 .6-1.2-2-.2-4.1-1-4.1-4.5 0-1 .4-1.8 1-2.4-.1-.3-.4-1.2.1-2.4 0 0 .8-.3 2.5.9a8.5 8.5 0 0 1 4.6 0c1.7-1.2 2.5-.9 2.5-.9.5 1.2.2 2.1.1 2.4.6.6 1 1.5 1 2.4 0 3.5-2.1 4.3-4.1 4.5.3.3.6.8.6 1.6v2.4c0 .2.2.5.6.4A9 9 0 0 0 12 3z" fill="currentColor" />,
  code: <path d="m9 7-5 5 5 5M15 7l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />,
  pin: <><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="12" cy="10" r="2.3" fill="none" stroke="currentColor" strokeWidth="1.6" /></>,
  left: <path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  right: <path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  close: <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
};
export const Icon = ({ name, size = 20 }) => <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">{ICON[name]}</svg>;
