// 관리자 공통 UI 조각
import { useEffect, useRef, useState } from 'react';
import { bindToast, cx, STATUS, statFilter, setStatFilter, A } from './lib';
import { Spark } from './charts';

export const Card = ({ t, right, children, className, pad = true, i }) => (
  <section className={cx('card', className)} style={i != null ? { '--i': i } : undefined}>
    {(t || right) && <header><h3>{t}</h3>{right}</header>}
    <div className={pad ? 'cb' : ''}>{children}</div>
  </section>
);
/* 숫자가 0부터 차오르는 효과 — "1,234" "88.9%" 같은 문자열도 그대로 */
export function CountUp({ value, dur = 1100 }) {
  const str = String(value ?? '');
  const m = str.match(/^([^\d-]*)(-?[\d,]*\.?\d+)(.*)$/);
  const target = m ? parseFloat(m[2].replace(/,/g, '')) : null;
  const dec = m && m[2].includes('.') ? m[2].split('.')[1].length : 0;
  const [v, setV] = useState(target == null ? null : 0);
  const from = useRef(0);
  useEffect(() => {
    if (target == null) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setV(target); return; }
    const start = performance.now(), a = from.current;
    let raf;
    const tick = (t) => {
      const k = Math.min(1, (t - start) / dur), e = 1 - Math.pow(1 - k, 4);
      setV(a + (target - a) * e);
      if (k < 1) raf = requestAnimationFrame(tick); else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]); // eslint-disable-line
  if (target == null) return str;
  return m[1] + v.toLocaleString('ko-KR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + m[3];
}

export const Kpi = ({ label, value, unit, d, sub, tip, icon, spark, color, i = 0 }) => (
  <div className={cx('kpi', spark && 'hasspark')} title={tip} style={{ '--i': i, '--kc': color }}>
    <span className="kl">{icon && <img src={A(icon)} alt="" />}{label}</span>
    <b><CountUp value={value} /><small>{unit}</small></b>
    {d ? <em className={d.up ? 'up' : 'down'}>{d.text}{sub ? ' ' + sub : ''}</em> : sub ? <em className="mute">{sub}</em> : <em>&nbsp;</em>}
    {spark && <Spark data={spark} color={color} />}
  </div>
);
export const Status = ({ s, month }) => {
  const now = new Date(), cur = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [t, c] = s === 'published' && month > cur ? ['예약', 'blue'] : STATUS[s] || [s, 'gray'];
  return <span className={'pill ' + c}>{t}</span>;
};
export const Btn = ({ kind = 'line', className, ...r }) => <button className={cx('btn', kind, className)} {...r} />;
export const Seg = ({ value, onChange, items }) => (
  <div className="seg">{items.map(([v, t]) => <button key={v} type="button" className={cx(value === v && 'on')} onClick={() => onChange(v)}>{t}</button>)}</div>
);
export const Field = ({ label, hint, children, err }) => (
  <label className="field"><span className="fl">{label}{hint && <small>{hint}</small>}</span>{children}{err && <span className="ferr">{err}</span>}</label>
);
export const Loading = () => <div className="loading"><i /><i /><i /></div>;
export const ErrorBox = ({ err, retry }) => <div className="errbox">{err?.message || '불러오지 못했어요'}{retry && <button className="btn line sm" onClick={retry}>다시 시도</button>}</div>;

/* 모달: 확인 / 입력 */
let modalSet = null;
export function ask(opts) { return new Promise((res) => modalSet?.({ ...opts, res })); }
export function ModalHost() {
  const [m, setM] = useState(null);
  const [v, setV] = useState('');
  useEffect(() => { modalSet = (o) => { setV(o.value || ''); setM(o); }; }, []);
  useEffect(() => {
    if (!m) return;
    const k = (e) => { if (e.key === 'Escape') close(null); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [m]);
  if (!m) return null;
  const close = (r) => { m.res(r); setM(null); };
  const ok = () => { if (m.input && m.required && !v.trim()) return; close(m.input ? v.trim() : true); };
  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && close(null)}>
      <div className="mbox">
        <h3>{m.title}</h3>
        {m.body && <div className="mbody">{m.body}</div>}
        {m.input && <textarea autoFocus value={v} maxLength={200} placeholder={m.placeholder} onChange={(e) => setV(e.target.value)} />}
        <div className="mact">
          {!m.alert && <Btn onClick={() => close(null)}>취소</Btn>}
          <Btn kind={m.danger ? 'danger' : 'primary'} onClick={ok} disabled={m.input && m.required && !v.trim()}>{m.ok || '확인'}</Btn>
        </div>
      </div>
    </div>
  );
}

export function ToastHost() {
  const [t, setT] = useState(null);
  useEffect(() => { bindToast(setT); }, []);
  useEffect(() => { if (!t) return; const h = setTimeout(() => setT(null), 2600); return () => clearTimeout(h); }, [t]);
  return t ? <div key={t.id} className={cx('toast', t.kind)}>{t.msg}</div> : null;
}

export const Head = ({ crumb, title, sub, right }) => (
  <div className="head">
    <div>{crumb && <div className="crumb">{crumb}</div>}<h1>{title}{sub && <small>{sub}</small>}</h1></div>
    {right && <div className="hact">{right}</div>}
  </div>
);

/* 통계 공통 필터: 기간 + 체험 가족 제외 */
export function useStatFilter() {
  const [f, setF] = useState(statFilter());
  const set = (v) => setF(setStatFilter(v));
  const bar = (
    <div className="sfbar">
      <select value={f.days} onChange={(e) => set({ days: +e.target.value })}>{[7, 14, 30, 90].map((d) => <option key={d} value={d}>최근 {d}일</option>)}</select>
      <label className="chk"><input type="checkbox" checked={f.demo === '1'} onChange={(e) => set({ demo: e.target.checked ? '1' : '0' })} />체험 가족 제외</label>
    </div>
  );
  return [f, bar, `days=${f.days}&demo=${f.demo}`];
}
