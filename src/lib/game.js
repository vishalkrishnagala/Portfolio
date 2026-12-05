/* Tiny game state: achievements, petals, certificates viewed, toasts.
   Saved in localStorage; React reads it through useGame(). */
import { useSyncExternalStore } from 'react';
import { ACHIEVEMENTS } from '../data/content.js';

const load = (k, d) => { try { return JSON.parse(localStorage.getItem('vkg-' + k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem('vkg-' + k, JSON.stringify(v)); } catch { /* private mode */ } };

let state = { got: load('ach', []), petals: load('petals', 0), viewed: load('viewed', []), toasts: [] };
const subs = new Set();
const set = patch => { state = { ...state, ...patch }; subs.forEach(f => f()); };

/* A short buzz on Android phones (ignored elsewhere, and only after the visitor has tapped the page) */
export const buzz = pattern => { try { if (matchMedia('(pointer: coarse)').matches) navigator.vibrate?.(pattern); } catch { /* unsupported */ } };

export function toast(t) {
  const id = Math.random().toString(36).slice(2);
  set({ toasts: [...state.toasts, { ...t, id }] });
  setTimeout(() => set({ toasts: state.toasts.filter(x => x.id !== id) }), 3900);
}

export const game = {
  subscribe(f) { subs.add(f); return () => subs.delete(f); },
  get: () => state,
  unlock(id) {
    if (state.got.includes(id)) return;
    const a = ACHIEVEMENTS.find(x => x[0] === id); if (!a) return;
    set({ got: [...state.got, id] }); save('ach', state.got);
    toast({ icon: a[1], title: a[2], sub: a[3] }); buzz([18, 40, 28]);
  },
  petal() {
    set({ petals: state.petals + 1 }); save('petals', state.petals); buzz(12);
    if (state.petals >= 5) game.unlock('petal5');
    if (state.petals >= 20) game.unlock('petal20');
  },
  viewCert(id) {
    if (state.viewed.includes(id)) return;
    set({ viewed: [...state.viewed, id] }); save('viewed', state.viewed);
    if (state.viewed.length >= 5) game.unlock('collector');
  },
  tipOnce() {
    if (load('tipped', false)) return; save('tipped', true);
    setTimeout(() => toast({ icon: '✨', title: 'This page is playable', sub: matchMedia('(pointer: coarse)').matches ? 'Tap the particles, catch the falling petals, or open the >_ terminal.' : 'Click the particles, catch the petals, or press ` for a terminal.', tip: true }), 4500);
  }
};

// Other modules (particles, petals) talk to the game through window events.
if (typeof window !== 'undefined') addEventListener('ach', e => game.unlock(e.detail));

export const useGame = () => useSyncExternalStore(game.subscribe, game.get);
