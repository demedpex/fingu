// 이번 주 랭킹 (아이) · 랭킹 설정 (보호자)
import { useState } from 'react';
import { api, useMe, ME, kidsOf, md, haptic, cx, refresh, useData, run } from '../lib/core';
import { go } from '../lib/nav';
import { sheet, toast } from '../lib/ui';
import { Img, Hdr, Say, Empty, Chev, Skel, Screen, Bar } from '../lib/kit';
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
    <button className="card tap mt12 rkmini" onClick={() => go('rank')}>
      <span className="rki"><Img n={r.me?.rk <= 3 ? CROWN[r.me.rk - 1] : 'r_trophy'} /></span>
      <div className="grow"><div className="cap">이번 주 랭킹</div>
        {r.me ? <b><em>{r.me.rk}위</em> · {r.points}점</b> : <b>아직 순위가 없어요</b>}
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

function RankRules({ rules }) {
  const [open, setOpen] = useState(false);
  const today = rules.reduce((t, x) => t + x.today, 0), max = rules.reduce((t, x) => t + x.cap, 0);
  // 접었을 때: 오늘 아직 점수가 남은 활동 중 점수가 큰 3개만 추천
  const left = rules.filter((x) => x.today < x.cap).sort((a, b) => b.pt - a.pt);
  const list = open ? rules : left.slice(0, 3);
  const toggle = () => { haptic(6); setOpen(!open); };
  return (
    <div className="card mt16 rkrules">
      <button className="rkrh" onClick={toggle}><div className="grow"><b className="h3">점수 모으는 법</b><div className="cap mt4">오늘 <b className="sky">{today}점</b> 모았어요 · 하루 최대 {max}점</div></div><span className={cx('rkcv', open && 'up')}><Chev /></span></button>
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
  const [r] = useData(() => api('/rank?scope=' + scope), [scope]);
  const H = <Hdr t="이번 주 랭킹" />;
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
        <div className="rkhero" onClick={cheer}>
          <div className="grow">
            <div className="rkwk">{md(r.week)} ~ 일요일 · {leftDays(r.today)}일 뒤 새로 시작해요</div>
            {r.me ? <div className="big"><em>{r.me.rk}</em>위 <small>/ {r.total}명</small></div> : <div className="big sm">아직 순위가 없어요</div>}
            <div className="pts">이번 주 <b>{r.points}점</b>{r.trophies.length > 0 && <span className="tro"><Img n="r_trophy" />트로피 {r.trophies.length}개</span>}</div>
            {dl && <span className={cx('rkd mt8', dl.c)}>{dl.t}</span>}
          </div>
          <Img n={me.user.avatar} className="bob hav" />
        </div>
        <div className="mt12"><Say img={r.me?.rk === 1 ? 'p_trophy' : 'p_cheer'}>{r.me?.rk === 1 ? '1위예요! 월요일까지 지켜 봐요' : nextText(r) || '퀴즈 하나만 맞혀도 20점! 순위에 올라가요'}</Say></div>
        <div className="seg mt16">{SCOPES.map(([k, t]) => <button key={k} className={scope === k ? 'on' : ''} onClick={() => pick(k)}>{t}</button>)}</div>
        {scope === 'age' && <div className="cap center mt8">{AGE_N[r.ageBand] || '같은 나이'} 친구들끼리 겨뤄요</div>}
        {scope === 'family' && <div className="cap center mt8">우리 가족 아이들끼리 겨뤄요</div>}
        {r.top.length ? <>
          <Podium top={r.top.slice(0, 3)} />
          {r.top.length > 3 && <div className="card mt12 rklist"><div className="rkhd"><b>4~10위</b><span className="cap">이번 주 점수</span></div>{r.top.slice(3).map((x) => <Row key={x.rk + x.nickname} x={x} />)}</div>}
          {!inTop && r.me && <div className="card mt8 rklist"><div className="rkgap">⋯</div><Row x={r.me} /></div>}
        </> : <Empty img="p_think">아직 점수를 모은 친구가 없어요{'\n'}첫 번째 주인공이 돼 봐요!</Empty>}
        {Rules}
        {r.trophies.length > 0 && <div className="card mt12"><b className="h3">내 트로피</b><div className="rktro mt12">{r.trophies.map((t) => <div key={t.week}><Img n={MEDAL[t.rank - 1]} /><b>{t.rank}등</b><span className="cap">{md(t.week)} 주 · {t.points}점</span></div>)}</div></div>}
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

export const rankPages = { rank: { C: Rank } };
