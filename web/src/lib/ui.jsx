// 오버레이: 바텀시트 · 토스트 · 축하 · 확인 · 숫자패드 (Promise 기반)
import { useEffect, useRef, useState } from 'react';
import { createStore, cx, haptic, won, sleep } from './core';
import { confetti, bump, achieve, starRain } from './fx';
import { Img, Vid, Ico } from './kit';

export const uiStore = createStore({ sheet: null, toast: null, cele: null, warp: null, flip: 0 });
let n = 0;
const patch = (o) => uiStore.set((s) => ({ ...s, ...o }));

/* 바텀시트: render 는 ({close}) => JSX 컴포넌트 */
export function sheet(render, o = {}) {
  return new Promise((res) => {
    uiStore.get().sheet?.res(undefined);
    patch({ sheet: { id: ++n, render, o, res, bye: false } });
  });
}
export function closeSheet(v) {
  const sh = uiStore.get().sheet;
  if (!sh || sh.bye) return false;
  sh.res(v);
  patch({ sheet: { ...sh, bye: true } });
  setTimeout(() => uiStore.set((s) => (s.sheet?.id === sh.id ? { ...s, sheet: null } : s)), 250);
  return true;
}
/* 시트: 아래로 끌어내려 닫기 */
function useDrag(enabled) {
  const ref = useRef(), st = useRef(null);
  const on = {
    onTouchStart: (e) => { if (!enabled || ref.current.scrollTop > 0 || e.target.closest('input,textarea')) return; st.current = { y0: e.touches[0].clientY, t0: performance.now(), dy: 0 }; },
    onTouchMove: (e) => { const s = st.current; if (!s) return; s.dy = Math.max(0, e.touches[0].clientY - s.y0); const el = ref.current; el.style.animation = 'none'; el.style.transition = 'none'; el.style.transform = `translateY(${s.dy}px)`; },
    onTouchEnd: () => {
      const s = st.current; st.current = null; if (!s) return;
      const el = ref.current, v = s.dy / Math.max(1, performance.now() - s.t0);
      el.style.transition = 'transform .25s cubic-bezier(.2,.8,.2,1)';
      if (s.dy > 110 || (v > 0.6 && s.dy > 30)) { el.style.transform = 'translateY(110%)'; haptic(6); setTimeout(() => closeSheet(), 120); }
      else el.style.transform = '';
    },
  };
  return [ref, on];
}
function SheetHost() {
  const { sheet: sh } = uiStore.use();
  const [ref, drag] = useDrag(!!sh && !sh.o.center && !sh.o.lock);
  if (!sh) return null;
  const R = sh.render;
  return (
    <div className={cx('ov', sh.o.center && 'center', sh.bye && 'bye')} onClick={(e) => e.target === e.currentTarget && !sh.o.lock && closeSheet()}>
      <div className="sheet" ref={ref} {...drag}>{!sh.o.center && <div className="grab" />}<R key={sh.id} close={closeSheet} /></div>
    </div>
  );
}

/* 토스트 */
let tt;
export function toast(msg, img, o = {}) {
  clearTimeout(tt);
  const id = ++n;
  const t = { id, msg, img, ...o };
  patch({ toast: t });
  tt = setTimeout(() => { patch({ toast: { ...t, bye: true } }); setTimeout(() => uiStore.set((s) => (s.toast?.id === id ? { ...s, toast: null } : s)), 300); }, o.top ? 2800 : 2200);
}
function ToastHost() {
  const { toast: t } = uiStore.use();
  if (!t) return null;
  if (t.top) return <div key={t.id} className={cx('ttop', t.bye && 'bye')} role="status">{t.img && <Img n={t.img} />}<div><b>{t.msg}</b>{t.sub && <span>{t.sub}</span>}</div></div>;
  return <div key={t.id} className={cx('toast', t.bye && 'bye')} role="status">{t.img && <Img n={t.img} style={{ width: 26, height: 26, objectFit: 'contain' }} />}<span>{t.msg}</span></div>;
}

/* 축하 */
const KIND_ST = { win: ['r_trophy', 'r_sparkle', 'e_party', 'r_medal'], love: ['r_heart', 'e_love', 'r_sparkle', 'p_shy'], money: ['o_coin', 'r_sparkle', 'o_coins', 'e_cool'], lv: ['r_lvup', 'r_crown', 'r_sparkle', 'r_rocket'], fire: ['r_fire', 'r_sparkle', 'e_wow', 'r_medal'], gift: ['r_gift', 'r_sparkle', 'r_heart', 'e_party'] };
export function celebrate({ img = 'p_jump', title, sub = '', btn = '좋아요!', lv, confettiN = 90, kind = 'win', badge, vid }) {
  return new Promise((res) => {
    patch({ cele: { id: ++n, img, title, sub, btn, lv, res, st: KIND_ST[kind] || KIND_ST.win, badge, vid } });
    confetti(confettiN); haptic([20, 40, 20]);
    setTimeout(() => achieve(null, kind), 280);
    setTimeout(() => starRain(10, KIND_ST[kind] || KIND_ST.win), 1100);
  });
}
export function busyCele(title, img = 'p_wave') { patch({ cele: { id: ++n, img, title, busy: true, res: () => {} } }); return () => patch({ cele: null }); }
function CeleHost() {
  const { cele: c } = uiStore.use();
  const [bye, setBye] = useState(false);
  useEffect(() => setBye(false), [c?.id]);
  if (!c) return null;
  const done = () => { setBye(true); setTimeout(() => { patch({ cele: null }); c.res(); }, 250); };
  return (
    <div className="cele" style={bye ? { animation: 'fade .25s reverse forwards' } : undefined}>
      <div className="rays" />
      <div className="box">
        <div className="herowrap">
          {!c.busy && c.st && <div className="orbit">{c.st.map((s, i) => <Img key={i} n={s} style={{ '--a': `${i * (360 / c.st.length)}deg`, '--d': `${i * 0.12}s` }} />)}</div>}
          {c.lv ? <div className="lvbadge"><span><small>Lv.</small>{c.lv}</span></div> : c.vid ? <Vid n={c.vid} poster="k_party" className="hero hvid" /> : <Img n={c.img} className="hero" />}
          {c.badge && <Img n={c.badge} className="cbadge" />}
        </div>
        <div className="big mt16">{c.title}</div>
        {c.sub && <div className="sm">{c.sub}</div>}
        {!c.busy && <button className="btn shine" onClick={done}>{c.btn}</button>}
      </div>
    </div>
  );
}

/* 확인창 */
export const confirmBox = (title, sub, okLabel = '확인', img = 'p_think') =>
  sheet(({ close }) => (
    <div className="center">
      <Img n={img} className="pop" style={{ width: 110, margin: '0 auto' }} />
      <div className="h3 mt12">{title}</div><div className="sub mt8">{sub}</div>
      <div className="btns mt20"><button className="btn gray" onClick={() => close(false)}>취소</button><button className="btn" onClick={() => close(true)}>{okLabel}</button></div>
    </div>
  ), { center: true }).then((v) => !!v);

/* 오답 힌트 팝업 */
export const hintBox = (hint, title = '앗, 다시 생각해볼까?', img = 'p_think') =>
  sheet(({ close }) => (
    <div className="center hintbox">
      <Img n={img} className="pop" style={{ width: 104, margin: '0 auto' }} />
      <div className="h3 mt12">{title}</div>
      <div className="hintcard mt16"><span>힌트</span><p>{hint}</p></div>
      <button className="btn mt20" onClick={() => close(true)}>다시 골라볼게</button>
    </div>
  ), { center: true });

/* 숫자 패드 */
export const numpadSheet = ({ title, sub = '', max = 1e7, quick = [1000, 5000, 10000], ok = '확인', initial = 0, img, zero }) =>
  sheet(({ close }) => {
    const [v, setV] = useState(String(initial || ''));
    const ref = useRef();
    const num = +v || 0;
    useEffect(() => bump(ref.current), [v]);
    const key = (k) => { haptic(5); setV((x) => (k === '←' ? x.slice(0, -1) : (x + k).replace(/^0+/, '').slice(0, 8))); };
    return (
      <>
        <div className="np-head">{img && <Img n={img} className="pop" />}<div><div className="np-t">{title}</div>{sub && <div className="np-s">{sub}</div>}</div></div>
        <div className="amtbig np-amt" ref={ref}>{num ? <>{won(num)}<small>원</small></> : <span className="ph">0<small>원</small></span>}</div>
        <div className="np-warn">{num > max ? `최대 ${won(max)}원까지 가능해요` : ''}</div>
        <div className="amt-q np-q">{quick.map((q) => <button key={q} onClick={() => setV(String(Math.min(max, num + q)))}>+{won(q)}</button>)}<button onClick={() => setV(String(max))}>최대</button></div>
        <div className="numpad np-pad">{[1, 2, 3, 4, 5, 6, 7, 8, 9, '00', 0, '←'].map((k) => <button key={k} onClick={() => key(String(k))}>{k === '←' ? <Ico n="bksp" size={24} /> : k}</button>)}</div>
        <button className="btn big mt12" disabled={(!num && !zero) || num > max} onClick={() => close(num)}>{!num && zero ? zero : ok}</button>
      </>
    );
  }).then((v) => (zero ? (typeof v === 'number' ? v : null) : v || 0));

/* 옵션 고르기 시트 */
export const pickSheet = (title, options, extra) =>
  sheet(({ close }) => (
    <>
      <div className="h3">{title}</div>
      <div className="opts mt12">{options.map((o) => <button key={o} className="opt" onClick={() => close(o)}>{o}</button>)}</div>
      {extra}
    </>
  ));

export const flipDate = () => patch({ flip: uiStore.get().flip + 1 });
export function OverlayHost({ Warp }) {
  return (<><SheetHost /><ToastHost /><CeleHost />{Warp && <Warp />}</>);
}
export const setWarp = (w) => patch({ warp: w });
export { sleep };
