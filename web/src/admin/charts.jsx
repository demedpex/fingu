// 가벼운 SVG 차트 (라이브러리 없이)
import { useState, useId } from 'react';
import { md, n } from './lib';

export const C = { blue: '#348BFF', orange: '#FF7A5A', green: '#3DBE7A', amber: '#FFB020', red: '#F04452', purple: '#A35BE0', teal: '#22B5B5', gray: '#B0B8C1' };

/* 꺾은선 (여러 줄) — series: [{key,label,color,dash}] */
// 부드러운 곡선 경로 (monotone 비슷하게)
function curve(pts) {
  if (pts.length < 2) return pts.length ? `M${pts[0][0]},${pts[0][1]}` : '';
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i - 1] || pts[i], [x1, y1] = pts[i], [x2, y2] = pts[i + 1], [x3, y3] = pts[i + 2] || pts[i + 1];
    const t = 0.18;
    let c1y = y1 + (y2 - y0) * t, c2y = y2 - (y3 - y1) * t;
    const lo = Math.min(y1, y2), hi = Math.max(y1, y2);
    c1y = Math.min(hi, Math.max(lo, c1y)); c2y = Math.min(hi, Math.max(lo, c2y));
    d += ` C${x1 + (x2 - x0) * t},${c1y} ${x2 - (x3 - x1) * t},${c2y} ${x2},${y2}`;
  }
  return d;
}

/* 꺾은선 (여러 줄) — series: [{key,label,color,dash}] · 왼쪽부터 그려지며 나타나요 */
export function Line({ data, series, h = 220, x = 'd' }) {
  const [hi, setHi] = useState(null);
  const uid = useId().replace(/:/g, '');
  if (!data?.length) return <Empty h={h} />;
  const W = 640, P = { l: 36, r: 14, t: 14, b: 26 };
  const max = Math.max(1, ...data.flatMap((d) => series.map((s) => d[s.key] || 0)));
  const nice = Math.ceil(max / 4) * 4 || 4;
  const X = (i) => P.l + (data.length === 1 ? (W - P.l - P.r) / 2 : (i * (W - P.l - P.r)) / (data.length - 1));
  const Y = (v) => P.t + (h - P.t - P.b) * (1 - v / nice);
  const step = Math.ceil(data.length / 8);
  const last = data.length - 1;
  return (
    <div className="chart" onMouseLeave={() => setHi(null)}>
      <svg viewBox={`0 0 ${W} ${h}`} preserveAspectRatio="none" style={{ height: h }}>
        <defs>
          <clipPath id={'cl' + uid}><rect x="0" y="0" width="0" height={h}><animate attributeName="width" from="0" to={W} dur="1.3s" begin="0.15s" fill="freeze" calcMode="spline" keySplines="0.22 1 0.36 1" keyTimes="0;1" /></rect></clipPath>
          {series.map((s) => <linearGradient key={s.key} id={`g${uid}${s.key}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s.color} stopOpacity=".22" /><stop offset="1" stopColor={s.color} stopOpacity="0" /></linearGradient>)}
        </defs>
        {[0, 1, 2, 3, 4].map((k) => <g key={k}><line x1={P.l} x2={W - P.r} y1={Y((nice * k) / 4)} y2={Y((nice * k) / 4)} className="grid" /><text x={P.l - 6} y={Y((nice * k) / 4) + 4} className="ax" textAnchor="end">{n((nice * k) / 4)}</text></g>)}
        {data.map((d, i) => i % step === 0 && <text key={i} x={X(i)} y={h - 6} className="ax" textAnchor="middle">{md(d[x])}</text>)}
        <g clipPath={`url(#cl${uid})`}>
          {series.map((s, si) => {
            const pts = data.map((d, i) => [X(i), Y(d[s.key] || 0)]);
            const path = curve(pts);
            return <g key={s.key}>
              {si === 0 && <path d={`${path} L${X(last)},${Y(0)} L${X(0)},${Y(0)} Z`} fill={`url(#g${uid}${s.key})`} />}
              <path d={path} fill="none" stroke={s.color} strokeWidth="2.5" strokeDasharray={s.dash ? '6 5' : undefined} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </g>;
          })}
        </g>
        {hi != null && <line x1={X(hi)} x2={X(hi)} y1={P.t} y2={h - P.b} className="hair" />}
        {data.map((d, i) => <rect key={i} x={X(i) - (W / data.length) / 2} y={0} width={W / data.length} height={h} fill="transparent" onMouseEnter={() => setHi(i)} />)}
      </svg>
      {/* 점은 HTML로 (늘어난 SVG에서도 동그랗게) */}
      {series.map((s, si) => !s.dash && <span key={s.key} className="ldot" style={{ left: `${(X(last) / W) * 100}%`, top: Y(data[last][s.key] || 0), '--c': s.color, animationDelay: `${1.3 + si * 0.1}s` }} />)}
      {hi != null && series.map((s) => <span key={'h' + s.key} className="hdot" style={{ left: `${(X(hi) / W) * 100}%`, top: Y(data[hi][s.key] || 0), '--c': s.color }} />)}
      {hi != null && <div className={'tip' + (X(hi) / W > 0.75 ? ' l' : '')} style={{ left: `${(X(hi) / W) * 100}%` }}><b>{data[hi][x]}</b>{series.map((s) => <div key={s.key}><i style={{ background: s.color }} />{s.label} {n(data[hi][s.key])}</div>)}</div>}
    </div>
  );
}

/* 작은 추세선 (KPI 카드용) */
export function Spark({ data, color = C.blue, h = 34 }) {
  const uid = useId().replace(/:/g, '');
  if (!data?.length || data.every((v) => !v)) return null;
  const W = 120, max = Math.max(1, ...data);
  const pts = data.map((v, i) => [(i * W) / Math.max(1, data.length - 1), h - 3 - ((h - 6) * v) / max]);
  const path = curve(pts);
  return (
    <svg className="spark" viewBox={`0 0 ${W} ${h}`} preserveAspectRatio="none">
      <defs><linearGradient id={'s' + uid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".25" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <path d={`${path} L${W},${h} L0,${h} Z`} fill={`url(#s${uid})`} className="sa" />
      <path d={path} fill="none" stroke={color} strokeWidth="2" pathLength="1" className="sl" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* 세로 막대 */
export function Bars({ data, h = 200, color = C.blue, label = (d) => d.k, value = (d) => d.n, fmt = n, colorOf }) {
  if (!data?.length) return <Empty h={h} />;
  const max = Math.max(1, ...data.map(value));
  return (
    <div className="bars" style={{ height: h }}>
      {data.map((d, i) => (
        <div key={i} className="bar" style={{ '--i': i }}>
          <span className="bv">{fmt(value(d))}</span>
          <i style={{ height: `${(value(d) / max) * 100}%`, background: colorOf ? colorOf(d, i) : color }} />
          <span className="bl">{label(d)}</span>
        </div>
      ))}
    </div>
  );
}

/* 가로 막대 (비율) */
export function HBars({ data, color = C.blue, max, fmt = (v) => v + '%', colorOf }) {
  if (!data?.length) return <Empty h={80} />;
  const m = max ?? Math.max(1, ...data.map((d) => d.v || 0));
  return (
    <div className="hbars">
      {data.map((d, i) => (
        <div key={i} className="hb" style={{ '--i': i }}>
          <span className="hl" title={d.k}>{d.k}</span>
          <span className="ht"><i style={{ width: `${Math.min(100, ((d.v || 0) / m) * 100)}%`, background: colorOf ? colorOf(d) : color }} /></span>
          <b>{d.v == null ? '-' : fmt(d.v)}</b>
          {d.sub && <small>{d.sub}</small>}
        </div>
      ))}
    </div>
  );
}

/* 도넛 */
export function Donut({ parts, size = 150, center }) {
  const tot = parts.reduce((s, x) => s + (x.v || 0), 0);
  const R = 54, L = 2 * Math.PI * R;
  const uid = useId().replace(/:/g, '');
  let acc = 0;
  return (
    <div className="donut">
      <svg viewBox="0 0 140 140" width={size} height={size}>
        <defs><mask id={'m' + uid}><circle cx="70" cy="70" r={R} fill="none" stroke="#fff" strokeWidth="22" strokeDasharray={`${L} ${L}`} strokeDashoffset={L} transform="rotate(-90 70 70)">
          <animate attributeName="stroke-dashoffset" from={L} to="0" dur="1.2s" begin="0.2s" fill="freeze" calcMode="spline" keySplines="0.22 1 0.36 1" keyTimes="0;1" /></circle></mask></defs>
        <circle cx="70" cy="70" r={R} fill="none" stroke="#EEF1F4" strokeWidth="20" />
        <g mask={`url(#m${uid})`}>{tot > 0 && parts.map((x, i) => {
          const len = (x.v / tot) * L, el = <circle key={i} cx="70" cy="70" r={R} fill="none" stroke={x.color} strokeWidth="20" strokeDasharray={`${Math.max(0, len - (parts.filter((p) => p.v).length > 1 ? 1.5 : 0))} ${L - len + (parts.filter((p) => p.v).length > 1 ? 1.5 : 0)}`} strokeLinecap="butt" strokeDashoffset={-acc} transform="rotate(-90 70 70)" />;
          acc += len; return el;
        })}</g>
        {center && <text x="70" y="76" textAnchor="middle" className="dc">{center}</text>}
      </svg>
      <div className="dl">{parts.map((x, i) => <div key={i} style={{ '--i': i }}><i style={{ background: x.color }} />{x.k} <b>{tot ? Math.round((x.v / tot) * 100) : 0}%</b> <small>{n(x.v)}</small></div>)}</div>
    </div>
  );
}

/* 퍼널 */
export function Funnel({ steps }) {
  const top = steps[0]?.v || 0;
  return (
    <div className="funnel">
      {steps.map((s, i) => {
        const r = top ? Math.round((s.v / top) * 100) : 0;
        return <div key={i} className="fs" style={{ '--i': i }}><span className="fl">{s.k}</span><span className="ft"><i style={{ width: r + '%' }} /></span><b>{r}%</b><small>{n(s.v)}명</small></div>;
      })}
    </div>
  );
}

/* 재방문 표 (코호트) */
export function Cohort({ rows }) {
  if (!rows?.length) return <Empty h={80} />;
  const K = Math.max(...rows.map((r) => r.ret.length), 1);
  return (
    <table className="coh">
      <thead><tr><th>가입 주</th><th>인원</th>{Array.from({ length: K }, (_, k) => <th key={k}>{k ? `${k}주 뒤` : '가입 주'}</th>)}</tr></thead>
      <tbody>{rows.map((r) => <tr key={r.wk}><td>{md(r.wk)} 주</td><td>{n(r.size)}</td>
        {Array.from({ length: K }, (_, k) => { const v = r.ret[k], pc = r.size && v != null ? Math.round((v / r.size) * 100) : null;
          return <td key={k} style={pc != null ? { background: `rgba(52,139,255,${0.08 + (pc / 100) * 0.8})`, color: pc > 55 ? '#fff' : undefined } : undefined}>{pc != null ? pc + '%' : ''}</td>; })}</tr>)}</tbody>
    </table>
  );
}

export const Empty = ({ h = 120, t = '아직 데이터가 없어요' }) => <div className="cempty" style={{ height: h }}>{t}</div>;
export const Legend = ({ items }) => <div className="legend">{items.map((x) => <span key={x.label}><i style={{ background: x.color, ...(x.dash ? { height: 2 } : {}) }} />{x.label}</span>)}</div>;
