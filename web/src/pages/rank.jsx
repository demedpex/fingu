// 이번 주 랭킹 (아이) · 랭킹 설정 (보호자)
import { useState } from 'react';
import { api, useMe, ME, kidsOf, md, haptic, cx, refresh, useData, run } from '../lib/core';
import { go } from '../lib/nav';
import { sheet, toast } from '../lib/ui';
import { Img, Hdr, Say, Empty, Chev, Skel, Screen, Bar, Count } from '../lib/kit';
import { stickerBurst, rel } from '../lib/fx';

const SCOPES = [['all', '전체'], ['age', '같은 나이'], ['family', '우리 가족']];
const AGE_N = { elem_low: '초등 저학년', elem_high: '초등 고학년', middle: '중학생' };
const MEDAL = ['r_crown', 'r_trophy', 'r_medal'];
const CROWN = ['r_crown', 'r_crown2', 'r_crown3'];
const PLACE = ['금', '은', '동'];
const RK = { scope: 'all' };
// 다음 월요일까지 남은 날 (오늘 포함)
const leftDays = (today) => 7 - ((new Date(today + 'T00:00:00Z').getUTCDay() + 6) % 7);

// 지난주와 비교: 순위가 낮아도 나아진 점을 먼저 보여줘요
export function rankDelta(r) {
  if (!r?.me) return null;
  if (!r.prev) return { t: '이번 주 첫 도전!', c: 'new' };
  const d = r.prev.rank - r.me.rk;
  if (d > 0) return { t: `지난주보다 ${d}계단 올랐어요`, c: 'up' };
  if (d === 0) return { t: `지난주와 같은 ${r.me.rk}위`, c: 'same' };
  return { t: `지난주는 ${r.prev.rank}위였어요`, c: 'down' };
}
const nextText = (r) => (!r.next ? null : r.me ? `${r.next.need}점만 더 모으면 ${r.next.rk}위!` : `${r.next.need}점만 모아도 순위에 올라가요`);

/* 홈 카드 */
export function RankMini({ r }) {
  if (!r || r.off) return null;
  const dl = r.scope === 'all' ? rankDelta(r) : null;
  return (
    <button className={cx('card tap mt12 rkmini', r.me?.rk <= 3 && 'rkm' + r.me.rk)} onClick={() => go('rank')}>
      <span className="rki"><Img n={r.me?.rk <= 3 ? CROWN[r.me.rk - 1] : 'r_trophy'} /></span>
      <div className="grow"><div className="cap">이번 주 랭킹</div>
        {r.me ? <b><em>{r.me.rk}위</em>, {r.points}점</b> : <b>아직 순위가 없어요</b>}
        <div className="cap rks">{r.me?.rk === 1 ? '1위예요! 끝까지 지켜 봐요' : nextText(r) || '활동하면 점수가 쌓여요'}</div></div>
      {dl && <span className={cx('rkd', dl.c)}>{dl.c === 'up' ? '▲ ' + (r.prev.rank - r.me.rk) : dl.c === 'new' ? 'NEW' : dl.c === 'same' ? '−' : '▼ ' + (r.me.rk - r.prev.rank)}</span>}
      <Chev />
    </button>
  );
}

function Row({ x }) {
  return <div className={cx('rkrow', x.me && 'me')}><span className="n">{x.rk}</span><span className="av"><Img n={x.avatar} /></span><div className="grow"><b>{x.nickname}{x.me && <i className="mei">나</i>}</b><div className="cap">Lv.{x.level}</div></div><span className="pt">{x.pts}<small>점</small></span></div>;
}
function Podium({ top }) {
  const order = [top[1], top[0], top[2]];
  return (
    <div className="podium mt16">
      <div className="stage">{order.map((x, i) => x ? (
        <div key={i} className={cx('pd', 'p' + Math.min(x.rk, 3), x.me && 'me')} style={{ '--i': i }}>
          <div className="pav"><Img n={CROWN[Math.min(x.rk, 3) - 1]} className="crown" /><span className="face"><Img n={x.avatar} /></span></div>
          <b className="nk">{x.nickname}{x.me && <i className="mei">나</i>}</b>
          <span className="sc">{x.pts}점</span>
          <div className="blk"><span>{x.rk}</span><small>{PLACE[Math.min(x.rk, 3) - 1]}</small></div>
        </div>) : <div key={i} className="pd empty"><div className="blk ghost" /></div>)}</div>
    </div>
  );
}

// 상단 배너: 기간 · 내 순위 + 시상대 위 캐릭터 · 점수 패널과 다음 순위까지 진행 막대
const endOf = (w) => { const d = new Date(w + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 6); return d.toISOString().slice(0, 10); };
function RankHero({ r, me, scope, dl, onTap }) {
  const rk = r.me?.rk, top3 = rk && rk <= 3, left = leftDays(r.today);
  const pct = !r.me ? 4 : !r.next ? 100 : Math.max(6, Math.round((r.points / (r.points + r.next.need)) * 100));
  const goal = !r.me ? (r.next ? `${r.next.need}점만 모아도 순위에 올라가요` : '활동하면 바로 순위에 올라가요') : rk === 1 ? '1위를 지키는 중이에요!' : nextText(r);
  const dlt = dl && (dl.c === 'up' ? `▲ ${r.prev.rank - rk}계단` : dl.c === 'new' ? '첫 도전' : dl.c === 'same' ? '지난주와 같아요' : `▼ ${rk - r.prev.rank}`);
  return (
    <div className={cx('rkhero', top3 && 'top' + rk)} onClick={onTap}>
      <i className="rh-shine" /><i className="rh-dot d1" /><i className="rh-dot d2" /><i className="rh-dot d3" />
      <div className="rh-top"><span className="rh-wk">{md(r.week)} ~ {md(endOf(r.week))}</span><span className="rh-dd"><i />{left === 1 ? '오늘 마감' : `${left}일 남음`}</span></div>
      <div className="rh-mid">
        <div className="rh-rank">
          <div className="rh-lbl">{SCOPES.find(([k]) => k === scope)[1]} 순위</div>
          {r.me ? <div className="rh-num"><b><Count n={rk} id={'rkhero' + scope} fmt={(v) => String(Math.round(v))} /></b><span>위</span></div> : <div className="rh-num none"><span>순위 없음</span></div>}
          <div className="rh-of">{r.total}명이 함께 겨뤄요</div>
          {dlt && <span className={cx('rh-dl', dl.c)}>{dlt}</span>}
        </div>
        <div className="rh-me">
          <i className="rh-rays" /><i className="rh-ring" />
          <span className="rh-sp s1">✦</span><span className="rh-sp s2">✦</span><span className="rh-sp s3">✦</span>
          <div className="rh-fig">{top3 && <Img n={CROWN[rk - 1]} className="rh-crown" />}<span className="rh-face"><Img n={me.user.avatar} /></span></div>
          <span className="rh-plinth">{rk ? (top3 ? PLACE[rk - 1] : rk + '위') : '도전'}</span>
        </div>
      </div>
      <div className="rh-panel">
        <div className="rh-stats">
          <div><small>이번 주 점수</small><b><Count n={r.points} id={'rkpts' + scope} />점</b></div>
          <div><small>트로피</small><b>{r.trophies.length}개</b></div>
          <div><small>지난주</small><b>{r.prev ? r.prev.rank + '위' : '-'}</b></div>
        </div>
        <div className="rh-goal"><span>{goal}</span>{r.next && <em>{r.next.rk}위</em>}</div>
        <div className="rh-bar"><i style={{ '--w': pct + '%' }} /></div>
      </div>
    </div>
  );
}

function RankRules({ rules }) {
  const [open, setOpen] = useState(false);
  const today = rules.reduce((t, x) => t + x.today, 0), max = rules.reduce((t, x) => t + x.cap, 0);
  // 접었을 때: 오늘 아직 점수가 남은 활동 중 점수가 큰 3개만 추천
  const left = rules.filter((x) => x.today < x.cap).sort((a, b) => b.pt - a.pt);
  const list = open ? rules : left.slice(0, 3);
  const toggle = () => { haptic(6); setOpen(!open); };
  return (
    <div className="card mt16 rkrules">
      <button className="rkrh" onClick={toggle}><div className="grow"><b className="h3">점수 모으는 법</b><div className="cap mt4">오늘 <b className="sky">{today}점</b> 모았어요 (하루 최대 {max}점)</div></div><span className={cx('rkcv', open && 'up')}><Chev /></span></button>
      {!open && <div className="cap mt12">{left.length ? '지금 하면 좋은 활동' : '오늘 점수를 다 모았어요! 내일 또 만나요'}</div>}
      {list.map((x) => (
        <div key={x.k} className={cx('rr', x.today >= x.cap && 'full')}><Img n={x.img} /><div className="grow"><div className="between"><b>{x.name}</b><span className="pp">+{x.pt}점</span></div>
          <Bar pct={(x.today / x.cap) * 100} color={x.today >= x.cap ? 'var(--green)' : 'var(--sky)'} className="mt4" /><div className="cap">{x.today >= x.cap ? '오늘 최대 점수를 다 모았어요' : `오늘 ${x.today} / ${x.cap}점`}</div></div></div>))}
      {open && <div className="cap mt12">활동마다 하루 최대 점수가 있어요. 모은 돈이나 쓴 돈은 점수에 들어가지 않아요.</div>}
      <button className="rkmore mt12" onClick={toggle}>{open ? '접기' : `활동 ${rules.length}개 모두 보기`}<span className={cx('rkcv', open && 'up')}><Chev /></span></button>
    </div>
  );
}

function Rank() {
  const me = useMe();
  const [scope, setScope] = useState(RK.scope);
  const kid = ME()?.role === 'kid';
  const [r, err] = useData(() => (kid ? api('/rank?scope=' + scope) : null), [scope, kid]);
  const H = <Hdr t="이번 주 랭킹" />;
  // 랭킹은 아이만 참여해요. 보호자나 불러오기 실패 때는 무한 로딩 대신 안내를 보여줘요
  if (me && (!kid || err)) return <Screen h={H}><div className="mt16"><Empty img="p_think">{kid ? <>랭킹을 불러오지 못했어요<br />잠시 뒤에 다시 열어 주세요</> : <>랭킹은 아이만 참여해요<br />아이 화면에서 볼 수 있어요</>}</Empty></div></Screen>;
  if (!me || !r) return <Screen h={H}><Skel /></Screen>;
  const pick = (s) => { haptic(6); RK.scope = s; setScope(s); };
  const dl = scope === 'all' ? rankDelta(r) : null;
  const inTop = r.top?.some((x) => x.me);
  const cheer = (e) => { stickerBurst(rel(e.currentTarget), ['r_trophy', 'r_sparkle', 'r_crown'], 7); };
  const Rules = <RankRules rules={r.rules} />;
  if (r.off) return (
    <Screen h={H}><div className="pad">{r.offBy === 'admin' ? <><Empty img="p_think">지금은 랭킹에 참여할 수 없어요</Empty><div className="cap center">운영 정책에 따라 랭킹에서 잠시 빠졌어요. 궁금하면 보호자와 함께 문의해 주세요.</div></>
        : <><Empty img="p_family">보호자가 랭킹을 꺼 두었어요</Empty><div className="cap center">켜지면 이번 주 랭킹에 참여할 수 있어요. 다른 친구들에게 내 순위는 보이지 않아요.</div></>}{Rules}</div></Screen>
  );
  return (
    <Screen h={H}>
      <div className="pad stg">
        <RankHero r={r} me={me} scope={scope} dl={dl} onTap={cheer} />
        {(() => { const t = r.rules.filter((x) => x.today < x.cap).sort((a, b) => b.pt - a.pt)[0]; return <div className="mt12"><Say img={r.me?.rk === 1 ? 'p_trophy' : 'p_cheer'}>{t ? `오늘은 '${t.name}' 하면 +${t.pt}점을 더 받을 수 있어!` : '오늘 점수를 다 모았어요! 내일 또 만나요'}</Say></div>; })()}
        <div className="seg mt16">{SCOPES.map(([k, t]) => <button key={k} className={scope === k ? 'on' : ''} onClick={() => pick(k)}>{t}</button>)}</div>
        {scope === 'age' && <div className="cap center mt8">{AGE_N[r.ageBand] || '같은 나이'} 친구들끼리 겨뤄요</div>}
        {scope === 'family' && <div className="cap center mt8">우리 가족 아이들끼리 겨뤄요</div>}
        {r.top.length ? <>
          <Podium top={r.top.slice(0, 3)} />
          {r.top.length > 3 && <div className="card mt12 rklist"><div className="rkhd"><b>4~10위</b><span className="cap">이번 주 점수</span></div>{r.top.slice(3).map((x) => <Row key={x.rk + x.nickname} x={x} />)}</div>}
          {!inTop && r.me && <div className="card mt8 rklist"><div className="rkgap">⋯</div><Row x={r.me} /></div>}
        </> : <Empty img="p_think">아직 점수를 모은 친구가 없어요{'\n'}첫 번째 주인공이 돼 봐요!</Empty>}
        {Rules}
        {r.trophies.length > 0 && <div className="card mt12"><b className="h3">내 트로피</b><div className="rktro mt12">{r.trophies.map((t) => <div key={t.week}><Img n={MEDAL[t.rank - 1]} /><b>{t.rank}등</b><span className="cap">{md(t.week)} 주, {t.points}점</span></div>)}</div></div>}
        <div className="cap center mt16" style={{ paddingBottom: 24 }}>랭킹에는 닉네임, 캐릭터, 레벨만 보여요. 1~3등은 월요일에 트로피와 경험치를 받아요.</div>
      </div>
    </Screen>
  );
}

/* 보호자: 아이별 랭킹 켜기/끄기 */
export const rankSheet = () => sheet(({ close }) => {
  const me = useMe();
  const ks = kidsOf(me).filter((k) => !k.is_bot);
  const flip = (k) => run(async () => {
    const r = await api('/rank/setting', { kidId: k.id, on: k.rank_off });
    toast(r.on ? `${k.nickname} 랭킹을 켰어요` : `${k.nickname} 랭킹을 껐어요`, r.on ? 'r_trophy' : 'p_family');
    await refresh();
  })();
  return <><div className="h3">아이 랭킹 설정</div><div className="sub mt4">끄면 다른 친구들에게 아이 순위가 보이지 않고, 아이도 랭킹에 참여하지 않아요.</div>
    {ks.length ? <div className="opts mt16">{ks.map((k) => (
      <button key={k.id} className="opt" onClick={() => flip(k)}><Img n={k.avatar} />{k.nickname}<span className={cx('tg', !k.rank_off && 'on')} style={{ marginLeft: 'auto' }}><i /></span></button>))}</div>
      : <div className="cap mt16">연결된 아이가 없어요</div>}
    <button className="btn gray mt16" onClick={() => close()}>닫기</button></>;
});

export const rankPages = { rank: { C: Rank, sub: true } };
