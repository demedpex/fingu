/* ───────── 핀구 앱 core — API · 라우터 · 모션 유틸 · 공통 컴포넌트 ───────── */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const A = (n) => '/assets/' + n + (n.startsWith('bg_') ? '.jpg' : '.webp');
const I = (n, cls = '', st = '') => `<img src="${A(n)}" class="${cls}" style="${st}" alt="" draggable="false">`;
const won = (n) => (n < 0 ? '-' : '') + Math.abs(Math.round(n)).toLocaleString('ko-KR');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const md = (d) => { const [, m, dd] = d.split('-'); return `${+m}월 ${+dd}일`; };
const DOW = ['일', '월', '화', '수', '목', '금', '토'];
const dw = (d) => DOW[new Date(d + 'T00:00:00Z').getUTCDay()];
const dday = (end, gd) => Math.round((new Date(end) - new Date(gd)) / 864e5);
const haptic = (p = 8) => navigator.vibrate?.(p);

const SV = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 004 0"/></svg>',
  chev: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg>',
  check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
  lock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M7 10V7a5 5 0 0110 0v3h1a1 1 0 011 1v10a1 1 0 01-1 1H6a1 1 0 01-1-1V11a1 1 0 011-1h1zm2 0h6V7a3 3 0 00-6 0v3z"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.3 2.6a1 1 0 011.4 0l8.5 8A1 1 0 0120.5 12H19v8a1 1 0 01-1 1h-4v-6h-4v6H6a1 1 0 01-1-1v-8H3.5a1 1 0 01-.7-1.7z"/></svg>',
  moa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 9.5c0-.3-.1-.6-.2-.9l1.7-2.1-2.8-.6A8 8 0 0012 4C7.6 4 4 7.1 4 11c0 2.2 1.1 4.1 2.9 5.4V20h3v-2.1a9 9 0 004 0V20h3v-3.6c1-.7 1.8-1.6 2.3-2.6H21V9.5zM15.5 11a1 1 0 110-2 1 1 0 010 2z"/></svg>',
  stock: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 20h16v2H4zM5 12h3v7H5zm5.5-5h3v12h-3zM16 9h3v10h-3z"/></svg>',
  quiz: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 16h-2v-2h2zm2.1-7.7l-.9.9c-.7.8-1.2 1.3-1.2 2.8h-2v-.5c0-1.1.4-2.1 1.2-2.8l1.2-1.3A2 2 0 0012 6a2 2 0 00-2 2H8a4 4 0 118 0c0 .9-.4 1.7-.9 2.3z"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg>',
  report: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 2h9l5 5v14a1 1 0 01-1 1H6a1 1 0 01-1-1V3a1 1 0 011-1zm2 10v6h2v-6zm3.5-3v9h2V9zM15 14v4h2v-4z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path class="hand2" d="M12 12V7"/><path class="hand" d="M12 12h4"/></svg>',
};

/* ───────── API ───────── */
const UID_KEY = 'fingoo_uid';
let UID = localStorage.getItem(UID_KEY);
async function api(path, body, method) {
  const r = await fetch('/api' + path, {
    method: method || (body ? 'POST' : 'GET'),
    headers: { 'content-type': 'application/json', ...(UID ? { 'x-user': UID } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status === 401 && path !== '/demo/start') { setUid(null); boot(); }
    throw new Error(j.error || '잠시 후 다시 시도해 주세요');
  }
  return j;
}
function setUid(id) { UID = id; id ? localStorage.setItem(UID_KEY, id) : localStorage.removeItem(UID_KEY); }
let ME = null;
async function loadMe() { ME = await api('/me'); return ME; }
const isKid = () => ME?.user.role === 'kid';
const kidsOf = () => (ME?.members || []).filter((m) => m.role === 'kid');
let CUR_KID = null;
const curKid = () => kidsOf().find((k) => k.id === CUR_KID) || kidsOf().find((k) => !k.is_bot) || kidsOf()[0];
const nm = (m) => m.call_name || m.nickname;

/* ───────── 라우터 ───────── */
const PAGES = {};
const ACT = {};
let SCR, STACK = [];
const page = (name, def) => (PAGES[name] = def);

async function build(name, p = {}) {
  const def = PAGES[name];
  const el = document.createElement('div');
  el.className = 'pg' + (def.dark ? ' dark' : '');
  el.dataset.page = name;
  let data;
  try { data = def.load ? await def.load(p) : null; } catch (e) { toast(e.message, 'e_sweat'); throw e; }
  paint(el, def, data, p);
  return { name, p, el, data };
}
function paint(el, def, data, p) {
  const o = def.render(data, p) || {};
  const tab = o.tab ?? def.tab;
  el.innerHTML = `${o.scene || ''}${o.h ?? ''}<div class="body${o.bodyCls ? ' ' + o.bodyCls : ''}">${o.b || ''}</div>${o.f ? `<div class="foot">${o.f}</div>` : ''}${tab ? tabbar(tab) : ''}${tab && def.fab !== false ? fab() : ''}`;
  if (o.bg) el.style.background = o.bg;
  def.mount?.(el, data, p);
  animIn(el);
}
let busy = false;
async function go(name, p = {}, mode = 'push') {
  if (busy) return; busy = true;
  closeSheet();
  try {
    const top = STACK[STACK.length - 1];
    const n = await build(name, p);
    SCR.appendChild(n.el);
    if (mode === 'tab' || mode === 'root') {
      n.el.classList.add('in-f');
      const old = STACK; STACK = [n];
      old.forEach((s) => s.el.remove());
      if (mode === 'tab') moveInd(n.el);
    } else if (mode === 'modal') {
      n.el.classList.add('in-u'); n.modal = true; STACK.push(n);
    } else {
      n.el.classList.add('in-r');
      top?.el.classList.add('out-l');
      STACK.push(n);
      setTimeout(() => top && (top.el.style.visibility = 'hidden'), 420);
    }
  } finally { busy = false; }
}
async function back(refreshPrev = true) {
  if (STACK.length < 2 || busy) return;
  busy = true;
  const top = STACK.pop();
  const prev = STACK[STACK.length - 1];
  top.el.classList.remove('in-r', 'in-u');
  top.el.classList.add(top.modal ? 'out-d' : 'out-r');
  prev.el.style.visibility = '';
  prev.el.classList.remove('out-l', 'in-r', 'in-f');
  if (!top.modal) { void prev.el.offsetWidth; prev.el.classList.add('in-l'); }
  setTimeout(() => top.el.remove(), 420);
  busy = false;
  if (refreshPrev) refresh(true);
}
async function refresh(quiet) {
  const top = STACK[STACK.length - 1];
  if (!top) return;
  const def = PAGES[top.name];
  try {
    await loadMe();
    top.data = def.load ? await def.load(top.p) : null;
  } catch (e) { return; }
  const body = $('.body', top.el), st = body?.scrollTop || 0;
  paint(top.el, def, top.data, top.p);
  if (quiet) top.el.classList.add('quiet');
  const nb = $('.body', top.el); if (nb) nb.scrollTop = st;
}
function animIn(el) {
  // 숫자 카운트업 · 바 채우기 · 링 그리기
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $$('[data-w]', el).forEach((b) => (b.style.width = b.dataset.w + '%'));
    $$('[data-h]', el).forEach((b) => (b.style.height = b.dataset.h + '%'));
    $$('[data-typx]', el).forEach((b) => (b.style.transform = `translateY(${b.dataset.typx}px)`));
    $$('[data-dash]', el).forEach((c) => c.setAttribute('stroke-dasharray', c.dataset.dash));
  }));
  $$('[data-count]', el).forEach((n) => countUp(n, +n.dataset.count, +(n.dataset.from || 0)));
  $$('.typew', el).forEach(typeWriter);
}

/* 이벤트 위임 */
function bindRoot() {
  SCR.addEventListener('click', (e) => {
    const t = e.target.closest('[data-go],[data-act],[data-back],[data-tab]');
    if (!t) return;
    if (t.classList.contains('btn') || t.dataset.rip !== undefined) ripple(t, e);
    haptic();
    if (t.dataset.back !== undefined) return back();
    if (t.dataset.tab) return go(t.dataset.tab, {}, 'tab');
    if (t.dataset.go) return go(t.dataset.go, t.dataset.p ? JSON.parse(t.dataset.p) : {}, t.dataset.mode || 'push');
    const f = ACT[t.dataset.act];
    if (f) Promise.resolve(f(t, e)).catch((err) => toast(err.message, 'e_sweat'));
  });
}
const P = (o) => esc(JSON.stringify(o));

/* ───────── 공통 컴포넌트 ───────── */
const H = (t = '', o = {}) => `<div class="hdr" style="${o.st || ''}">${o.nb ? '' : `<button class="bk" data-back>${o.x ? SV.x : SV.back}</button>`}<div class="t">${t}</div>${o.r ? `<div class="r">${o.r}</div>` : ''}</div>`;
const TABS = {
  kid: [['홈', 'home', 'k_home'], ['모으기', 'moa', 'k_moa'], ['주식', 'stock', 'k_stock'], ['퀴즈', 'quiz', 'k_quiz'], ['더보기', 'more', 'k_more']],
  parent: [['홈', 'home', 'p_home'], ['모으기', 'moa', 'p_moa'], ['레포트', 'report', 'p_report'], ['더보기', 'more', 'p_more']],
};
function tabbar(on) {
  const t = TABS[isKid() ? 'kid' : 'parent'];
  return `<nav class="tabbar">${t.map(([l, ic, pg]) => `<button class="${pg === on ? 'on' : ''}" data-tab="${pg}">${SV[ic]}${l}${pg === 'k_more' || pg === 'p_more' ? (ME?.unread ? '<i class="dot"></i>' : '') : ''}</button>`).join('')}<i class="ind"></i></nav>`;
}
function moveInd(el) {
  const tb = $('.tabbar', el); if (!tb) return;
  const on = $('button.on', tb), ind = $('.ind', tb);
  if (!on) return;
  const w = on.offsetWidth * 0.4;
  ind.style.width = w + 'px';
  ind.style.left = on.offsetLeft + (on.offsetWidth - w) / 2 + 'px';
}
const fab = () => `<button class="fab" data-act="timeSheet" aria-label="시간 여행">${SV.clock}</button>`;
function topbar(title) {
  return `<div class="topbar">${I('o_logo', 'logo')}<span class="brand">${title || '핀구'}</span><span class="sp"></span>
    <span class="datechip" data-act="timeSheet"><i>⏱</i><i>${md(ME.family.gameDate)} (${dw(ME.family.gameDate)})</i></span>
    <button class="ibtn ${ME.unread ? 'ringing' : ''}" data-go="noti">${SV.bell}${ME.unread ? `<span class="badge">${ME.unread > 9 ? '9+' : ME.unread}</span>` : ''}</button></div>`;
}
const bar = (pct, color, cls = '') => `<div class="bar ${cls}"><i data-w="${Math.min(100, Math.max(0, pct))}" style="${color ? 'background:' + color : ''}"></i></div>`;
const say = (t, p = 'p_main', st = '') => `<div class="row" style="align-items:flex-end;gap:10px;${st}">${I(p, 'bob', 'width:64px;flex:none')}<div class="say grow">${t}</div></div>`;
const empty = (t, img = 'p_think') => `<div class="empty">${I(img)}${t}</div>`;
const stg = (items) => items.map((h, i) => h.replace(/^<(\w+)/, `<$1 style="--i:${i}"`)).join('');
const statusLabel = { requested: '승인 대기', rejected: '거절됨', ready: '시작 전', active: '진행중', success: '성공!', fail: '기간 종료', abandoned: '그만둠', purchased: '구매 완료' };
const amtCount = (n, from = 0) => `<span data-count="${n}" data-from="${from}">${won(from)}</span>`;

function donut(parts, size = 170, sw = 28, center = '') {
  const r = (size - sw) / 2, C = 2 * Math.PI * r, tot = parts.reduce((a, b) => a + b.v, 0) || 1; let off = 0;
  return `<div style="position:relative;width:${size}px;height:${size}px;margin:0 auto"><svg class="donut" width="${size}" height="${size}" style="transform:rotate(-90deg)"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--g100)" stroke-width="${sw}"/>${parts.map((p) => { const l = p.v / tot * C; const s = `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${p.c}" stroke-width="${sw}" stroke-dasharray="0 ${C}" data-dash="${Math.max(0, l - 2)} ${C - l + 2}" stroke-dashoffset="${-off}"/>`; off += l; return s; }).join('')}</svg><div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center">${center}</div></div>`;
}
function jar(pct, icon) {
  const ty = 100 - Math.min(100, pct);
  const wave = (cls, c) => `<path class="${cls}" fill="${c}" d="M0 8 Q15 0 30 8 T60 8 T90 8 T120 8 T150 8 T180 8 T210 8 T240 8 T270 8 T300 8 V260 H0Z"/>`;
  return `<div class="jar">${I('o_piggycoin', 'pig')}
    <svg viewBox="0 0 180 210"><defs><clipPath id="jc"><path d="M40 30 h100 a12 12 0 0 1 12 12 v6 a30 30 0 0 1 14 26 v104 a26 26 0 0 1 -26 26 h-100 a26 26 0 0 1 -26 -26 v-104 a30 30 0 0 1 14 -26 v-6 a12 12 0 0 1 12 -12z"/></clipPath></defs>
      <path d="M40 30 h100 a12 12 0 0 1 12 12 v6 a30 30 0 0 1 14 26 v104 a26 26 0 0 1 -26 26 h-100 a26 26 0 0 1 -26 -26 v-104 a30 30 0 0 1 14 -26 v-6 a12 12 0 0 1 12 -12z" fill="#EEF5FF" stroke="#BFD8FF" stroke-width="3"/>
      <g clip-path="url(#jc)"><g class="wave" style="transform:translateY(212px)" data-typx="${24 + ty * 1.76}">${wave('wv2', '#9CC7FF')}${wave('wv', '#348BFF')}</g></g>
      <path d="M50 70 q-4 40 0 90" stroke="rgba(255,255,255,.7)" stroke-width="6" stroke-linecap="round" fill="none"/></svg>
    <div class="pct"><span><span data-count="${Math.round(pct)}">0</span>%</span></div></div>`;
}

/* ───────── 오버레이 ───────── */
function sheet(inner, o = {}) {
  closeSheet(true);
  const ov = document.createElement('div');
  ov.className = 'ov' + (o.center ? ' center' : '');
  ov.innerHTML = `<div class="sheet">${o.center ? '' : '<div class="grab"></div>'}${inner}</div>`;
  ov.addEventListener('click', (e) => { if (e.target === ov && !o.lock) closeSheet(); });
  SCR.appendChild(ov);
  animIn(ov);
  o.mount?.(ov);
  return ov;
}
function closeSheet(now) {
  $$('.ov', SCR).forEach((ov) => {
    if (now) return ov.remove();
    ov.classList.add('bye'); setTimeout(() => ov.remove(), 250);
  });
}
let toastT;
function toast(msg, img) {
  $$('.toast', SCR).forEach((t) => t.remove());
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `${img ? I(img, '', 'width:26px;height:26px;object-fit:contain') : ''}<span>${esc(msg)}</span>`;
  SCR.appendChild(t);
  clearTimeout(toastT);
  toastT = setTimeout(() => { t.classList.add('bye'); setTimeout(() => t.remove(), 300); }, 2200);
}
function confirmBox(title, sub, okLabel = '확인', img = 'p_think') {
  return new Promise((res) => {
    const ov = sheet(`<div class="center">${I(img, 'pop', 'width:110px;margin:0 auto')}<div class="h3 mt12">${title}</div><div class="sub mt8">${sub || ''}</div>
      <div class="btns mt20"><button class="btn gray" data-c="0">취소</button><button class="btn" data-c="1">${okLabel}</button></div></div>`, { center: true });
    ov.addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) { closeSheet(); res(b.dataset.c === '1'); } });
  });
}

/* ───────── 모션 ───────── */
function fxLayer() { let f = $('.fx', SCR); if (!f) { f = document.createElement('div'); f.className = 'fx'; SCR.appendChild(f); } return f; }
function rel(el) {
  const s = SCR.getBoundingClientRect(), r = el.getBoundingClientRect();
  return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 };
}
function countUp(el, to, from = 0, dur = 900) {
  const t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = won(from + (to - from) * e);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function ripple(el, e) {
  const r = el.getBoundingClientRect(), d = Math.max(r.width, r.height);
  const s = document.createElement('span');
  s.className = 'ripple';
  s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.appendChild(s); setTimeout(() => s.remove(), 600);
}
function confetti(n = 70) {
  const f = fxLayer(), C = ['#348BFF', '#FFF061', '#FFA6FF', '#FF7A5A', '#BA67EC', '#52C17F', '#FFC21A'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i');
    c.className = 'conf';
    const dur = 1.6 + Math.random() * 1.6;
    c.style.cssText = `left:${Math.random() * 100}%;background:${C[i % C.length]};--dx:${(Math.random() - .5) * 160}px;--r:${(Math.random() - .5) * 1080}deg;animation-duration:${dur}s;animation-delay:${Math.random() * .35}s;${Math.random() > .5 ? 'border-radius:50%;width:10px;height:10px' : ''}`;
    f.appendChild(c); setTimeout(() => c.remove(), (dur + .5) * 1000);
  }
}
function sparks(x, y, n = 14, colors = ['#FFC21A', '#348BFF', '#FF7A5A', '#52C17F']) {
  const f = fxLayer();
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i'); s.className = 'spark';
    const a = (i / n) * Math.PI * 2, d = 40 + Math.random() * 40;
    s.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px`;
    f.appendChild(s); setTimeout(() => s.remove(), 800);
  }
}
function floatText(x, y, txt, color) {
  const t = document.createElement('div'); t.className = 'floatxt';
  t.style.cssText = `left:${x}px;top:${y}px;${color ? 'color:' + color : ''}`;
  t.textContent = txt; fxLayer().appendChild(t); setTimeout(() => t.remove(), 1400);
}
function coinFly(from, to, n = 8) {
  return new Promise((res) => {
    const f = fxLayer();
    const a = from.x !== undefined ? from : rel(from), b = to.x !== undefined ? to : rel(to);
    let left = n;
    for (let i = 0; i < n; i++) {
      const c = document.createElement('div'); c.className = 'coinfx';
      const sx = a.x + (Math.random() - .5) * 60, sy = a.y + (Math.random() - .5) * 30;
      c.style.cssText = `left:${sx - 14}px;top:${sy - 14}px;opacity:0`;
      f.appendChild(c);
      const mx = (sx + b.x) / 2 + (Math.random() - .5) * 120, my = Math.min(sy, b.y) - 80 - Math.random() * 80;
      c.animate([
        { transform: 'translate(0,0) scale(.3)', opacity: 0 },
        { transform: `translate(${(mx - sx) * .5}px,${(my - sy) * .7}px) scale(1.1)`, opacity: 1, offset: .35 },
        { transform: `translate(${b.x - sx}px,${b.y - sy}px) scale(.55)`, opacity: .9 },
      ], { duration: 750 + Math.random() * 250, delay: i * 70, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' })
        .onfinish = () => { c.remove(); if (--left === 0) { sparks(b.x, b.y, 10); res(); } };
    }
  });
}
function celebrate({ img = 'p_party', title, sub = '', btn = '좋아요!', lv, confettiN = 90 }) {
  return new Promise((res) => {
    const c = document.createElement('div'); c.className = 'cele';
    c.innerHTML = `<div class="rays"></div><div class="box">${lv ? `<div class="lvbadge"><span><small>Lv.</small>${lv}</span></div>` : I(img, 'hero')}
      <div class="big mt16">${title}</div><div class="sm">${sub}</div><button class="btn shine">${btn}</button></div>`;
    SCR.appendChild(c);
    confetti(confettiN); haptic([20, 40, 20]);
    $('button', c).onclick = () => { c.style.animation = 'fade .25s reverse forwards'; setTimeout(() => { c.remove(); res(); }, 250); };
  });
}
async function gotExp(r, anchor) {
  const e = r?.exp ?? r;
  if (!e || !e.exp) return;
  const p = anchor ? rel(anchor) : { x: SCR.clientWidth / 2, y: SCR.clientHeight * .4 };
  floatText(p.x, p.y - 20, `+${e.exp} EXP`);
  sparks(p.x, p.y, 12);
  if (e.levelUp) {
    await sleep(700);
    await celebrate({ lv: e.level, title: `레벨 업! Lv.${e.level}`, sub: e.unlocked?.length ? `새 아이템이 열렸어요: <b>${e.unlocked.map((u) => esc(u.name)).join(', ')}</b>` : '꾸준히 성장하고 있어요!' });
  }
}
function typeWriter(el) {
  const full = el.dataset.text || el.textContent; el.dataset.text = full; el.textContent = '';
  let i = 0;
  const t = setInterval(() => { el.textContent = full.slice(0, ++i); if (i >= full.length) { clearInterval(t); el.classList.add('end'); } }, 28);
}
function numpadSheet({ title, sub = '', max = 1e7, quick = [1000, 5000, 10000], ok = '확인', initial = 0, img }) {
  return new Promise((res) => {
    let v = String(initial || '');
    const ov = sheet(`${img ? I(img, 'pop', 'width:80px;margin:0 auto 6px') : ''}<div class="h3 center">${title}</div><div class="sub center mt4">${sub}</div>
      <div class="amtbig mt16" id="np-v"></div><div class="cap center" id="np-e" style="color:var(--red);min-height:16px"></div>
      <div class="amt-q">${quick.map((q) => `<button data-q="${q}">+${won(q)}</button>`).join('')}<button data-q="max">최대</button></div>
      <div class="numpad mt12" style="margin:12px -20px 0;padding-bottom:6px">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '00', 0, '←'].map((k) => `<button data-k="${k}">${k}</button>`).join('')}</div>
      <button class="btn mt12" id="np-ok">${ok}</button>`);
    const show = () => {
      const n = +v || 0;
      $('#np-v', ov).innerHTML = n ? `${won(n)}<small style="font-size:22px">원</small>` : '<span style="color:var(--g300)">0원</span>';
      $('#np-e', ov).textContent = n > max ? `최대 ${won(max)}원까지 가능해요` : '';
      $('#np-ok', ov).disabled = !n || n > max;
      $('#np-v', ov).classList.remove('bump'); void $('#np-v', ov).offsetWidth; $('#np-v', ov).classList.add('bump');
    };
    show();
    ov.addEventListener('click', (e) => {
      const k = e.target.closest('[data-k]'), q = e.target.closest('[data-q]');
      if (k) { haptic(5); const x = k.dataset.k; v = x === '←' ? v.slice(0, -1) : (v + x).replace(/^0+/, '').slice(0, 8); show(); }
      if (q) { v = String(q.dataset.q === 'max' ? max : Math.min(max, (+v || 0) + +q.dataset.q)); show(); }
      if (e.target.closest('#np-ok')) { closeSheet(); res(+v); }
    });
    ov.addEventListener('click', (e) => { if (e.target === ov) res(0); });
  });
}
