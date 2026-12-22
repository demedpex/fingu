// 공통 컴포넌트
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { A, V, won, pp, md, dw, cx, useMe, isKid } from './core';
import { go, back } from './nav';
import { uiStore } from './ui';

export const actions = {}; // 화면 간 공유 액션 (timeSheet 등) — 순환 import 방지

const SV = {
  sort: <path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5" />,
  back: <path d="M15 5l-7 7 7 7" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  bell: <><path d="M6 8a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10 20a2 2 0 004 0" /></>,
  chev: <path d="M9 5l7 7-7 7" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>,
  check: <path d="M5 12l5 5 9-10" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  arr: <path d="M5 12h13M13 6l6 6-6 6" />,
  bksp: <><path d="M9 5h10a2 2 0 012 2v10a2 2 0 01-2 2H9l-6-7z" /><path d="M12.5 9.5l5 5M17.5 9.5l-5 5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  menu: <path d="M4 6.5h16M4 12h16M4 17.5h16" />,
  camera: <><path d="M4 8.5a2 2 0 012-2h1.6l1.4-2h6l1.4 2H18a2 2 0 012 2V17a2 2 0 01-2 2H6a2 2 0 01-2-2z" /><circle cx="12" cy="12.5" r="3.3" /></>,
};
const SVF = {
  up: <path d="M12 4.5c.5 0 .9.2 1.2.6l7 10.2c.7 1-.0 2.2-1.2 2.2H5c-1.2 0-1.9-1.3-1.2-2.2l7-10.2c.3-.4.7-.6 1.2-.6z" />,
  down: <path d="M12 19.5c-.5 0-.9-.2-1.2-.6l-7-10.2C3.1 7.7 3.8 6.5 5 6.5h14c1.2 0 1.9 1.3 1.2 2.2l-7 10.2c-.3.4-.7.6-1.2.6z" />,
  home: <path d="M11.3 2.6a1 1 0 011.4 0l8.5 8A1 1 0 0120.5 12H19v8a1 1 0 01-1 1h-4v-6h-4v6H6a1 1 0 01-1-1v-8H3.5a1 1 0 01-.7-1.7z" />,
  moa: <path d="M19 9.5c0-.3-.1-.6-.2-.9l1.7-2.1-2.8-.6A8 8 0 0012 4C7.6 4 4 7.1 4 11c0 2.2 1.1 4.1 2.9 5.4V20h3v-2.1a9 9 0 004 0V20h3v-3.6c1-.7 1.8-1.6 2.3-2.6H21V9.5zM15.5 11a1 1 0 110-2 1 1 0 010 2z" />,
  stock: <path d="M4 20h16v2H4zM5 12h3v7H5zm5.5-5h3v12h-3zM16 9h3v10h-3z" />,
  quiz: <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 16h-2v-2h2zm2.1-7.7l-.9.9c-.7.8-1.2 1.3-1.2 2.8h-2v-.5c0-1.1.4-2.1 1.2-2.8l1.2-1.3A2 2 0 0012 6a2 2 0 00-2 2H8a4 4 0 118 0c0 .9-.4 1.7-.9 2.3z" />,
  more: <><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /><rect x="13" y="13" width="8" height="8" rx="2" /></>,
  ledger: <path d="M6 2h11a2 2 0 012 2v16a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2zm2 5v2h8V7zm0 4v2h8v-2zm0 4v2h5v-2zM2.5 5h2v2h-2zm0 5h2v2h-2zm0 5h2v2h-2z" />,
  report: <path d="M6 2h9l5 5v14a1 1 0 01-1 1H6a1 1 0 01-1-1V3a1 1 0 011-1zm2 10v6h2v-6zm3.5-3v9h2V9zM15 14v4h2v-4z" />,
};
export function Ico({ n, size }) {
  if (SVF[n]) return <svg viewBox="0 0 24 24" fill="currentColor" width={size} height={size}>{SVF[n]}</svg>;
  const sw = n === 'check' ? 3.4 : n === 'chev' ? 2.4 : n === 'bell' ? 2 : 2.2;
  const s = size || (n === 'chev' ? 16 : n === 'check' ? 14 : undefined);
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" width={s} height={s}>{SV[n]}</svg>;
}
const Clock = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9.5" /><path className="hand2" d="M12 12V7" /><path className="hand" d="M12 12h4" /></svg>;

export const Img = ({ n, className, style, ...r }) => <img src={A(n)} className={className} style={style} alt="" decoding="async" draggable={false} {...r} />;

/* 영상(있으면) + 포스터 이미지 폴백 */
export function Vid({ n, poster, className, style }) {
  const [ok, setOk] = useState(true);
  if (!ok) return <img src={A(poster)} className={className} style={style} alt="" />;
  return <video className={className} style={style} src={V(n)} poster={A(poster)} autoPlay muted loop playsInline preload="auto" onError={() => setOk(false)} />;
}

export function Hdr({ t, x, nb, r, style, onBack }) {
  return (
    <div className="hdr" style={style}>
      {!nb && <button className="bk" onClick={onBack || (() => back())} aria-label="뒤로">{<Ico n={x ? 'x' : 'back'} />}</button>}
      <div className="t">{t}</div>
      {r && <div className="r">{r}</div>}
    </div>
  );
}

export function DateChip({ date }) {
  const { flip } = uiStore.use();
  return <span className={cx('datechip', flip && 'dflip')} key={flip} onClick={() => actions.timeSheet()}><i><Ico n="clock" size={13} /></i><i>{md(date)}<span className="dwk"> ({dw(date)})</span></i></span>;
}
export function TopBar({ title, dark }) {
  const me = useMe();
  if (!me) return <div className="topbar" />;
  return (
    <div className="topbar" style={dark ? { color: '#fff' } : undefined}>
      <button className="homebtn" aria-label="홈으로" onClick={() => { document.querySelectorAll('.pg .body').forEach((e) => e.scrollTo({ top: 0, behavior: 'smooth' })); go(isKid() ? 'k_home' : 'p_home', {}, 'tab'); }}>
        {dark ? <Img n="p_det_mag" style={{ width: 34 }} /> : <Img n="o_logo" className="logo" />}
        <span className="brand" style={dark ? { color: '#fff' } : undefined}>{title || '핀구'}</span>
      </button><span className="sp" />
      {me?.family && <DateChip date={me.family.gameDate} />}
      {!dark && <button className={cx('ibtn', me.unread && 'ringing')} onClick={() => go('noti')} aria-label="알림"><Ico n="bell" />{me.unread > 0 && <span className="badge">{me.unread > 9 ? '9+' : me.unread}</span>}</button>}
      <button className="ibtn" style={dark ? { color: '#fff' } : undefined} onClick={() => go(isKid() ? 'k_more' : 'p_more', {}, 'tab')} aria-label="메뉴"><Ico n="menu" /></button>
    </div>
  );
}

const TABS = {
  kid: [['홈', 'home', 'k_home'], ['기입장', 'ledger', 'k_ledger'], ['퀴즈', 'quiz', 'k_quiz'], ['주식', 'stock', 'k_stock'], ['더보기', 'more', 'k_more']],
  parent: [['홈', 'home', 'p_home'], ['기입장', 'ledger', 'p_ledger'], ['레포트', 'report', 'p_report'], ['더보기', 'more', 'p_more']],
};
let lastInd = null;
export function TabBar({ on, sub }) {
  const me = useMe();
  const nav = useRef(), ind = useRef();
  const t = TABS[isKid(me) ? 'kid' : 'parent'];
  useLayoutEffect(() => {
    const b = nav.current?.querySelector('button.on'), i = ind.current;
    if (!b || !i) return;
    const w = b.offsetWidth * 0.4, left = b.offsetLeft + (b.offsetWidth - w) / 2;
    if (lastInd) { i.style.transition = 'none'; i.style.left = lastInd.left + 'px'; i.style.width = lastInd.w + 'px'; void i.offsetWidth; i.style.transition = ''; }
    i.style.left = left + 'px'; i.style.width = w + 'px';
    lastInd = { left, w };
  }, [on]);
  return (
    <nav className="tabbar" ref={nav}>
      {t.map(([l, ic, pg]) => (
        <button key={pg} className={pg === on ? 'on' : ''} onClick={(e) => { if (pg !== on || sub) return go(pg, {}, 'tab'); e.currentTarget.closest('.pg')?.querySelector('.body')?.scrollTo({ top: 0, behavior: 'smooth' }); }}>
          <Ico n={ic} />{l}{(pg === 'k_more' || pg === 'p_more') && me?.unread > 0 && <i className="dot" />}
        </button>
      ))}
      <i className="ind" ref={ind} />
    </nav>
  );
}
export const Fab = () => <button className="fab" onClick={() => actions.timeSheet()} aria-label="시간 여행 (테스트용)"><Clock /><span className="fabtag">테스트</span></button>;

/* 마운트 후 값으로 자라나는 애니메이션 */
export function useGrow(v) {
  const [x, setX] = useState(0);
  useEffect(() => { let r2; const r = requestAnimationFrame(() => (r2 = requestAnimationFrame(() => setX(v)))); return () => { cancelAnimationFrame(r); cancelAnimationFrame(r2); }; }, [v]);
  return x;
}
const clamp = (p) => Math.min(100, Math.max(0, p || 0));
export function Bar({ pct, color, className }) {
  const w = useGrow(clamp(pct));
  return <div className={cx('bar', className)}><i style={{ width: w + '%', background: color }} /></div>;
}
export function Grow({ pct, style, h }) {
  const v = useGrow(clamp(pct));
  return <i style={{ ...style, [h ? 'height' : 'width']: v + '%' }} />;
}

/* 숫자 카운트업: id 가 같으면 이전 값에서 이어서 */
const lastVals = {};
export function Count({ n, from, id, fmt = won }) {
  const ref = useRef();
  const prev = useRef(id && lastVals[id] !== undefined ? lastVals[id] : from ?? 0);
  useEffect(() => {
    const el = ref.current, a = prev.current, b = n || 0, t0 = performance.now();
    let raf;
    const step = (t) => { const k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3); if (el) el.textContent = fmt(a + (b - a) * e); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    prev.current = b; if (id) lastVals[id] = b;
    return () => cancelAnimationFrame(raf);
  }, [n]);
  return <span ref={ref}>{fmt(prev.current)}</span>;
}

export function Say({ img = 'p_main', t, children, style }) {
  return <div className="say-w" style={style}><Img n={img} className="bob say-p" /><div className="say grow">{t && <b className="say-t">{t}</b>}{children}</div></div>;
}
export const Empty = ({ img = 'p_think', children }) => <div className="empty"><Img n={img} />{children}</div>;
export const Chev = () => <Ico n="chev" />;

export function Donut({ parts, size = 170, sw = 28, children }) {
  const r = (size - sw) / 2, C = 2 * Math.PI * r, tot = parts.reduce((a, b) => a + b.v, 0) || 1;
  const [on, setOn] = useState(false);
  useEffect(() => { const t = requestAnimationFrame(() => requestAnimationFrame(() => setOn(true))); return () => cancelAnimationFrame(t); }, []);
  let off = 0;
  return (
    <div style={{ position: 'relative', width: size, height: size, margin: '0 auto' }}>
      <svg className="donut" width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--g100)" strokeWidth={sw} />
        {parts.map((p, i) => { const l = p.v / tot * C; const el = <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={p.c} strokeWidth={sw} strokeDasharray={on ? `${Math.max(0, l - 2)} ${C - l + 2}` : `0 ${C}`} strokeDashoffset={-off} />; off += l; return el; })}
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>{children}</div>
    </div>
  );
}

const JAR = 'M40 30 h100 a12 12 0 0 1 12 12 v6 a30 30 0 0 1 14 26 v104 a26 26 0 0 1 -26 26 h-100 a26 26 0 0 1 -26 -26 v-104 a30 30 0 0 1 14 -26 v-6 a12 12 0 0 1 12 -12z';
const wave = (cls, c) => <path className={cls} fill={c} d="M0 8 Q15 0 30 8 T60 8 T90 8 T120 8 T150 8 T180 8 T210 8 T240 8 T270 8 T300 8 V260 H0Z" />;
export function Jar({ pct }) {
  const ty = 100 - clamp(pct);
  const [y, setY] = useState(212);
  useEffect(() => { const t = requestAnimationFrame(() => requestAnimationFrame(() => setY(24 + ty * 1.76))); return () => cancelAnimationFrame(t); }, [ty]);
  return (
    <div className="jar">
      <Img n="o_piggycoin" className="pig" />
      <svg viewBox="0 0 180 210">
        <defs><clipPath id="jc"><path d={JAR} /></clipPath></defs>
        <path d={JAR} fill="#EEF5FF" stroke="#BFD8FF" strokeWidth="3" />
        <g clipPath="url(#jc)"><g className="wave" style={{ transform: `translateY(${y}px)` }}>{wave('wv2', '#9CC7FF')}{wave('wv', '#348BFF')}</g></g>
        <path d="M50 70 q-4 40 0 90" stroke="rgba(255,255,255,.7)" strokeWidth="6" strokeLinecap="round" fill="none" />
      </svg>
      <div className="pct"><span><Count n={Math.round(pct)} />%</span></div>
    </div>
  );
}

export function TypeWriter({ text, className, style }) {
  const [i, setI] = useState(0);
  useEffect(() => { setI(0); const t = setInterval(() => setI((x) => { if (x >= text.length) { clearInterval(t); return x; } return x + 1; }), 28); return () => clearInterval(t); }, [text]);
  return <p className={cx('typew', className, i >= text.length && 'end')} style={style}>{text.slice(0, i)}</p>;
}

export function Skel() {
  return <div className="pad" style={{ paddingTop: 12 }}><div className="sk" style={{ height: 150 }} /><div className="sk mt12" style={{ height: 90 }} /><div className="sk mt12" style={{ height: 200 }} /></div>;
}
/* 화면 뼈대: header / body / foot */
export function Screen({ h, children, foot, bodyCls, bodyStyle, bodyRef }) {
  return (<>{h}<div className={cx('body', bodyCls)} style={bodyStyle} ref={bodyRef}>{children}</div>{foot && <div className="foot">{foot}</div>}</>);
}
export { won };

/* 레벨 진행: 다음 레벨까지 남은 경험치 + 다음에 받을 아이템 */
export function LvProgress({ L, reward = true }) {
  const max = !(L.next > L.cur), left = Math.max(0, L.next - L.exp);
  const pct = max ? 100 : (L.exp - L.cur) / (L.next - L.cur) * 100;
  const r = L.reward;
  return (
    <div className="lvp">
      <div className="lvp-t"><span>{max ? <b>최고 레벨이에요!</b> : <><b>Lv.{L.level + 1}</b>까지 경험치 <b>{won(left)}</b> 남았어요!</>}</span><em>{Math.floor(pct)}%</em></div>
      <div className="expbar mt8"><Grow pct={pct} /></div>
      {reward && (r
        ? <div className="lvp-r"><Img n={r.asset} /><span><b>Lv.{r.level}</b>{pp(r.level, '이', '가')} 되면 <b>{r.name}</b> 아이템을 받아요!</span></div>
        : <div className="lvp-r none"><span>모든 아이템을 다 모았어요! 멋져요</span></div>)}
      {reward && <div className="lvp-h">기입장, 퀴즈, 주간 일기로 경험치를 모아 레벨을 올려요</div>}
    </div>
  );
}
