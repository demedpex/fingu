// 핀구 core — 유틸 · API · 전역 상태(ME) · 데이터 훅
import { useEffect, useState, useSyncExternalStore } from 'react';

export const A = (n) => (n?.startsWith('up_') ? '/api/media/' + n.slice(3) : '/assets/' + n + (n.startsWith('bg_') ? '.jpg' : '.webp'));
export const V = (n) => '/assets/' + n + '.mp4';
// 받침에 맞는 조사: pp('Lv.5', '이', '가') → '가'
export const pp = (w, a, b) => { const ch = String(w ?? '').trim().slice(-1), c = ch.charCodeAt(0); const has = c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 !== 0 : /[0-9]/.test(ch) ? '013678'.includes(ch) : /[lmnr]/i.test(ch); return has ? a : b; };
export const won = (n) => (n < 0 ? '-' : '') + Math.abs(Math.round(n || 0)).toLocaleString('ko-KR');
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const md = (d) => { const [, m, dd] = String(d).split('-'); return `${+m}월 ${+dd}일`; };
export const DOW = ['일', '월', '화', '수', '목', '금', '토'];
export const dw = (d) => DOW[new Date(d + 'T00:00:00Z').getUTCDay()];
export const dday = (end, gd) => Math.round((new Date(end) - new Date(gd)) / 864e5);
export const haptic = (p = 8) => { try { navigator.vibrate?.(p); } catch { /* noop */ } };
export const cx = (...a) => a.filter(Boolean).join(' ');
export const statusLabel = { requested: '승인 대기', rejected: '거절됨', ready: '시작 전', active: '진행중', success: '성공!', fail: '기간 종료', abandoned: '그만둠', purchased: '구매 완료' };

/* ── 작은 외부 스토어 ── */
export function createStore(init) {
  let s = init; const subs = new Set();
  return {
    get: () => s,
    set: (v) => { s = typeof v === 'function' ? v(s) : v; subs.forEach((f) => f()); },
    sub: (f) => (subs.add(f), () => subs.delete(f)),
    use() { return useSyncExternalStore(this.sub, this.get); },
  };
}

/* ── API ── */
const UID_KEY = 'fingoo_uid';
let UID = localStorage.getItem(UID_KEY);
export const getUid = () => UID;
export function setUid(id) { UID = id; id ? localStorage.setItem(UID_KEY, id) : localStorage.removeItem(UID_KEY); }
let onAuthLost = () => {};
export const setAuthLost = (f) => (onAuthLost = f);

export async function api(path, body, method) {
  const r = await fetch('/api' + path, {
    method: method || (body ? 'POST' : 'GET'),
    headers: { 'content-type': 'application/json', ...(UID ? { 'x-user': UID } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status === 401 && path !== '/demo/start') { setUid(null); onAuthLost(); }
    throw new Error(j.error || '잠시 후 다시 시도해 주세요');
  }
  return j;
}

/* ── ME ── */
export const meStore = createStore(null);
export const ME = () => meStore.get();
export const useMe = () => meStore.use();
export async function loadMe() { const m = await api('/me'); meStore.set(m); return m; }
export const isKid = (m = ME()) => m?.user.role === 'kid';
export const kidsOf = (m = ME()) => (m?.members || []).filter((x) => x.role === 'kid');
export const curKidStore = createStore(null);
export const curKid = (m = ME()) => { const id = curKidStore.get(); const ks = kidsOf(m); return ks.find((k) => k.id === id) || ks.find((k) => !k.is_bot) || ks[0]; };
export const useCurKid = () => { const m = useMe(); curKidStore.use(); return curKid(m); };

/* ── 새로고침 버전: refresh() 하면 마운트된 화면이 조용히 다시 불러옴 ── */
export const verStore = createStore(0);
export async function refresh() { try { await loadMe(); } catch { /* 401 등 */ } verStore.set((v) => v + 1); }

let toastFn = () => {};
export const setToastFn = (f) => (toastFn = f);

export function useData(fn, deps = []) {
  const ver = verStore.use();
  const [st, set] = useState({ data: undefined, err: null });
  useEffect(() => {
    let live = true;
    Promise.resolve().then(fn).then((d) => live && set({ data: d, err: null }), (e) => { if (live) { set((s) => ({ ...s, err: e })); toastFn(e.message, 'e_sweat'); } });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ver, ...deps]);
  return [st.data, st.err];
}

/* 액션 실행: 에러는 토스트로 */
export const run = (f) => (...a) => Promise.resolve().then(() => f(...a)).catch((e) => toastFn(e.message, 'e_sweat'));
