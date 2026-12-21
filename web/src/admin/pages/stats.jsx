// A-08 퀴즈 성과 · A-09 회원 통계 · A-10 학습·행동 통계
import { api, useData, nav, n, p, band, BANDS, monthLabel, KIND, CITY, cx } from '../lib';
import { Card, Head, Loading, ErrorBox, Kpi, Btn, useStatFilter, Status } from '../ui';
import { Line, Bars, HBars, Donut, Funnel, Cohort, Empty, Legend, C } from '../charts';

const rateColor = (v) => (v == null ? C.gray : v < 50 ? C.red : v < 70 ? C.amber : C.green);

/* ───────── 퀴즈 성과 ───────── */
export function QuizStats({ qs }) {
  const [f, bar, q] = useStatFilter();
  const sid = qs.get('set') || '';
  const [d, err, reload] = useData(() => api(`/stats/quiz?${q}${sid ? '&set=' + sid : ''}`), [q, sid]);
  if (err) return <ErrorBox err={err} retry={reload} />;
  const sel = d && (
    <select value={d.set?.id || ''} onChange={(e) => nav('/admin/quiz-stats?set=' + e.target.value, true)}>
      {d.sets.map((s) => <option key={s.id} value={s.id}>{s.title} · {monthLabel(s.month)} · {band(s.age_band)}{s.status === 'archived' ? ' (보관)' : ''}</option>)}
    </select>
  );
  const head = <Head crumb="통계 › 퀴즈 성과" title="퀴즈 성과" right={<>{sel}{bar}</>} />;
  if (!d) return <>{head}<Loading /></>;
  if (!d.set) return <>{head}<Card><Empty t="발행된 퀴즈판이 없어요" /></Card></>;
  const s = d.sum, t = d.tiles;
  const label = (x, a) => (x.kind === 'choice' ? (x.options?.[+a] ?? a) : x.kind === 'ox' ? a : a);
  const csv = () => {
    const rows = [['칸', '도시', '주제', '유형', '문제', '도달', '첫 시도 정답률', '힌트 뒤 정답률', '많이 고른 오답']];
    t.forEach((x) => rows.push([x.tile, CITY[x.tile - 1], x.category, KIND[x.kind], x.question, x.reached, x.firstRate ?? '', x.hintRate ?? '', x.wrong.map((w) => `${label(x, w.answer)}(${w.n})`).join(' / ')]));
    const body = '\ufeff' + rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/csv' })); a.download = `퀴즈성과_${d.set.month}_${d.set.id}.csv`; a.click();
  };
  return (
    <>
      {head}
      <div className="kpis">
        <Kpi label="참여한 아이" value={n(s.players)} unit="명" />
        <Kpi label="8칸 완주" value={n(s.done)} unit="명" sub={s.doneRate != null ? `완주율 ${s.doneRate}%` : ''} />
        <Kpi label="첫 시도 정답률" value={s.firstRate ?? '-'} unit={s.firstRate != null ? '%' : ''} sub="서술형 제외" />
        <Kpi label="힌트 뒤 정답률" value={s.hintRate ?? '-'} unit={s.hintRate != null ? '%' : ''} sub={`힌트 본 ${n(s.hintN)}번`} tip="처음 틀리고 힌트를 본 뒤 다시 풀었을 때" />
      </div>
      <div className="grid">
        <Card t="도시별 도달 인원" className="span7" right={<small className="mute">몇 명이 그 칸까지 풀었는지</small>}>
          <Bars data={t} label={(x) => `${x.tile} ${CITY[x.tile - 1]}`} value={(x) => x.reached} fmt={(v) => v + '명'} />
        </Card>
        <Card t="주제별 첫 시도 정답률" className="span5">
          <HBars data={d.cats.map((c) => ({ k: c.category === 'BONUS' ? '보너스' : c.category, v: c.rate, sub: n(c.n) + '번' }))} max={100} colorOf={(x) => rateColor(x.v)} />
        </Card>
        <Card t="문제별 결과" className="span12" pad={false} right={<Btn className="sm" onClick={csv}>CSV 내려받기</Btn>}>
          <table className="tbl">
            <thead><tr><th>칸</th><th>문제</th><th>유형</th><th className="r">도달</th><th>첫 시도 정답률</th><th className="r">힌트 뒤</th><th>많이 고른 오답</th><th /></tr></thead>
            <tbody>{t.map((x) => (
              <tr key={x.tile}>
                <td><b>{x.tile}</b> {CITY[x.tile - 1]}</td>
                <td className="qcell"><small>{x.category === 'BONUS' ? '보너스' : x.category}</small>{x.question}</td>
                <td>{KIND[x.kind]}</td>
                <td className="r">{n(x.reached)}</td>
                <td>{x.firstRate == null ? <span className="mute">{x.kind === 'essay' ? '채점 없음' : '-'}</span> : <div className="rbar"><i style={{ width: x.firstRate + '%', background: rateColor(x.firstRate) }} /><b>{x.firstRate}%</b></div>}</td>
                <td className="r">{p(x.hintRate)}</td>
                <td>{x.wrong.length ? x.wrong.map((w, i) => <span key={i} className="wa">{label(x, w.answer)} <small>{w.n}</small></span>) : <span className="mute">-</span>}</td>
                <td className="r"><Btn className="sm" onClick={() => nav(`/admin/set/${d.set.id}?tile=${x.tile}`)}>문제 보기</Btn></td>
              </tr>
            ))}</tbody>
          </table>
        </Card>
        <Card t="날짜별 참여 (최근 30일)" className="span12">
          <Line data={d.daily} series={[{ key: 'n', label: '푼 아이', color: C.blue }]} h={180} />
        </Card>
      </div>
      <div className="note">첫 시도 정답률이 50%보다 낮으면 문제가 너무 어렵거나 헷갈리게 쓰였을 수 있어요. 많이 고른 오답을 보고 보기나 힌트를 고쳐 보세요. 날짜는 실제 날짜 기준이에요.</div>
    </>
  );
}

/* ───────── 회원 통계 ───────── */
export function UserStats() {
  const [f, bar, q] = useStatFilter();
  const [d, err, reload] = useData(() => api('/stats/users?' + q), [q]);
  if (err) return <ErrorBox err={err} retry={reload} />;
  const head = <Head crumb="통계 › 회원" title="회원 통계" right={bar} />;
  if (!d) return <>{head}<Loading /></>;
  const t = d.tot, fu = d.funnel;
  const newK = d.signups.reduce((s, x) => s + x.kids, 0), newP = d.signups.reduce((s, x) => s + x.parents, 0);
  return (
    <>
      {head}
      <div className="kpis">
        <Kpi label="아이" value={n(t.kids)} unit="명" sub={`최근 ${d.days}일 +${n(newK)}`} />
        <Kpi label="보호자" value={n(t.parents)} unit="명" sub={`최근 ${d.days}일 +${n(newP)}`} />
        <Kpi label="가족" value={n(t.families)} unit="곳" />
        <Kpi label="주간 활동 회원" value={n(t.wau)} unit="명" sub={t.kids + t.parents ? `전체의 ${Math.round((t.wau / (t.kids + t.parents)) * 100)}%` : ''} />
      </div>
      <div className="grid">
        <Card t="날짜별 가입" className="span8" right={<Legend items={[{ label: '아이', color: C.blue }, { label: '보호자', color: C.orange, dash: 1 }]} />}>
          <Line data={d.signups} series={[{ key: 'kids', label: '아이', color: C.blue }, { key: 'parents', label: '보호자', color: C.orange, dash: 1 }]} />
        </Card>
        <Card t="아이 나이대" className="span4">
          <Donut parts={[...Object.keys(BANDS), null].map((k, i) => ({ k: k ? BANDS[k] : '모름', v: d.bands.find((b) => b.k === k)?.n || 0, color: [C.blue, C.purple, C.teal, C.gray][i] })).filter((x) => x.v || x.k !== '모름')} size={130} center={n(t.kids) + '명'} />
        </Card>
        <Card t="아이 성장 단계 (퍼널)" className="span8" right={<small className="mute">가입한 아이 기준</small>}>
          <Funnel steps={[
            { k: '가입', v: fu.joined }, { k: '보호자 연결', v: fu.linked }, { k: '기입장 첫 기록', v: fu.ledger }, { k: '기록한 날 7일+', v: fu.ledger7 }, { k: '용돈 계약', v: fu.contract },
            { k: '퀴즈 참여', v: fu.quiz }, { k: '저축 목표', v: fu.goal }, { k: '모의 주식 허락', v: fu.stock },
          ]} />
        </Card>
        <Card t="아이 레벨" className="span4">
          <Bars data={d.levels} label={(x) => (x.k >= 6 ? 'Lv.6+' : 'Lv.' + x.k)} h={180} color={C.purple} fmt={(v) => v + '명'} />
        </Card>
        <Card t="가입 주별 재방문" className="span12" right={<small className="mute">가입한 주를 기준으로 k주 뒤에도 앱을 쓴 비율 · 최근 6주</small>}>
          <Cohort rows={d.cohort} />
        </Card>
      </div>
    </>
  );
}

/* ───────── 학습 · 행동 통계 ───────── */
const GOAL = { requested: '요청', rejected: '거절', active: '진행 중', success: '성공', purchased: '구매 완료', fail: '실패', abandoned: '포기' };
const REQ = { pending: '답 기다림', approved: '들어줌', adjusted: '조금만', rejected: '거절', received: '받고 기록', canceled: '취소' };
const EXP = { quiz: '퀴즈', diary: '일기', goal: '저축 목표', ledger: '용돈기입장', purchase: '결제(이전)', attendance: '출석', mission: '미션', stock: '모의 주식', detective: '탐정 노트' };
export function LearnStats() {
  const [f, bar, q] = useStatFilter();
  const [d, err, reload] = useData(() => api('/stats/learning?' + q), [q]);
  if (err) return <ErrorBox err={err} retry={reload} />;
  const head = <Head crumb="통계 › 학습·행동" title="학습·행동 통계" right={bar} />;
  if (!d) return <>{head}<Loading /></>;
  const b = d.ledger, det = d.detective, ql = d.quizLink, rq = d.requests;
  const rqTot = rq.status.reduce((s, x) => s + x.n, 0);
  const gTot = d.goals.reduce((s, x) => s + x.n, 0);
  const first = d.weeks[0]?.rate, last = d.weeks[d.weeks.length - 1]?.rate;
  return (
    <>
      {head}
      <div className="kpis">
        <Kpi label="기입장 기록" value={n(b.n)} unit="건" sub={`${n(b.kids)}명 · 썼어요 ${n(b.spend_n)} · 받았어요 ${n(b.income_n)} · 모았어요 ${n(b.save_n)}`} />
        <Kpi label="꼭 필요한 것 비율" value={b.needRate ?? '-'} unit={b.needRate != null ? '%' : ''} tip="'썼어요' 기록에서 아이가 직접 고른 '꼭 필요해요' 비율" sub={`평균 ${n(b.avg)}원`} />
        <Kpi label="기분·한 줄 일기 남긴 기록" value={b.feelRate ?? '-'} unit={b.feelRate != null ? '%' : ''} sub={`사진 첨부 ${b.photoRate ?? 0}%`} />
        <Kpi label="꾸준히 기록하는 아이" value={n(b.steady)} unit="명" tip="최근 7일 중 4일 이상 기입장을 적은 아이" sub={`주간 일기 ${b.diaryRate ?? 0}%`} />
        <Kpi label="탐정 노트 적중률" value={det.hitRate ?? '-'} unit={det.hitRate != null ? '%' : ''} sub={`결과 나온 ${n(det.judged)}개`} />
      </div>
      <div className="grid">
        <Card t="첫 기록 후 주차별 '꼭 필요한 것' 비율" className="span8"
          right={first != null && last != null && d.weeks.length > 1 ? <span className={cx('pill', last >= first ? 'green' : 'amber')}>{d.weeks.length}주차 {last >= first ? '+' : ''}{Math.round((last - first) * 10) / 10}%p</span> : null}>
          <Bars data={d.weeks} label={(x) => (x.w >= 8 ? '8주+' : x.w + '주차')} value={(x) => x.rate || 0} fmt={(v) => v + '%'} colorOf={() => C.green} />
          <div className="cap">아이가 직접 적은 '썼어요' 기록 · 앱 안 날짜 기준이에요. 기록을 이어갈수록 꼭 필요한 곳에 쓰는 비율이 오르면 교육 효과가 있다고 볼 수 있어요.</div>
        </Card>
        <Card t="많이 쓴 곳 (카테고리)" className="span4">
          <HBars data={d.cats.map((c) => ({ k: c.k || '기타', v: c.n, sub: n(c.amt) + '원' }))} fmt={(v) => v + '건'} color={C.orange} />
        </Card>
        <Card t="용돈 부탁 카드 (용돈 요청)" className="span4" right={<small className="mute">{n(rqTot)}장</small>}>
          <Donut parts={['pending', 'approved', 'adjusted', 'received', 'rejected', 'canceled'].map((k, i) => ({ k: REQ[k], v: rq.status.find((g) => g.k === k)?.n || 0, color: [C.amber, C.green, C.teal, C.blue, C.red, C.gray][i] }))} size={120} center={n(rqTot) + '장'} />
          <div className="cap">많이 쓴 이유: {rq.reasons.map((r) => `${r.k} ${r.n}`).join(' · ') || '-'}<br />거절 이유: {rq.rejects.map((r) => `${r.k} ${r.n}`).join(' · ') || '-'}</div>
        </Card>
        <Card t="저축 목표" className="span4">
          <Donut parts={['active', 'success', 'purchased', 'fail', 'abandoned'].map((k, i) => ({ k: GOAL[k], v: d.goals.find((g) => g.k === k)?.n || 0, color: [C.blue, C.green, C.teal, C.red, C.gray][i] }))} size={120} center={n(gTot) + '개'} />
          <div className="cap">평균 목표 {n(d.goalAvg?.target)}원 · 평균 {n(d.goalAvg?.days)}일</div>
        </Card>
        <Card t="퀴즈 잘 푸는 아이는 소비도 다를까?" className="span4">
          {ql.good || ql.rest ? (
            <HBars data={[
              { k: '퀴즈 70%↑', v: ql.good?.need ?? null, sub: ql.good ? ql.good.kids + '명' : '' },
              { k: '그 외', v: ql.rest?.need ?? null, sub: ql.rest ? ql.rest.kids + '명' : '' },
            ]} max={100} colorOf={(x) => (x.k === '그 외' ? C.gray : C.green)} />
          ) : <Empty h={80} t="퀴즈 3문제·'썼어요' 기록 3건 이상인 아이가 아직 없어요" />}
          <div className="cap">'꼭 필요한 것' 비율 비교 · 첫 시도 정답률 기준</div>
        </Card>
        <Card t="모의 주식" className="span4">
          <HBars data={[
            { k: '해보고 싶다고 요청', v: det.kids ? Math.round((det.asked / det.kids) * 100) : null, sub: n(det.asked) + '명' },
            { k: '보호자 허락', v: det.allowRate, sub: n(det.allowed) + '명' },
            { k: '탐정 노트 적중', v: det.hitRate, sub: n(det.notes) + '개 작성' },
          ]} max={100} color={C.purple} />
        </Card>
        <Card t="경험치를 어디서 얻었나" className="span8">
          <Bars data={d.exp} label={(x) => EXP[x.k] || x.k} h={160} color={C.teal} />
        </Card>
      </div>
    </>
  );
}
