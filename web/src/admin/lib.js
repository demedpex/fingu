// 관리자 웹 공통: API 호출, 라우팅, 데이터 훅, 표시 형식
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

export class ApiError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
let onAuthLost = () => {};
export const setAuthLost = (f) => { onAuthLost = f; };
export async function api(path, body) {
  const r = await fetch('/api/admin' + path, body === undefined ? { credentials: 'same-origin' }
    : { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json', 'x-admin': '1' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status === 401 || r.status === 428) onAuthLost(r.status);
    throw new ApiError(r.status, j.error || '서버 오류가 났어요');
  }
  return j;
}

/* 라우팅: /admin/<page>/<id>?query */
const subs = new Set();
const emit = () => subs.forEach((f) => f());
window.addEventListener('popstate', emit);
// 저장 안 한 내용이 있을 때 다른 화면으로 가기 전에 물어보기 (편집 화면이 등록)
let leaveGuard = null;
export const setLeaveGuard = (f) => { leaveGuard = f; };
export async function nav(to, replace, force) {
  if (location.pathname + location.search === to) return;
  if (!force && leaveGuard && !(await leaveGuard())) return;
  leaveGuard = null;
  history[replace ? 'replaceState' : 'pushState'](null, '', to);
  emit(); window.scrollTo(0, 0);
}
export function useRoute() {
  const href = useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => location.pathname + location.search);
  const u = new URL(href, location.origin);
  const [, , page = 'dashboard', id] = u.pathname.split('/');
  return { page, id, qs: u.searchParams };
}

/* 데이터 훅 */
export function useData(fn, deps) {
  const [st, set] = useState({ data: null, err: null, loading: true });
  const load = useCallback(() => {
    let live = true;
    set((s) => ({ ...s, loading: true }));
    fn().then((data) => live && set({ data, err: null, loading: false }), (err) => live && set({ data: null, err, loading: false }));
    return () => { live = false; };
  }, deps); // eslint-disable-line
  useEffect(load, [load]);
  return [st.data, st.err, load, st.loading];
}

/* 토스트 */
let toastSet = null;
export const bindToast = (f) => { toastSet = f; };
export const toast = (msg, kind = 'ok') => toastSet?.({ msg, kind, id: Date.now() });
export const run = (fn) => async (...a) => { try { return await fn(...a); } catch (e) { toast(e.message, 'err'); } };

/* 표시 형식 */
export const n = (v) => (v == null ? '-' : Number(v).toLocaleString('ko-KR'));
export const p = (v) => (v == null ? '-' : v + '%');
export const cx = (...a) => a.filter(Boolean).join(' ');
export const BANDS = { elem_low: '초등 저학년', elem_high: '초등 고학년', middle: '중학생' };
export const band = (b) => BANDS[b] || '전체';
export const STATUS = { draft: ['작성 중', 'gray'], review: ['검수 대기', 'amber'], published: ['발행', 'green'], archived: ['보관', 'mute'] };
export const KIND = { ox: 'OX', choice: '객관식', essay: '서술형' };
export const monthLabel = (m) => (m ? `${m.slice(0, 4)}년 ${+m.slice(5)}월` : '');
export const dt = (s) => { if (!s) return '-'; const d = new Date(s); return `${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
export const md = (s) => (s ? `${+s.slice(5, 7)}/${+s.slice(8, 10)}` : '');
export const delta = (a, b, unit = '') => {
  if (a == null || b == null) return null;
  const d = Math.round((a - b) * 10) / 10;
  return { up: d >= 0, text: `${d >= 0 ? '▲' : '▼'} ${Math.abs(d).toLocaleString('ko-KR')}${unit}` };
};
// 앱과 같은 퀴즈 그림 (주제별 기본값)
export const QIMG = { '저축과 목표': 'o_piggy', '돈의 역사': 'o_coins', '소비와 지출': 'o_basket', '투자와 주식': 'o_chart', '금융 사기': 'o_siren', '광고의 비밀': 'o_target', '신용과 빚': 'o_card', BONUS: 'r_gift' };
export const IMGS = ['o_piggy', 'o_coins', 'o_basket', 'o_chart', 'o_siren', 'o_target', 'o_card', 'r_gift', 'o_plane', 'o_globe', 'o_moneybag', 'o_purse', 'o_house', 'o_bag', 'o_calendar', 'o_star', 'o_sprout', 'o_q', 'r_trophy', 'r_rocket'];
export const A = (k) => (k?.startsWith('up_') ? `/api/media/${k.slice(3)}` : `/assets/${k}.webp`);
export const CITY = ['서울', '강릉', '대전', '대구', '부산', '전주', '광주', '제주'];

/* 역할 권한 (서버와 같은 규칙, 화면 표시용) */
const ROLE_PERM = { super: ['*'], editor: ['quiz.read', 'quiz.edit', 'stats.read'], cs: ['quiz.read', 'stats.read', 'rank.manage'], analyst: ['quiz.read', 'stats.read'] };
export const canDo = (me, p) => !p || ROLE_PERM[me.role].includes('*') || ROLE_PERM[me.role].includes(p);

/* 통계 필터 (페이지 사이에서 유지) */
let SF = { days: 14, demo: '1' };
try { SF = { ...SF, ...JSON.parse(sessionStorage.getItem('fg_adm_sf') || '{}') }; } catch { /* 무시 */ }
export const statFilter = () => SF;
export const setStatFilter = (v) => { SF = { ...SF, ...v }; try { sessionStorage.setItem('fg_adm_sf', JSON.stringify(SF)); } catch { /* 무시 */ } return SF; };
