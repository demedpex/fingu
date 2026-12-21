// A-02 대시보드
import { useEffect, useState } from 'react';
import { A, api, useData, n, p, delta, nav, band, monthLabel, CITY } from '../lib';
import { Card, Kpi, Head, Loading, ErrorBox, useStatFilter, Btn } from '../ui';
import { Line, Donut, Legend, HBars, C } from '../charts';

export function Dashboard() {
  const [f, bar, q] = useStatFilter();
  const [d, err, reload] = useData(() => api('/stats/overview?' + q), [q]);
  const [at, setAt] = useState(new Date());
  useEffect(() => { if (d) setAt(new Date()); }, [d]);
  useEffect(() => { const t = setInterval(() => { if (!document.hidden) reload(); }, 60000); return () => clearInterval(t); }, [reload]);
  const live = <span className="livebar"><i />실시간 · {String(at.getHours()).padStart(2, '0')}:{String(at.getMinutes()).padStart(2, '0')} 갱신</span>;
  return (
    <>
      <Head crumb="홈" title="대시보드" right={<>{live}{bar}</>} />
      {err ? <ErrorBox err={err} retry={reload} /> : !d ? <Loading /> : <Body d={d} days={f.days} />}
    </>
  );
}

function Body({ d, days }) {
  const k = d.kpi;
  const todo = [
    d.todo.review > 0 && { n: d.todo.review, t: '검수를 기다리는 퀴즈판', s: '최고 관리자가 확인 후 발행해요', go: '/admin/sets?tab=review' },
    d.todo.draft > 0 && { n: d.todo.draft, t: '작성 중인 퀴즈판', s: '8칸을 다 채우면 검수 요청할 수 있어요', go: '/admin/sets?tab=draft' },
    d.todo.scheduled > 0 && { n: d.todo.scheduled, t: '발행 예약된 퀴즈판', s: '해당 달이 되면 앱에 보여요', go: '/admin/sets?tab=published' },
    ...d.todo.low.map((x) => ({ n: '!', warn: 1, t: `정답률 ${x.rate}% · ${x.tile}번 문제`, s: `${x.title} — ${x.question.slice(0, 26)}`, go: `/admin/set/${x.set_id}?tile=${x.tile}` })),
  ].filter(Boolean);
  const nw = d.needWant;
  const act = d.daily.map((x) => (x.kids || 0) + (x.parents || 0));
  const last7 = (arr) => arr.slice(-14);
  return (
    <div className="grid dash">
      <div className="kpis span12">
        <Kpi i={0} icon="p_family" color={C.blue} label="전체 회원" value={n(k.users)} unit="명" sub={`아이 ${n(k.kids)} · 보호자 ${n(k.parents)}`} />
        <Kpi i={1} icon="r_fire" color={C.orange} label="오늘 활동한 회원" value={n(k.today)} unit="명" d={delta(k.today, k.yday)} sub="어제보다" spark={last7(act)} />
        <Kpi i={2} icon="o_calendar" color={C.purple} label="주간 활동 (WAU)" value={n(k.wau)} unit="명" d={delta(k.wau, k.wauPrev)} sub="지난주보다" spark={act} />
        <Kpi i={3} icon="r_sparkle" color={C.green} label={`신규 가입 (${days}일)`} value={n(k.newUsers)} unit="명" d={delta(k.newUsers, k.newPrev)} sub="이전 기간보다" spark={d.daily.map((x) => x.nu || 0)} />
        <Kpi i={4} icon="r_heart" color={C.red || C.orange} label="가족 연결률" value={p(k.linkRate)} tip="보호자와 연결된 아이 비율" sub="보호자와 연결된 아이" />
        <Kpi i={5} icon="o_q" color={C.amber} label={`퀴즈 정답률 (${days}일)`} value={p(k.quizRate)} d={delta(k.quizRate, k.quizPrev, '%p')} sub={`${n(k.quizN)}회 풀이`} spark={d.daily.map((x) => x.qa || 0)} />
      </div>
      <Card i={1} t="일간 활동 회원" className="span8" right={<Legend items={[{ label: '아이', color: C.blue }, { label: '보호자', color: C.orange, dash: 1 }]} />}>
        <Line data={d.daily} series={[{ key: 'kids', label: '아이', color: C.blue }, { key: 'parents', label: '보호자', color: C.orange, dash: 1 }]} />
      </Card>
      <Card i={2} t="확인할 일" className="span4">
        {todo.length ? <div className="todo">{todo.map((x, i) => <button key={i} className="ti" style={{ '--i': i }} onClick={() => nav(x.go)}><span className={x.warn ? 'tn warn' : 'tn'}>{x.n}</span><div><b>{x.t}</b><small>{x.s}</small></div></button>)}</div>
          : <div className="todoempty"><img src={A('p_jump')} alt="" />지금은 처리할 일이 없어요</div>}
      </Card>
      <Card i={3} t={<>지금 진행 중인 퀴즈판 {d.live && <span className="livepill">LIVE</span>}</>} className="span5 livecard" right={d.live && <Btn className="sm" onClick={() => nav('/admin/quiz-stats?set=' + d.live.id)}>성과 보기</Btn>}>
        {d.live ? <>
          <div className="lvtitle"><b>{d.live.title}</b><small>{monthLabel(d.live.month)} · {band(d.live.ageBand)} · 참여 {n(d.live.players)}명</small></div>
          <div className="tiles">{d.live.tiles.map((t) => { const r = d.live.players ? Math.round((t.done / d.live.players) * 100) : 0;
            return <div key={t.tile} className="tile" style={{ '--r': r + '%', '--i': t.tile }}><span>{t.tile}</span><b>{CITY[t.tile - 1]}</b><small>{r}%</small></div>; })}</div>
          <div className="cap">도시별 도달률 (참여한 아이 중 그 칸을 푼 비율)</div>
        </> : <div className="cempty">발행된 퀴즈판이 없어요</div>}
      </Card>
      <Card i={4} t={`용돈기입장 (${days}일)`} className="span3" right={<small className="mute">기록 {n(d.ledger.n)}건 · {n(d.ledger.kids)}명</small>}>
        <Donut parts={[{ k: '꼭 필요해서 쓴 것', v: nw.need, color: C.green }, { k: '갖고 싶어서 쓴 것', v: nw.want, color: C.amber }]} size={130} center={n(nw.need + nw.want) + '건'} />
        <div className="cap">아이가 직접 적은 '썼어요' 기록 기준 · 기록한 아이 {p(d.ledger.kidRate)}</div>
      </Card>
      <Card i={5} t="모으기 · 핀구탐정" className="span4">
        <HBars data={[
          { k: '모으기 성공률', v: d.goalRate, sub: `${n(d.goalsDone)}건 중` },
          { k: '탐정 허락률', v: d.detective.allowRate, sub: '보호자 허락' },
          { k: '예측 적중률', v: d.detective.hitRate, sub: `${n(d.detective.judged)}건 중` },
        ]} max={100} colorOf={(x) => (x.k.includes('모으기') ? C.green : x.k.includes('허락') ? C.purple : C.orange)} />
      </Card>
    </div>
  );
}
