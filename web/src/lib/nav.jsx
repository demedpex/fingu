// 스택 네비게이터 — 네이티브 앱식 전환 + 브라우저/하드웨어 뒤로가기 연동
import { memo } from 'react';
import { createStore, refresh, cx } from './core';

export const navStore = createStore({ stack: [] });
const PAGES = {};
export const register = (defs) => Object.assign(PAGES, defs);
let busy = false, seq = 0, depth = 0;
let closeOverlays = () => false;
export const setCloseOverlays = (f) => (closeOverlays = f);
const lock = (ms = 380) => { busy = true; setTimeout(() => (busy = false), ms); };

export function go(name, p = {}, mode = 'push') {
  if (busy || !PAGES[name]) return;
  lock(); closeOverlays();
  const e = { k: ++seq, name, p, cls: '', modal: mode === 'modal' };
  if (mode === 'tab' || mode === 'root') {
    navStore.set({ stack: [{ ...e, cls: 'in-f' }] });
    history.replaceState({ fg: 0 }, '');
    return;
  }
  navStore.set((s) => ({ stack: [...s.stack.map((x, i) => (i === s.stack.length - 1 && !e.modal ? { ...x, cls: 'out-l' } : x)), { ...e, cls: e.modal ? 'in-u' : 'in-r' }] }));
  history.pushState({ fg: ++depth }, '');
  if (!e.modal) setTimeout(() => navStore.set((s) => ({ stack: s.stack.map((x, i) => (i === s.stack.length - 2 && s.stack[s.stack.length - 1].k === e.k ? { ...x, hid: true } : x)) })), 430);
}

export function back() {
  if (navStore.get().stack.length < 2) return;
  if (depth > 0) history.back(); else doBack();
}
let silent = false; // 스와이프로 이미 화면이 넘어간 경우: 애니메이션 없이 제거
function doBack() {
  const s = navStore.get().stack;
  if (s.length < 2) return;
  depth = Math.max(0, depth - 1);
  if (silent) {
    silent = false;
    const top = s[s.length - 1];
    navStore.set({ stack: s.filter((x) => x.k !== top.k).map((x, i, a) => (i === a.length - 1 ? { ...x, cls: '', hid: false } : x)) });
    requestAnimationFrame(() => document.querySelectorAll('.pg').forEach((el) => { el.style.cssText = ''; }));
    refresh();
    return;
  }
  lock(300);
  const top = s[s.length - 1];
  navStore.set({ stack: s.map((x, i) => (i === s.length - 1 ? { ...x, cls: x.modal ? 'out-d' : 'out-r', leaving: true } : i === s.length - 2 ? { ...x, cls: top.modal ? x.cls : 'in-l', hid: false } : x)) });
  setTimeout(() => navStore.set((st) => ({ stack: st.stack.filter((x) => x.k !== top.k) })), 420);
  refresh();
}
window.addEventListener('popstate', () => {
  if (closeOverlays()) { history.pushState({ fg: depth }, ''); return; }
  doBack();
});

const PageHost = memo(function PageHost({ e, TabBar, Fab, root }) {
  const def = PAGES[e.name];
  const C = def.C;
  return (
    <div className={cx('pg', def.dark && 'dark', def.full && 'full', e.cls, e.hid && 'hid')} data-page={e.name} aria-hidden={e.hid || e.leaving || undefined}>
      <C p={e.p} />
      {def.tab ? <TabBar on={def.tab} /> : def.sub && root && !e.modal ? <TabBar on={root} sub /> : null}
      {def.tab && def.fab !== false && <Fab />}
    </div>
  );
});
const meta = () => document.querySelector('meta[name=theme-color]');
export function Navigator({ TabBar, Fab }) {
  const { stack } = navStore.use();
  const top = stack[stack.length - 1];
  const d = top && PAGES[top.name];
  if (meta()) meta().content = d?.dark ? '#0E1230' : d?.full ? '#348BFF' : '#F7F9FB';
  const root = stack[0] && PAGES[stack[0].name]?.tab; // 하위 화면에서도 하단 탭을 그대로 보여줘요
  return stack.map((e) => <PageHost key={e.k} e={e} TabBar={TabBar} Fab={Fab} root={root} />);
}

/* ── iOS식 엣지 스와이프 뒤로가기 ── */
export function enableSwipeBack(app) {
  let st = null;
  const pages = () => [...app.querySelectorAll(':scope > .pg')];
  app.addEventListener('touchstart', (e) => {
    const t = e.touches[0], x = t.clientX - app.getBoundingClientRect().left;
    const s = navStore.get().stack;
    if (x > 26 || s.length < 2 || busy || s[s.length - 1].modal || app.querySelector('.ov,.cele,.warp')) return;
    st = { x0: t.clientX, y0: t.clientY, on: false, w: app.clientWidth, t0: performance.now() };
  }, { passive: true });
  app.addEventListener('touchmove', (e) => {
    if (!st) return;
    const t = e.touches[0], dx = t.clientX - st.x0, dy = t.clientY - st.y0;
    if (!st.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > dx) { st = null; return; }
      if (dx < 8) return;
      const ps = pages(); st.top = ps[ps.length - 1]; st.prev = ps[ps.length - 2]; st.on = true;
      if (!st.top || !st.prev) { st = null; return; }
      st.prev.style.visibility = 'visible';
      [st.top, st.prev].forEach((el) => { el.style.animation = 'none'; el.style.transition = 'none'; });
      st.top.style.boxShadow = '-12px 0 30px rgba(6,25,77,.15)'; st.top.style.zIndex = 5;
    }
    const p = Math.max(0, Math.min(1, dx / st.w)); st.p = p; st.last = { dx, t: performance.now() };
    st.top.style.transform = `translateX(${p * 100}%)`;
    st.prev.style.transform = `translateX(${-28 + 28 * p}%)`;
    st.prev.style.filter = `brightness(${0.92 + 0.08 * p})`;
  }, { passive: true });
  const end = () => {
    if (!st?.on) { st = null; return; }
    const { top, prev, p } = st, v = st.last ? st.last.dx / Math.max(1, st.last.t - st.t0) : 0;
    const ok = p > 0.35 || (v > 0.5 && p > 0.1);
    const tr = 'transform .28s cubic-bezier(.2,.8,.2,1), filter .28s';
    top.style.transition = tr; prev.style.transition = tr;
    top.style.transform = ok ? 'translateX(100%)' : 'translateX(0)';
    prev.style.transform = ok ? 'translateX(0)' : 'translateX(-28%)';
    prev.style.filter = ok ? 'none' : 'brightness(.92)';
    st = null;
    lock(320);
    setTimeout(() => {
      if (ok) { silent = true; if (depth > 0) history.back(); else doBack(); }
      else { top.style.cssText = ''; prev.style.cssText = ''; }
    }, 290);
    if (ok) try { navigator.vibrate?.(6); } catch { /* noop */ }
  };
  app.addEventListener('touchend', end); app.addEventListener('touchcancel', end);
}
