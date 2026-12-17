// 당겨서 새로고침 (탭 화면) — 펭귄이 내려와 빙글
import { A, refresh, haptic } from './core';

export function enablePullRefresh(app) {
  let st = null;
  app.addEventListener('touchstart', (e) => {
    const body = e.target.closest('.pg:not(.hid) > .body');
    const pg = body?.parentElement;
    if (!body || body.scrollTop > 0 || !pg.querySelector(':scope > .tabbar') || app.querySelector('.ov,.cele,.warp')) return;
    st = { body, y0: e.touches[0].clientY, x0: e.touches[0].clientX, d: 0, on: false };
  }, { passive: true });
  app.addEventListener('touchmove', (e) => {
    if (!st) return;
    const dy = e.touches[0].clientY - st.y0, dx = e.touches[0].clientX - st.x0;
    if (!st.on) {
      if (dy < 6 || Math.abs(dx) > dy) { if (dy < -4 || Math.abs(dx) > 10) st = null; return; }
      st.on = true;
      st.ind = document.createElement('div'); st.ind.className = 'ptr'; st.ind.innerHTML = `<img src="${A('p_main')}">`;
      st.ind.style.top = st.body.offsetTop + 'px'; st.body.parentElement.appendChild(st.ind);
      st.body.style.transition = 'none';
    }
    st.d = Math.min(120, dy * 0.5);
    st.body.style.transform = `translateY(${st.d}px)`;
    st.ind.style.opacity = Math.min(1, st.d / 50); st.ind.style.height = st.d + 'px';
    st.ind.querySelector('img').style.transform = `rotate(${st.d * 3}deg) scale(${0.5 + Math.min(0.5, st.d / 140)})`;
    if (st.d >= 70 && !st.hit) { st.hit = true; haptic(8); }
    if (st.d < 70) st.hit = false;
  }, { passive: true });
  const end = async () => {
    const s = st; st = null;
    if (!s?.on) return;
    s.body.style.transition = 'transform .3s cubic-bezier(.2,.8,.2,1)';
    if (s.d >= 70) {
      s.body.style.transform = 'translateY(64px)'; s.ind.style.transition = 'height .3s'; s.ind.style.height = '64px';
      s.ind.classList.add('spin');
      await Promise.all([refresh(), new Promise((r) => setTimeout(r, 700))]);
    }
    s.body.style.transform = ''; s.ind.style.transition = 'height .3s, opacity .3s'; s.ind.style.height = '0px'; s.ind.style.opacity = 0;
    setTimeout(() => { s.ind.remove(); s.body.style.cssText = ''; }, 320);
  };
  app.addEventListener('touchend', end); app.addEventListener('touchcancel', end);
}
