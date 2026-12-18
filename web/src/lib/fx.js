// 모션 FX — 파티클/코인/스탬프 (앱 루트 #app 기준 좌표)
import { A, haptic, won } from './core';

export const root = () => document.getElementById('app');
export function fxLayer() {
  const r = root(); let f = r.querySelector(':scope > .fx');
  if (!f) { f = document.createElement('div'); f.className = 'fx'; r.appendChild(f); }
  return f;
}
export function rel(el) {
  if (!el) return center();
  const s = root().getBoundingClientRect(), r = el.getBoundingClientRect();
  return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 };
}
export const center = (ky = 0.4) => { const r = root(); return { x: r.clientWidth / 2, y: r.clientHeight * ky }; };
export const $ = (s) => root()?.querySelector(s);

export function ripple(el, e) {
  const r = el.getBoundingClientRect(), d = Math.max(r.width, r.height);
  const s = document.createElement('span');
  s.className = 'ripple';
  s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.appendChild(s); setTimeout(() => s.remove(), 600);
}
export function confetti(n = 70) {
  const f = fxLayer(), C = ['#348BFF', '#FFF061', '#FFA6FF', '#FF7A5A', '#BA67EC', '#52C17F', '#FFC21A'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i');
    c.className = 'conf';
    const dur = 1.6 + Math.random() * 1.6;
    c.style.cssText = `left:${Math.random() * 100}%;background:${C[i % C.length]};--dx:${(Math.random() - .5) * 160}px;--r:${(Math.random() - .5) * 1080}deg;animation-duration:${dur}s;animation-delay:${Math.random() * .35}s;${Math.random() > .5 ? 'border-radius:50%;width:10px;height:10px' : ''}`;
    f.appendChild(c); setTimeout(() => c.remove(), (dur + .5) * 1000);
  }
}
export function sparks(x, y, n = 14, colors = ['#FFC21A', '#348BFF', '#FF7A5A', '#52C17F']) {
  const f = fxLayer();
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i'); s.className = 'spark';
    const a = (i / n) * Math.PI * 2, d = 40 + Math.random() * 40;
    s.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px`;
    f.appendChild(s); setTimeout(() => s.remove(), 800);
  }
}
export function floatText(x, y, txt, color) {
  const t = document.createElement('div'); t.className = 'floatxt';
  t.style.cssText = `left:${x}px;top:${y}px;${color ? 'color:' + color : ''}`;
  t.textContent = txt; fxLayer().appendChild(t); setTimeout(() => t.remove(), 1400);
}
export function coinFly(from, to, n = 8) {
  return new Promise((res) => {
    const f = fxLayer();
    const a = from?.x !== undefined ? from : rel(from), b = to?.x !== undefined ? to : rel(to);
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
        .onfinish = () => { c.remove(); if (--left === 0) { sparks(b.x, b.y, 10); haptic(12); res(); } };
    }
  });
}
export function stamp(ok, ms = 900) {
  const s = document.createElement('div'); s.className = 'stamp ' + (ok ? 'o' : 'x'); s.textContent = ok ? 'O' : 'X';
  root().appendChild(s); haptic(ok ? [20, 40, 20] : [40, 30, 40]);
  setTimeout(() => s.remove(), ms);
}
export function flyImg(img, from, opts = {}) {
  const r = root(), fly = document.createElement('img'); fly.src = A(img);
  fly.style.cssText = `position:absolute;width:90px;left:${from.x - 45}px;top:${from.y - 45}px;z-index:130`;
  fxLayer().appendChild(fly);
  fly.animate([{ transform: 'scale(1)' }, { transform: 'translateY(-40px) scale(1.2) rotate(-10deg)', offset: .3 }, { transform: `translate(${r.clientWidth - from.x - 60}px,${-from.y + 40}px) scale(.15)`, opacity: .3 }], { duration: 800, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards', ...opts }).onfinish = () => fly.remove();
}
export function flyEmoji(emoji, p) {
  const isImg = /^[a-z]+_/.test(emoji), fly = document.createElement(isImg ? 'img' : 'div');
  if (isImg) { fly.src = A(emoji); fly.style.width = '64px'; } else fly.textContent = emoji;
  fly.style.cssText += `;position:absolute;left:${p.x}px;top:${p.y}px;font-size:44px;z-index:130`;
  fxLayer().appendChild(fly);
  fly.animate([{ transform: 'translate(-50%,-50%) scale(.5)' }, { transform: 'translate(-50%,-160px) scale(1.3) rotate(-15deg)', offset: .5 }, { transform: 'translate(-50%,-420px) scale(.4) rotate(20deg)', opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' }).onfinish = () => fly.remove();
}
/* ── 달성 이펙트 ── */
export const STICKERS = ['r_sparkle', 'r_heart', 'r_trophy', 'r_medal', 'r_crown', 'r_gift', 'r_fire', 'r_rocket', 'r_lvup', 'e_love', 'e_wow', 'e_party', 'e_cool'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];

/* 스티커가 한 점에서 팡! 터져 흩어짐 */
export function stickerBurst(at, imgs = STICKERS, n = 9) {
  const p = at?.x !== undefined ? at : rel(at), f = fxLayer();
  for (let i = 0; i < n; i++) {
    const s = document.createElement('img'); s.src = A(Array.isArray(imgs) ? imgs[i % imgs.length] : imgs); s.className = 'stk';
    const sz = 34 + Math.random() * 26, a = (i / n) * Math.PI * 2 + Math.random() * .5, d = 80 + Math.random() * 70;
    s.style.cssText = `left:${p.x - sz / 2}px;top:${p.y - sz / 2}px;width:${sz}px`;
    f.appendChild(s);
    s.animate([
      { transform: 'translate(0,0) scale(.2) rotate(0)', opacity: 0 },
      { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(1.15) rotate(${(Math.random() - .5) * 40}deg)`, opacity: 1, offset: .35 },
      { transform: `translate(${Math.cos(a) * d * 1.1}px,${Math.sin(a) * d * 1.1 + 70}px) scale(.8) rotate(${(Math.random() - .5) * 90}deg)`, opacity: 0 },
    ], { duration: 1300 + Math.random() * 300, delay: i * 25, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }).onfinish = () => s.remove();
  }
  sparks(p.x, p.y, 16, ['#FFF061', '#FFA6FF', '#348BFF', '#BA67EC']);
}
/* 위에서 별/하트가 사르르 내려옴 */
export function starRain(n = 18, imgs = ['r_sparkle', 'o_star', 'r_heart']) {
  const f = fxLayer(), W = root().clientWidth, H = root().clientHeight;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('img'); s.src = A(pick(imgs)); s.className = 'stk';
    const sz = 18 + Math.random() * 22, x = Math.random() * (W - sz);
    s.style.cssText = `left:${x}px;top:${-sz}px;width:${sz}px`;
    f.appendChild(s);
    s.animate([
      { transform: 'translate(0,0) rotate(0)', opacity: 0 },
      { opacity: 1, offset: .1 },
      { transform: `translate(${(Math.random() - .5) * 80}px,${H * (.6 + Math.random() * .4)}px) rotate(${(Math.random() - .5) * 540}deg)`, opacity: 0 },
    ], { duration: 1800 + Math.random() * 1400, delay: Math.random() * 700, easing: 'cubic-bezier(.3,.2,.6,1)', fill: 'forwards' }).onfinish = () => s.remove();
  }
}
/* 하트 뭉게뭉게 */
export function hearts(at, n = 7, img = 'r_heart') {
  const p = at?.x !== undefined ? at : rel(at), f = fxLayer();
  for (let i = 0; i < n; i++) {
    const h = document.createElement('img'); h.src = A(img); h.className = 'stk';
    const sz = 20 + Math.random() * 16;
    h.style.cssText = `left:${p.x - sz / 2}px;top:${p.y - sz / 2}px;width:${sz}px`;
    f.appendChild(h);
    const dx = (Math.random() - .5) * 90;
    h.animate([
      { transform: 'translate(0,0) scale(.3)', opacity: 0 },
      { transform: `translate(${dx * .4}px,-50px) scale(1.1)`, opacity: 1, offset: .3 },
      { transform: `translate(${dx}px,-${140 + Math.random() * 60}px) scale(.7)`, opacity: 0 },
    ], { duration: 1200 + Math.random() * 400, delay: i * 90, easing: 'ease-out', fill: 'forwards' }).onfinish = () => h.remove();
  }
  haptic(10);
}
/* +EXP 콤보 뱃지 */
export function expPop(at, txt = '경험치 +10') {
  const p = at?.x !== undefined ? at : rel(at);
  const b = document.createElement('div'); b.className = 'exppop'; b.innerHTML = `<img src="${A('r_lvup')}"><b></b>`; b.querySelector('b').textContent = txt;
  b.style.cssText = `left:${p.x}px;top:${p.y}px`;
  fxLayer().appendChild(b); setTimeout(() => b.remove(), 1500);
  sparks(p.x, p.y, 10, ['#FFF061', '#FFC21A', '#FF7A5A']);
}
/* 캐릭터가 화면 아래에서 쏙 올라와 인사하고 내려감 */
export function peek(img = 'p_thumb', msg = '') {
  const r = root(), w = document.createElement('div'); w.className = 'peek';
  w.innerHTML = `<img src="${A(img)}">${msg ? '<span></span>' : ''}`;
  if (msg) w.querySelector('span').textContent = msg;
  r.appendChild(w); setTimeout(() => w.remove(), 2300);
}
/* 종합: 달성 축포 */
export function achieve(at, kind = 'win') {
  const p = at?.x !== undefined ? at : at ? rel(at) : center(.45);
  const set = { win: ['r_trophy', 'r_sparkle', 'e_party', 'r_medal'], love: ['r_heart', 'e_love', 'r_sparkle'], money: ['o_coin', 'r_sparkle', 'o_coins', 'e_cool'], lv: ['r_lvup', 'r_crown', 'r_sparkle', 'r_rocket'], fire: ['r_fire', 'r_sparkle', 'e_wow'] }[kind] || STICKERS;
  stickerBurst(p, set, 10);
  setTimeout(() => starRain(14, set.slice(0, 3)), 200);
  haptic([15, 30, 15]);
}
export const bump = (el) => { if (!el) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };
export const shake = (el) => { if (!el) return; el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 480); };
export const fmtMoney = (n) => `${won(n)}원`;
