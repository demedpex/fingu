// A-11 주간 랭킹: 이번 주/지난 주 순위, 활동별 점수, 운영자 숨김 처리
import { useState } from 'react';
import { api, useData, n, band, md, cx, toast, run, canDo } from '../lib';
import { Card, Head, Loading, ErrorBox, Kpi, Btn, useStatFilter, ask } from '../ui';
import { Bars, HBars, Empty, C } from '../charts';

export function RankAdmin({ me }) {
  const [f, bar, q] = useStatFilter();
  const [week, setWeek] = useState('');
  const [only, setOnly] = useState('all');
  const [d, err, reload] = useData(() => api(`/rank?${q}${week ? '&week=' + week : ''}`), [q, week]);
  if (err) return <ErrorBox err={err} retry={reload} />;
  const sel = d && <select value={d.week} onChange={(e) => setWeek(e.target.value)}>{d.weeks.map((w) => <option key={w} value={w}>{md(w)} 주{w === d.now ? ' (이번 주)' : ''}</option>)}</select>;
  const head = <Head crumb="운영 › 랭킹" title="주간 랭킹" sub={d ? `${md(d.week)} ~ ${md(addD(d.week, 6))}${d.settled ? ' · 확정' : ' · 진행 중'}` : ''} right={<>{sel}{bar}</>} />;
  if (!d) return <>{head}<Loading /></>;
  const k = d.kpi, R = Object.fromEntries(d.rules.map((r) => [r.k, r]));
  const manage = canDo(me, 'rank.manage');
  const hide = (r, on) => run(async () => {
    const reason = on ? await ask({ title: `${r.nickname} 랭킹에서 숨기기`, body: '다른 아이들의 랭킹에서 빠지고, 이 아이에게는 "운영 정책에 따라 랭킹에서 잠시 빠졌어요"라고 보여요. 이유는 감사 로그에 남아요.', input: true, required: true, placeholder: '예: 부적절한 닉네임, 점수 부정 의심', ok: '숨기기', danger: true })
      : await ask({ title: `${r.nickname} 다시 보이기`, body: '랭킹에 다시 참여해요.', ok: '다시 보이기' });
    if (!reason) return;
    await api('/rank/hide', { userId: r.id, hidden: on, reason: on ? reason : '' });
    toast(on ? '랭킹에서 숨겼어요' : '다시 보이게 했어요'); reload();
  })();
  const rows = d.rows.filter((r) => (only === 'out' ? !r.rk : only === 'flag' ? r.caps >= 10 : true));
  const csv = () => {
    const head = ['순위', '닉네임', '아이디', '나이대', '레벨', '점수', ...d.rules.map((r) => r.name), '최대 도달', '상태'];
    const body = d.rows.map((r) => [r.rk ?? '', r.nickname, r.loginId || '', band(r.band), r.level, r.pts, ...d.rules.map((x) => r.kinds?.[x.k] || 0), r.caps, r.hidden ? '운영 숨김' : r.parentOff ? '보호자 끔' : '참여']);
    const s = '\ufeff' + [head, ...body].map((x) => x.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'text/csv' })); a.download = `랭킹_${d.week}.csv`; a.click();
  };
  return (
    <>
      {head}
      <div className="kpis">
        <Kpi label="참여한 아이" value={n(k.players)} unit="명" sub={k.kids ? `아이 ${n(k.kids)}명 중` : ''} icon="r_trophy" />
        <Kpi label="평균 점수" value={n(k.avg)} unit="점" sub={`1위 ${n(k.top)}점`} icon="r_medal" />
        <Kpi label="보호자가 끈 아이" value={n(k.parent_off)} unit="명" icon="p_family" tip="보호자 더보기 › 아이 랭킹 설정에서 끈 아이" />
        <Kpi label="운영 숨김" value={n(k.hidden)} unit="명" icon="i_lock" tip="관리자가 랭킹에서 뺀 아이" />
      </div>
      <div className="grid">
        <Card t="요일별 점수" className="span7" right={<small className="mute">실제 날짜 · 한국 시간</small>}>
          <Bars data={d.daily} label={(x) => md(x.d) + ' ' + '월화수목금토일'[d.daily.indexOf(x)]} value={(x) => x.pts} fmt={(v) => n(v) + '점'} />
        </Card>
        <Card t="활동별 점수" className="span5">
          {d.byKind.length ? <HBars data={d.byKind.map((x) => ({ k: R[x.k]?.name || x.k, v: x.pts, sub: x.users + '명' }))} fmt={(v) => n(v) + '점'} color={C.purple} /> : <Empty />}
        </Card>
        <Card t="순위" className="span12" pad={false} right={<><select value={only} onChange={(e) => setOnly(e.target.value)}><option value="all">전체</option><option value="out">순위 밖 (끔·숨김)</option><option value="flag">최대 도달 10번 이상</option></select><Btn className="sm" onClick={csv}>CSV 내려받기</Btn></>}>
          {rows.length ? <table className="tbl">
            <thead><tr><th>순위</th><th>아이</th><th>나이대</th><th className="r">레벨</th><th className="r">점수</th><th>활동별</th><th className="r" title="이번 주에 활동별 하루 최대 점수를 채운 횟수">최대 도달</th><th>상태</th>{manage && <th />}</tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id} className={cx(!r.rk && 'dim')}>
                <td><b>{r.rk ?? '-'}</b></td>
                <td><b>{r.nickname}</b> <small className="mute">{r.loginId || '체험'}</small></td>
                <td>{band(r.band)}</td>
                <td className="r">{r.level}</td>
                <td className="r"><b>{n(r.pts)}</b></td>
                <td className="kinds">{d.rules.filter((x) => r.kinds?.[x.k]).map((x) => <span key={x.k} className="kd">{x.name} <small>{r.kinds[x.k]}</small></span>)}</td>
                <td className="r">{r.caps >= 10 ? <span className="pill amber">{r.caps}</span> : r.caps}</td>
                <td>{r.hidden ? <span className="pill red" title={r.why || ''}>운영 숨김</span> : r.parentOff ? <span className="pill gray">보호자 끔</span> : <span className="pill green">참여</span>}{r.hidden && r.why && <small className="mute" style={{ display: 'block' }}>{r.why}</small>}</td>
                {manage && <td className="r">{r.hidden ? <Btn className="sm" onClick={() => hide(r, false)}>다시 보이기</Btn> : <Btn className="sm" onClick={() => hide(r, true)}>숨기기</Btn>}</td>}
              </tr>))}</tbody>
          </table> : <Empty t="이 주에 점수를 모은 아이가 없어요" />}
        </Card>
        <Card t="지난 주 1~3등" className="span5" pad={false}>
          {d.history.length ? <table className="tbl"><thead><tr><th>주</th><th>순위</th><th>아이</th><th className="r">점수</th></tr></thead>
            <tbody>{d.history.map((h) => <tr key={h.week + h.rank + h.nickname}><td>{md(h.week)} 주</td><td>{h.rank}등</td><td>{h.nickname} <small className="mute">{h.login_id || ''}</small></td><td className="r">{n(h.points)}</td></tr>)}</tbody></table>
            : <Empty t="아직 확정된 주가 없어요" />}
        </Card>
        <Card t="점수 규칙" className="span7" pad={false}>
          <table className="tbl"><thead><tr><th>활동</th><th className="r">점수</th><th className="r">하루 최대</th></tr></thead>
            <tbody>{d.rules.map((r) => <tr key={r.k}><td>{r.name}</td><td className="r">+{r.pt}</td><td className="r">{r.cap}</td></tr>)}</tbody></table>
        </Card>
      </div>
      <div className="note">랭킹은 매주 월요일 0시(한국 시간)에 새로 시작해요. 돈 금액은 점수에 넣지 않아요. 지난주 1~3등은 다음 주 첫 랭킹 조회 때 확정되고 경험치 150 · 100 · 70을 받아요. '최대 도달'이 많은 아이는 정상적으로 열심히 한 경우가 대부분이지만, 짧은 시간에 몰려 있으면 확인해 보세요.</div>
    </>
  );
}
const addD = (s, k) => { const t = new Date(s + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + k); return t.toISOString().slice(0, 10); };
