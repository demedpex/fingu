import { createRoot } from 'react-dom/client';
import './styles/base.css';
import './styles/app.css';
import './styles/mobile.css';
import './styles/toss.css';
import { getUid, loadMe, isKid, setToastFn, setAuthLost, haptic, api, refresh } from './lib/core';
import { actions } from './lib/kit';
import { register, go, Navigator, setCloseOverlays, enableSwipeBack } from './lib/nav';
import { enablePullRefresh } from './lib/ptr';
import { OverlayHost, toast, closeSheet, uiStore } from './lib/ui';
import { TabBar, Fab } from './lib/kit';
import { ripple } from './lib/fx';
import { sharedPages, Warp } from './pages/shared';
import { kidPages } from './pages/kid';
import { rankPages } from './pages/rank';
import { parentPages } from './pages/parent';
import { ledgerPages } from './pages/ledger';
import { moneyPages } from './pages/money';

register({ ...sharedPages, ...kidPages, ...parentPages, ...rankPages, ...ledgerPages, ...moneyPages });
setToastFn(toast);
setCloseOverlays(() => { const s = uiStore.get(); if (s.cele || s.warp) return true; return closeSheet(); });
setAuthLost(() => go('splash', {}, 'root'));

function App() {
  return (
    <>
      <Navigator TabBar={TabBar} Fab={Fab} />
      <OverlayHost Warp={Warp} />
    </>
  );
}

const el = document.getElementById('app');
// 전역: 버튼 리플 + 햅틱
el.addEventListener('pointerdown', (e) => {
  const t = e.target.closest('.btn,[data-rip],.tap,.chip,.gopt,.opt');
  if (!t || t.disabled) return;
  if (t.classList.contains('btn') || t.dataset.rip !== undefined) ripple(t, e);
  haptic(5);
});
// 핀치 줌 방지 (iOS) — 더블탭 줌은 CSS touch-action 으로 막음
document.addEventListener('gesturestart', (e) => e.preventDefault());

createRoot(el).render(<App />);
enableSwipeBack(el);
enablePullRefresh(el);
// 스크롤되면 헤더에 구분선 (네이티브 내비게이션 바 느낌)
el.addEventListener('scroll', (e) => { const b = e.target; if (b.classList?.contains('body')) b.parentElement.classList.toggle('scrolled', b.scrollTop > 4); }, true);
window.__fg = { go, api, actions, refresh }; // 체험판 디버그용

// 부팅 스플래시(index.html #boot) 걷기: 로그인한 사용자도 펭귄을 잠깐(최소 0.9초) 보고 홈으로 가요
const T0 = performance.now();
const hideBoot = (min = 0) => setTimeout(() => { const b = document.getElementById('boot'); if (!b) return; b.classList.add('out'); setTimeout(() => b.remove(), 400); }, Math.max(0, min - (performance.now() - T0)));

(async () => {
  if (getUid()) {
    try { await loadMe(); go(isKid() ? 'k_home' : 'p_home', {}, 'root'); hideBoot(900); return; } catch { /* 세션 만료 */ }
  }
  go('splash', {}, 'root'); hideBoot(1200); // 아래 스플래시의 등장 애니메이션이 끝난 뒤 걷어서 같은 그림으로 자연스럽게 이어져요
})();

if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('/sw.js').catch(() => {});
