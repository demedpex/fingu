// 아이 화면: 홈 · 모으기 · 핀구탐정 · 퀴즈 · 더보기 (용돈기입장은 ledger.jsx)
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { api, useMe, ME, isKid, won, pp, md, dw, dday, sleep, haptic, cx, refresh, useData, run, statusLabel } from '../lib/core';
import { go, back } from '../lib/nav';
import { sheet, closeSheet, toast, celebrate, confirmBox, numpadSheet, pickSheet, hintBox } from '../lib/ui';
import { Img, Hdr, TopBar, Say, Empty, Chev, Count, Skel, Screen, Bar, Grow, Jar, TypeWriter, Ico, LvProgress, actions } from '../lib/kit';
import { confetti, sparks, floatText, rel, center, coinFly, stamp, flyImg, bump, shake, stickerBurst, hearts, achieve, peek, $ } from '../lib/fx';
import { gotExp } from '../lib/game';
import { MoreMenu, MOODS, needParent } from './shared';
import { cardOf, CardCover, CheerCard } from '../lib/cheer';
import { RankMini } from './rank';
import { GiveCards, newEntry, MoneyFlow, EntryRow, entrySheet } from './ledger';

const MISSIONS_KID = [['ledger', '용돈기입장에 첫 기록 남기기', 'ledger'], ['quiz', '금융 퀴즈 1개 풀기', 'k_quiz'], ['goal', '모으기 목표 만들기', 'moa'], ['contract', '용돈 계약서 쓰기', 'contract'], ['stock', '핀구탐정 사건 해결하기', 'k_stock'], ['time', '시간 여행 해보기', null], ['diary', '주간 일기 쓰기', 'diary'], ['streak7', '7일 연속 기입장 적기', 'ledger']];
export const QCOLORS = ['#348BFF', '#FF7A5A', '#BA67EC', '#52C17F', '#FFB020', '#F25555', '#2EB8B8', '#FF6FCF'];
export const QIMG = { '저축과 목표': 'o_piggy', '돈의 역사': 'o_coins', '소비와 지출': 'o_basket', '투자와 주식': 'o_chart', '금융 사기': 'o_siren', '광고의 비밀': 'o_target', '신용과 빚': 'o_card', BONUS: 'r_gift' };

/* 미션 완료 감지 → 체크 애니메이션 + 스티커 */
let lastMissions = null;
function useMissionWatch(me, list) {
  useEffect(() => {
    if (!me) return;
    const now = me.missions || [];
    if (lastMissions && lastMissions.user === me.user.id) {
      const fresh = now.filter((k) => !lastMissions.m.includes(k) && list.some(([x]) => x === k));
      if (fresh.length) setTimeout(() => {
        fresh.forEach((k) => { const el = document.querySelector(`.pg:not(.hid) .mis[data-k="${k}"]`); if (el) { el.classList.add('just'); const p = rel(el); stickerBurst({ x: p.x - 100, y: p.y }, ['r_sparkle', 'r_medal', 'e_party'], 6); } });
        const all = list.every(([x]) => now.includes(x));
        if (all) setTimeout(() => celebrate({ img: 'p_trophy', vid: 'v_party', badge: 'r_crown', title: '체험 미션 올클리어!', sub: '모든 미션을 해냈어요\n진정한 핀구 마스터!', kind: 'win', btn: '최고야!' }), 900);
        else peek('p_thumb', '미션 완료!');
      }, 500);
    }
    lastMissions = { user: me.user.id, m: now };
  }, [me?.missions?.join()]);
}
const MIS_IMG = { ledger: 'o_notes', streak7: 'r_fire', give: 'o_money', reply: 'o_mail', buy: 'o_basket', quiz: 'o_q', goal: 'o_piggy', contract: 'o_notes', stock: 'p_det_mag', time: 'o_calendar', diary: 'o_diary', allowance: 'o_money', link: 'p_family' };
let MIS_OPEN = false;
export function Missions({ me, list, onAct }) {
  useMissionWatch(me, list);
  const [open, setOpen] = useState(MIS_OPEN);
  const done = list.filter(([k]) => me.missions.includes(k)).length, left = list.length - done;
  const next = list.find(([k]) => !me.missions.includes(k));
  const toggle = () => { MIS_OPEN = !open; setOpen(!open); haptic(); };
  const row = ([k, t, to]) => { const on = me.missions.includes(k); return (
    <div key={k} data-k={k} className={cx('mis tap', on && 'on')} onClick={() => onAct(to)}><span className="mi"><Img n={MIS_IMG[k] || 'o_star'} /></span><span className="mt">{t}</span>{on ? <i className="ck"><Ico n="check" /></i> : <Chev />}</div>); };
  return (
    <div className="card mt24 misc">
      <div className="between"><div><b className="h3">체험 미션</b><div className="mhint">{left ? <>미션 <b>{left}개</b>가 남았어요</> : '모든 미션 완료! 최고예요'}</div></div><span className={cx('mcnt', !left && 'gold')}><b>{done}</b>/{list.length}</span></div>
      <div className="segbar mt12">{list.map((_, i) => <i key={i} className={i < done ? 'on' : ''} style={{ '--d': i * 60 + 'ms' }} />)}</div>
      {next && !open && <div className="misnext tap mt16" data-k={next[0]} onClick={() => onAct(next[2])}><span className="mi"><Img n={MIS_IMG[next[0]] || 'o_star'} /></span><div className="grow"><div className="nx">다음 미션</div><div className="mt">{next[1]}</div></div><span className="go">하러 가기</span></div>}
      {open && <div className="mislist mt8">{list.map(row)}</div>}
      <button className="mtoggle" onClick={toggle}>{open ? '접기' : `전체 미션 보기 (${list.length})`}<i className={cx('car', open && 'up')}><Ico n="chev" /></i></button>
    </div>
  );
}

/* 홈 인사: 핀구가 손 흔들며 말 걸기 */
function Hello({ me, quizLeft, goal }) {
  const h = new Date().getHours(), nm = me.user.nickname;
  const hi = h < 11 ? '좋은 아침이야' : h < 17 ? '반가워' : h < 21 ? '오늘 하루 어땠어?' : '잘 자기 전에 잠깐!';
  const tips = [quizLeft ? `오늘 퀴즈 ${quizLeft}개가 기다리고 있어!` : '오늘 퀴즈를 다 풀었네! 대단해', goal ? `'${goal.name}'까지 조금씩 모아 보자` : '갖고 싶은 게 생기면 모으기를 시작해 봐', '돈을 쓰면 바로 기입장에 적어 봐요', '오늘 처음 적으면 경험치를 더 받아요'];
  const [i, setI] = useState(0), ref = useRef();
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % tips.length), 5000); return () => clearInterval(t); }, [tips.length]);
  const poke = () => { haptic(8); const el = ref.current; el.classList.remove('jmp'); void el.offsetWidth; el.classList.add('jmp'); hearts(rel(el), 3); setI((x) => (x + 1) % tips.length); };
  return (
    <div className="hello tap" onClick={poke}><Img n="p_wave" className="hp" ref={ref} />
      <div className="hb"><b>{nm}, {hi}!</b><span key={i} className="ht">{tips[i]}</span></div></div>
  );
}
function LvCard({ me }) {
  const L = me.level;
  return (
    <div className="card tap" onClick={() => go('items')}><div className="lvc"><div className="ava"><span className="clip"><Img n={me.user.avatar} /></span><span className="lv">Lv.{L.level}</span></div>
      <div className="grow"><div className="cap">{L.title || me.user.title || ''}</div><div className="h3">{me.user.nickname}</div><div className="cap mt4">지금 <b>Lv.{L.level}</b>, 모은 경험치 {won(L.exp)}</div></div></div>
      <LvProgress L={L} /></div>
  );
}
export function GoalRow({ g }) {
  const me = ME();
  const pct = Math.min(100, (g.saved + g.help_amount) / g.target * 100);
  const unread = (g.cheers || []).filter((c) => !c.read).length;
  return (
    <div className="gcard tap mt12" onClick={() => go(isKid() ? 'goal' : 'p_goal', { id: g.id })}><div className="minijar"><Grow pct={pct} h /><Img n={g.icon || 'o_box'} /></div>
      <div className="info"><div className="row"><span className={'st ' + g.status}>{statusLabel[g.status]}</span>{g.status === 'active' && <span className="cap">D-{Math.max(0, dday(g.end_date, me.family.gameDate))}</span>}{unread > 0 && <span className="chip wig" style={{ height: 20, background: '#FFE8F8', color: '#D63AB0' }}><Img n="i_letter" className="ici" />{unread}</span>}</div>
        <div className="nm mt4">{g.name}</div><Bar pct={pct} className="mt8" /><div className="between cap mt4"><span>{won(g.saved + g.help_amount)}원</span><span>{won(g.target)}원</span></div></div></div>
  );
}

const missionGo = (to) => (!to ? actions.timeSheet() : to === 'ledger' ? go('k_ledger', { sub: 'ledger' }, 'tab') : to === 'moa' ? go('k_ledger', { sub: 'moa' }, 'tab') : to.startsWith('k_') ? go(to, {}, 'tab') : go(to));

function KHome() {
  const me = useMe();
  const [d] = useData(() => Promise.all([api('/quiz'), api('/goals'), api('/contract'), api('/rank').catch(() => null), api('/ledger'), api('/diary').catch(() => null)]));
  if (!me || !d) return <Screen h={<TopBar />}><Skel /></Screen>;
  const [quiz, goals, ct, rank, lg, dy] = d;
  const todo = quiz.filter((q) => !q.correct), act = goals.filter((g) => ['active', 'requested', 'success'].includes(g.status));
  return (
    <Screen h={<TopBar />}>
      <div className="pad stg home">
        <Hello me={me} quizLeft={todo.length} goal={act[0]} />
        <GiveCards gives={lg.gives} />
        <DiaryBanner dy={dy} gd={me.family.gameDate} />
        <LedgerCard me={me} lg={lg} />
        <div className="mt12"><LvCard me={me} /></div>
        <RankMini r={rank} />
        {ct?.status === 'sent' && <div className="noti mt12 tap" onClick={() => go('contract')}><span className="nn"><Img n="o_notes" /></span><div className="grow"><b>보호자가 용돈 계약서를 보냈어요</b><div className="cap">확인하고 서명해 주세요</div></div><Chev /></div>}
        <div className="between mt24 sech"><b className="h3"><Img n="o_q" className="shi" />오늘의 퀴즈</b><button className="more" onClick={() => go('k_quiz', {}, 'tab')}>전체 보기<Chev /></button></div>
        <div className="hdeck mt8">{(todo.length ? todo : quiz).map((q, i) => (
          <button key={q.id} className={cx('hq tap', q.correct && 'done')} style={{ background: QCOLORS[(q.tile - 1) % 8], animationDelay: i * 70 + 'ms' }} onClick={() => go('quiz', { id: q.id })}>
            <span className="ch">{q.category}</span><Img n={q.image || QIMG[q.category] || 'o_q'} /><div className="tt">{q.kind === 'ox' ? 'OX 퀴즈' : q.kind === 'essay' ? '나의 생각' : '골라봐!'}</div><div className="dd">{q.question}</div></button>))}</div>
        <div className="between mt16 sech"><b className="h3"><Img n="o_piggy" className="shi" />모으기</b><button className="more" onClick={() => missionGo('moa')}>전체 보기<Chev /></button></div>
        {act.length ? act.slice(0, 2).map((g) => <GoalRow key={g.id} g={g} />) : <button className="card tap mt12 row" style={{ width: '100%' }} onClick={async () => (await needParent(me, '가족이 연결되면\n보호자와 함께 모으기를 시작할 수 있어요')) && go('goal_new')}><Img n="o_piggycoin" style={{ width: 48 }} /><div className="grow" style={{ textAlign: 'left' }}><b>갖고 싶은 게 있어?</b><div className="cap">목표를 정하고 돈을 모아봐</div></div><Chev /></button>}
        <Missions me={me} list={MISSIONS_KID} onAct={missionGo} />
        <div className="g2 mt12">
          <button className="card tap center htile d" onClick={() => go('diary')}><Img n="o_diary" /><b>주간 일기</b><span>한 주를 돌아보기</span></button>
          <button className="card tap center htile b" onClick={() => go('badges')}><Img n="r_trophy" /><b>나의 배지</b><span>모은 배지 구경하기</span></button>
        </div>
      </div>
    </Screen>
  );
}

/* ── 모으기 ── */
export function MoaBody() {
  const me = useMe();
  const [gs] = useData(() => api('/goals'));
  if (!gs) return <Skel />;
  const act = gs.filter((g) => ['active', 'requested', 'success'].includes(g.status)), past = gs.filter((g) => !act.includes(g));
  const total = gs.filter((g) => g.status === 'active').reduce((a, g) => a + g.saved + g.help_amount, 0);
  const actN = gs.filter((g) => g.status === 'active').length;
  return (
      <div className="pad stg"><div className="card row moahd"><i className="cn k1" /><i className="cn k2" /><Img n="o_piggycoin" className="bob" style={{ width: 76 }} /><div className="grow"><div className="cap">지금 모으는 돈</div><div className="h2"><Count n={total} id="moatotal" />원</div>{actN > 0 && <div className="moachip">{actN}개 목표를 모으는 중이에요</div>}</div></div>
        {act.length ? act.map((g) => <GoalRow key={g.id} g={g} />) : <div className="mt16"><Empty img="p_coinpig">아직 모으기가 없어요.<br />갖고 싶은 걸 정해볼까?</Empty></div>}
        <button className="btn shine mt16" onClick={async () => (await needParent(me, '가족이 연결되면\n보호자와 함께 모으기를 시작할 수 있어요')) && go('goal_new')} disabled={gs.filter((g) => ['active', 'requested'].includes(g.status)).length >= 3}>새 모으기 만들기</button>
        {past.length > 0 && <><div className="h3 mt24">지난 모으기</div>{past.map((g) => <GoalRow key={g.id} g={g} />)}</>}
        <div className="card mt24 moatip"><div className="row"><Img n="p_coinpig" className="bob" /><b>이렇게 모아 봐요</b></div>
          <ol>{[['r_gift', '갖고 싶은 걸 하나 정해요'], ['o_coin', '저금통에 넣고 "모았어요"를 적어요'], ['r_heart', '보호자가 응원 카드를 보내 줘요'], ['r_trophy', '다 모으면 짠! 살 수 있어요']].map(([im, t], i) => <li key={i} style={{ '--i': i }}><span className="no">{i + 1}</span><Img n={im} />{t}</li>)}</ol></div>
      </div>
  );
}
function KMoa() { return <Screen h={<Hdr t="모으기" />}><MoaBody /></Screen>; }
/* 홈: 주간 일기를 쓸 때가 되면 띄워요 (지난주를 안 썼거나, 이번 주 목~일요일에 기록이 있을 때) */
function DiaryBanner({ dy, gd }) {
  if (!dy || dy.written || !dy.sum?.n) return null;
  const last = dy.weekEnd < gd, wd = new Date(gd + 'T00:00:00Z').getUTCDay();
  if (!last && ![4, 5, 6, 0].includes(wd)) return null;
  return (
    <button className="dyb tap mt12" onClick={() => go('diary')}>
      <i className="gv-o o1" /><i className="gv-o o2" />
      <Img n="o_diary" className="dyb-img bob" />
      <div className="grow"><span className="dyb-tag">{last ? '지난주 일기' : '이번 주 일기'}</span>
        <b>{last ? '지난주 일기를 아직 안 썼어!' : '일기 쓸 시간이야!'}</b>
        <span className="dyb-s">적은 기록 {dy.sum.n}개로 한 주를 돌아봐요</span></div>
      <span className="dyb-exp">+40<small>경험치</small></span>
    </button>
  );
}
/* 홈: 오늘의 기입장 */
function LedgerCard({ me, lg }) {
  const tdy = lg.entries.filter((e) => e.date === lg.gameDate), today = tdy.length;
  const [open, setOpen] = useState(false);
  return (
    <div className="card lg-home mt12">
      <div className="row" style={{ gap: 12 }}><Img n="o_notes" className="bob" style={{ width: 54 }} /><div className="grow"><div className="cap">{me.user.nickname}의 용돈기입장</div><b className="h3">{today ? `오늘 ${today}개 적었어요` : '오늘은 아직 안 적었어'}</b></div>
        {lg.streak > 0 && <span className="chip ye"><Img n="r_fire" className="ici burn" />{lg.streak}일 연속</span>}</div>
      {today > 0 && <><button className={cx('lg-fold mt12', open && 'on')} onClick={() => { haptic(5); setOpen(!open); }}>{open ? '오늘 기록 접기' : `오늘 적은 ${today}개 펼쳐 보기`}<Ico n="chev" size={16} /></button>
        {open && <div className="lg-foldl">{tdy.map((e) => <EntryRow key={e.id} e={e} onTap={() => entrySheet(e, true)} />)}</div>}</>}
      <div className="cap mt16" style={{ fontWeight: 800 }}>이번 주 내 돈</div>
      <div className="mt8"><MoneyFlow s={lg.sum} left={lg.left} home /></div>
      <div className="btns mt16"><button className="btn gray" onClick={() => go('requests')}>용돈 부탁</button><button className="btn shine" onClick={() => newEntry()}>기입장 적기</button></div>
    </div>
  );
}
const GF = {};
function GoalNew() {
  const [ps] = useData(() => api('/products'));
  const [f, setF] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (ps && !f) { const gp = ps.filter((p) => p.is_goal); setF(GF.init ? { ...GF } : { init: 1, pid: gp[0].id, name: gp[0].name, target: gp[0].price, icon: gp[0].image, cat: gp[0].category, days: 30, help: 0 }); } }, [ps]);
  useEffect(() => { if (f) Object.assign(GF, f); }, [f]);
  if (!ps || !f) return <Screen h={<Hdr t="새 모으기" />}><Skel /></Screen>;
  const set = (o) => setF((x) => ({ ...x, ...o }));
  const opts = [...ps.filter((p) => p.is_goal).map((p) => ({ id: p.id, name: p.name, price: p.price, image: p.image, category: p.category })), { id: 0, name: '직접 정하기', price: 20000, image: 'o_box', category: '기타' }];
  const save = run(async () => {
    if (!f.name.trim()) return toast('목표 이름을 써줘!', 'e_sweat');
    setBusy(true);
    try {
      const r = await api('/goals', { name: f.name, target: f.target, days: f.days, help: f.help, productId: f.pid || null, category: f.cat, icon: f.icon });
      Object.keys(GF).forEach((k) => delete GF[k]);
      if (r.autoApprovedBy) await celebrate({ img: 'p_rich', kind: 'money', title: '모으기 시작!', sub: `${r.autoApprovedBy}가 바로 승인했어요${r.help_amount ? `\n${won(r.help_amount)}원을 보태준대요` : ''}` });
      else toast('보호자에게 보냈어요!', 'o_mail');
      back();
    } finally { setBusy(false); }
  });
  const step = f.step || 0, N = 5, half = Math.floor(f.target / 2);
  const to = (n) => { haptic(); set({ step: n, dir: n > step ? 1 : -1 }); };
  const key = (fld) => (k) => { haptic(); setF((x) => { const max = fld === 'target' ? 2000000 : Math.floor(x.target / 2); const cur = String(x[fld] || ''); const v = Math.min(max, +(k === '←' ? cur.slice(0, -1) : cur === '0' ? k : cur + k) || 0); return fld === 'target' ? { ...x, target: v, help: Math.min(x.help, Math.floor(v / 2)) } : { ...x, [fld]: v }; }); };
  const Pad = ({ fld, max }) => <div className="numpad wz-pad">{[1, 2, 3, 4, 5, 6, 7, 8, 9, '00', 0, '←'].map((k) => <button key={k} onClick={() => key(fld)(String(k))}>{k === '←' ? <Ico n="bksp" size={24} /> : k}</button>)}</div>;
  const Q = ({ t, s: sub }) => <><div className="wz-q">{t}</div>{sub && <div className="wz-s">{sub}</div>}</>;
  const per = Math.ceil(Math.max(0, f.target - f.help) / f.days);
  const steps = [
    <><Q t={<>무엇을 위해<br />돈을 모아볼까?</>} s="갖고 싶은 걸 하나 골라줘" />
      <div className="wz-grid">{opts.map((o) => <button key={o.id} className={cx('tap', f.pid === o.id && 'sel')} onClick={() => { set({ pid: o.id, name: o.id ? o.name : '', target: o.price, icon: o.image, cat: o.category, help: 0, step: 1, dir: 1 }); haptic(); }}><Img n={o.image} /><span>{o.name}</span></button>)}</div></>,
    <><Q t={<>목표 이름을<br />정해줘</>} s="나중에 봐도 알 수 있게 써봐" />
      <div className="wz-center"><Img key={f.icon} n={f.icon} className="pop bob" style={{ width: 120, margin: '0 auto' }} /><input className="wz-inp" maxLength={30} value={f.name} placeholder="예: 새 자전거 사기" onChange={(e) => set({ name: e.target.value })} /><div className="cap center mt8">{f.name.length}/30</div></div></>,
    <><Q t={<>얼마를<br />모을까?</>} s="목표 금액을 입력해줘" />
      <div className="wz-amt"><b className={cx(!f.target && 'ph')}>{won(f.target)}</b>원</div>
      <div className="amt-q">{[10000, 50000, 100000].map((v) => <button key={v} onClick={() => set({ target: Math.min(2000000, f.target + v), help: Math.min(f.help, Math.floor((f.target + v) / 2)) })}>+{won(v / 10000)}만</button>)}</div>
      <Pad fld="target" max={2000000} /></>,
    <><Q t={<>언제까지<br />모아볼까?</>} s={`하루에 ${won(per)}원씩 모으면 돼요`} />
      <div className="wz-days">{[[7, '일주일'], [14, '2주'], [30, '한 달'], [60, '두 달']].map(([d, l]) => <button key={d} className={cx('tap', f.days === d && 'sel')} onClick={() => { set({ days: d }); haptic(); }}><b>{d}일</b><span>{l}</span></button>)}</div></>,
    <><Q t={<>보호자에게<br />도움을 받을까?</>} s={`목표의 절반(${won(half)}원)까지 보태 달라고 할 수 있어요`} />
      <div className="wz-amt sm"><b className={cx(!f.help && 'ph')}>{won(f.help)}</b>원</div>
      <div className="amt-q">{[[0, '혼자 모을래'], [1000, '1천원'], [5000, '5천원'], [half, '절반']].map(([v, l]) => <button key={l} onClick={() => set({ help: Math.min(half, v) })}>{l}</button>)}</div>
      <Pad fld="help" max={half} /></>,
    <><Q t={<>이렇게<br />모아볼게요!</>} s="보호자가 좋다고 하면 바로 시작돼요" />
      <div className="wz-sum"><Img n={f.icon} className="pop" style={{ width: 96, margin: '0 auto' }} /><div className="h2 center mt8">{f.name || '이름 없음'}</div>
        <div className="wz-kv"><span>목표 금액</span><b>{won(f.target)}원</b></div><div className="wz-kv"><span>기간</span><b>{f.days}일</b></div><div className="wz-kv"><span>보호자가 보태줄 돈</span><b>{won(f.help)}원</b></div><div className="wz-kv hl"><span>하루에 모을 돈</span><b className="blue">{won(per)}원</b></div></div></>,
  ];
  const ok = step === 1 ? f.name.trim().length > 0 : step === 2 ? f.target >= 1000 : true;
  const foot = step === 0 ? null : step === N ? <button className="btn big shine" disabled={busy} onClick={save}>보호자에게 승인 요청</button>
    : <button className="btn big" disabled={!ok} onClick={() => to(step + 1)}>{step === 2 && f.target < 1000 ? '1,000원 이상 입력해줘' : '다음'}</button>;
  return (
    <Screen h={<Hdr t="새 모으기" onBack={step ? () => to(step - 1) : undefined} />} foot={foot} bodyCls="wz">
      <div className="wz-prog"><i style={{ width: (step + 1) / (N + 1) * 100 + '%' }} /></div>
      <div className="pad wz-step" key={step} style={{ '--dir': f.dir || 1 }}>{steps[step]}</div>
    </Screen>
  );
}
function Goal({ p }) {
  const me = useMe();
  const [g] = useData(async () => { const gs = await api('/goals'); const x = gs.find((y) => y.id === p.id); if (!x) throw new Error('모으기를 찾을 수 없어요'); return x; }, [p.id]);
  const jar = useRef(), depBtn = useRef();
  const [flip, setFlip] = useState({});
  if (!g || !me) return <Screen h={<Hdr t="모으기" />}><Skel /></Screen>;
  const pct = Math.min(100, (g.saved + g.help_amount) / g.target * 100), left = g.target - g.saved - g.help_amount;
  const deposit = run(async () => {
    const v = await numpadSheet({ title: '얼마를 모았어?', sub: `목표까지 ${won(left)}원 남았어요\n진짜 저금통에 넣은 만큼 적어요`, max: left, quick: [500, 1000, 5000], ok: '모았어요 적기', img: 'o_piggycoin' });
    if (!v) return;
    const r = await api(`/goals/${g.id}/deposit`, { amount: v });
    await coinFly(depBtn.current, jar.current, Math.min(14, 4 + Math.round(v / 2000)));
    await refresh();
    if (r.success) await celebrate({ img: 'p_rich', vid: 'v_party', badge: 'r_trophy', kind: 'money', title: '모으기 성공!', sub: '목표 금액을 다 모았어요!\n이제 살 수 있어요', btn: '야호!' });
    else { gotExp(r.exp, jar.current); if (pct < 50 && (g.saved + g.help_amount + v) / g.target >= 0.5) setTimeout(() => peek('p_jump', '벌써 절반!'), 600); }
  });
  const abandon = run(async () => { if (!(await confirmBox('정말 그만둘까요?', '기입장에 적은 기록은 그대로 남아요\n모은 돈은 다른 데 써도 돼요', '그만두기', 'e_cry'))) return; await api(`/goals/${g.id}/abandon`, {}); toast('모으기를 그만뒀어요', 'o_piggy'); back(); });
  const buy = run(async () => { if (!(await confirmBox('모은 돈으로 샀어?', '진짜로 샀으면 눌러 줘\n기입장에 자동으로 적어 줄게', '샀어요!', 'p_gift'))) return; await api(`/goals/${g.id}/buy`, {}); await celebrate({ img: 'p_gift', badge: 'r_gift', kind: 'gift', title: '드디어 샀다!', sub: '꾹 참고 모은 돈이라\n더 값지지?\n기입장에도 적어 뒀어요' }); await refresh(); reflect(g.id); });
  const cheer = (c, e) => {
    const pp = rel(e.currentTarget); haptic(8);
    if (!c.read) { setFlip({ ...flip, [c.id]: true }); hearts(pp, 6); api(`/goals/${g.id}/cheers/read`, {}).catch(() => {}); }
    sheet(({ close }) => <><div className="chopen"><CheerCard sticker={c.sticker} from={c.from} msg={c.message} /></div><button className="btn mt16" onClick={() => close()}>고마워요!</button></>);
  };
  const foot = {
    active: <div className="btns"><button className="btn gray" onClick={abandon}>그만두기</button><button className="btn shine" ref={depBtn} onClick={deposit}>모았어요 적기</button></div>,
    success: <button className="btn shine green" onClick={buy}>모은 돈으로 샀어요</button>,
    requested: <button className="btn gray" onClick={abandon}>요청 취소</button>,
  }[g.status] || (!g.reflected && ['fail', 'purchased'].includes(g.status) ? <button className="btn" onClick={() => reflect(g.id)}>돌아보기 쓰고 경험치 +30</button> : null);
  const cheers = g.cheers || [];
  return (
    <Screen h={<Hdr t={g.name} />} foot={foot}>
      <div className="pad stg"><div className="center mt20"><span className={'st ' + g.status}>{statusLabel[g.status]}</span></div>
        <div className="mt32" ref={jar}><Jar pct={pct} /></div>
        <div className="center mt12"><b style={{ fontSize: 26 }}><Count n={g.saved + g.help_amount} id={'goal' + g.id} /></b><span className="sub"> / {won(g.target)}원</span></div>
        <div className="card mt16"><div className="kv"><span>내가 모은 돈</span><b>{won(g.saved)}원</b></div><div className="kv"><span>보호자가 보태줄 돈</span><b>{won(g.help_amount)}원</b></div>
          <div className="kv"><span>남은 금액</span><b className="blue">{won(Math.max(0, left))}원</b></div><div className="kv"><span>기간</span><b>{md(g.start_date)} ~ {md(g.end_date)}{g.status === 'active' ? ` (D-${Math.max(0, dday(g.end_date, me.family.gameDate))})` : ''}</b></div></div>
        {g.status === 'rejected' && <div className="mt12"><Say img="p_sad"><b>{g.reject_reason || ''}</b><br />{g.reject_message || ''}</Say></div>}
        {cheers.length > 0 && <><div className="h3 mt24">응원 카드 {cheers.length}</div><div className="chgrid mt12">{cheers.map((c) => { const isNew = !(flip[c.id] || c.read); return (
          <button key={c.id} onClick={(e) => cheer(c, e)}><CardCover c={cardOf(c.sticker)} mini msg={c.message} />{isNew && <span className="new">NEW</span>}<span className="from">{c.from}의 응원</span></button>); })}</div></>}
      </div>
    </Screen>
  );
}
const reflect = (id) => sheet(({ close }) => {
  const [mood, setMood] = useState(null);
  const [a, setA] = useState({ hard: '', next: '' });
  const save = run(async () => { if (!mood) return toast('기분을 골라줘!', 'f_worried'); const r = await api(`/goals/${id}/reflect`, { mood, answers: a }); close(); gotExp(r.exp); refresh(); });
  return (<><div className="h3 center">모으기를 돌아보자</div><div className="fish mt16">{MOODS.map(([k, l, im]) => <button key={k} className={mood === k ? 'sel' : ''} onClick={() => setMood(k)}><Img n={im} />{l}</button>)}</div>
    <div className="qbox mt12"><div className="q">모으면서 가장 힘들었던 점은?</div><textarea rows={2} maxLength={200} value={a.hard} onChange={(e) => setA({ ...a, hard: e.target.value })} /></div>
    <div className="qbox mt8"><div className="q">다음엔 어떻게 해볼까?</div><textarea rows={2} maxLength={200} value={a.next} onChange={(e) => setA({ ...a, next: e.target.value })} /></div><button className="btn mt16" onClick={save}>저장하기</button></>);
});

/* ── 핀구탐정 ── */
// 처음: 보호자에게 허락 요청 / 다 잃었을 때: 투자 일기를 쓰고 채워달라고 요청
async function askStart() {
  if (!(await confirmBox('보호자에게 허락 받을까?', '보호자가 허락하고 모의투자금을 주면\n주식 탐정을 시작할 수 있어요', '허락 요청하기', 'p_det_mag'))) return;
  const r = await api('/stock/ask', {});
  if (r.auto) { await celebrate({ img: 'p_det_mag', kind: 'love', title: '주식 탐정 시작!', sub: `${r.from}${pp(r.from, '이', '가')} 허락하고\n모의투자금 ${won(r.amount)}원을 줬어요`, btn: '수사 시작' }); refresh(); }
  else { toast('보호자에게 허락해 달라고 했어요', 'i_letter'); refresh(); }
}
const AMTS = [10000, 30000, 50000];
const askRefill = () => sheet(({ close }) => {
  const [a, setA] = useState({ amount: 30000, feeling: '', plan: '' });
  const ok = a.feeling.trim().length >= 10 && a.plan.trim().length >= 5;
  const send = run(async () => {
    const r = await api('/stock/ask', a); close();
    if (r.auto) { await celebrate({ img: 'p_det_mag', kind: 'love', title: '다시 채웠어요!', sub: `${r.from}${pp(r.from, '이', '가')} 일기를 읽고\n모의투자금 ${won(r.amount)}원을 줬어요`, btn: '좋아요' }); }
    else toast('보호자에게 일기와 부탁을 보냈어요', 'i_letter');
    refresh();
  });
  return (<><div className="np-head"><Img n="o_diary" className="pop" /><div><div className="np-t">투자 일기 쓰고 채워달라고 하기</div><div className="np-s">보호자가 일기를 읽고 모의투자금을 줘요</div></div></div>
    <div className="cap mt16">얼마나 필요해?</div>
    <div className="amtc mt8">{AMTS.map((v) => <button key={v} className={a.amount === v ? 'sel' : ''} onClick={() => setA({ ...a, amount: v })}>{won(v)}원</button>)}</div>
    <div className="qbox mt12"><div className="q">투자하면서 느낀 점</div><textarea rows={3} maxLength={300} placeholder="예) 뉴스만 보고 샀는데 주가가 내려서 속상했어" value={a.feeling} onChange={(e) => setA({ ...a, feeling: e.target.value })} /><div className="tcnt">{a.feeling.trim().length < 10 ? `${10 - a.feeling.trim().length}글자 더 써줘` : `${a.feeling.length}/300`}</div></div>
    <div className="qbox mt8"><div className="q">다음엔 어떻게 해볼래?</div><textarea rows={2} maxLength={200} placeholder="예) 단서를 다 모으고 나서 살래" value={a.plan} onChange={(e) => setA({ ...a, plan: e.target.value })} /><div className="tcnt">{a.plan.trim().length < 5 ? `${5 - a.plan.trim().length}글자 더 써줘` : `${a.plan.length}/200`}</div></div>
    <button className="btn big mt16" disabled={!ok} onClick={send}>채워달라고 하기</button></>);
});
function MockAct({ s }) {
  if (!s.allowed) return null;
  if (s.pending) return <div className="mockn wait mt12"><Img n="i_wait" className="ici" />{s.pending.kind === 'start' ? '보호자의 허락을 기다리고 있어요' : '보호자가 투자 일기를 읽고 있어요'}</div>;
  if (s.balance < s.refillUnder) return <><div className="mockn mt12">모의투자금이 거의 없어요. 투자 일기를 쓰면 보호자에게 다시 채워달라고 할 수 있어요.</div><button className="btn sm org mt12" style={{ width: '100%' }} onClick={askRefill}>투자 일기 쓰고 채워달라고 하기</button></>;
  return (
    <div className="mocksep mt12">
      <span className="ms-t">모의투자금은 <b>진짜 돈이 아닌 가상 돈</b>이에요</span>
    </div>
  );
}
function LockBanner({ s }) {
  if (s.allowed) return null;
  const np = !s.hasParent, wait = !!s.pending;
  const st = np ? 0 : wait ? 2 : 1;
  const nudge = run(async () => { await api('/stock/nudge', {}); toast('보호자에게 다시 알렸어요', 'i_letter'); });
  return (
    <div className="lockban mt12">
      <div className="row"><Img n={np ? 'p_family' : wait ? 'i_wait' : 'p_det_mag'} className="bob" style={{ width: 64 }} /><div className="grow">
        <b>{np ? '먼저 보호자와 연결해요' : wait ? '보호자의 허락을 기다리고 있어요' : '보호자 허락이 필요해요'}</b>
        <div className="cap mt4">{np ? '가족이 연결되면 주식 탐정을 허락받을 수 있어요' : wait ? '보호자가 허락하고 모의투자금을 주면 바로 사건이 열려요' : '허락과 함께 모의투자금을 받으면 사건을 풀 수 있어요'}</div></div></div>
      <div className="lsteps">{['가족 연결', '허락 요청', '투자금 받기', '수사 시작'].map((t, i) => <span key={t} className={i < st ? 'done' : i === st ? 'on' : ''}>{t}</span>)}</div>
      {np ? <button className="btn mt12" style={{ width: '100%' }} onClick={() => go('family')}>가족 연결하러 가기</button>
        : wait ? <button className="btn white mt12" style={{ width: "100%", color: "#FF7A5A" }} onClick={nudge}>보호자에게 다시 알리기</button>
        : <button className="btn org mt12" style={{ width: '100%' }} onClick={run(askStart)}>보호자에게 허락 요청하기</button>}
    </div>);
}
const lockPop = (s) => (s.hasParent ? run(askStart)() : confirmBox('먼저 보호자와 연결해요', '가족이 연결되면\n주식 탐정을 허락받을 수 있어요', '가족 연결하러 가기', 'p_family').then((ok) => ok && go('family')));
const STAB = {};
const diff = (lv) => (lv <= 3 ? ['쉬움', 1] : lv <= 6 ? ['보통', 2] : ['어려움', 3]);
function CaseRow({ c, s }) {
  const n = c.note, noPerm = !s.allowed, lvLock = s.level < c.unlock_level, lock = !n && (noPerm || lvLock);
  const st = !n ? (noPerm ? (lvLock ? `보호자 허락 + Lv.${c.unlock_level}${pp(c.unlock_level, '이', '가')} 되면 열려요` : '보호자가 허락하면 열려요') : lvLock ? `Lv.${c.unlock_level}${pp(c.unlock_level, '이', '가')} 되면 열려요` : '아직 수사 전이에요') : !c.closed ? `${c.notes.length}곳 추리 중, ${md(n.result_on)}에 결과${c.notes.length < c.companies.length ? ', 더 추리할 수 있어요' : ''}` : c.notes.some((x) => x.success) ? `${c.notes.length}곳 중 ${c.notes.filter((x) => x.success).length}곳 추리 성공` : '추리가 빗나갔어요';
  const [dl, dn] = diff(c.unlock_level);
  const tap = () => {
    if (!lock) return go('case', { id: c.id });
    if (lvLock && !noPerm) return toast(`Lv.${c.unlock_level}${pp(c.unlock_level, '이', '가')} 되면 열려요! 경험치를 더 모아 봐요`, 'i_lock');
    if (!s.pending) return lockPop(s);
    confirmBox('허락을 기다리고 있어요', '보호자가 허락하고 투자금을 주면\n사건이 열려요', '다시 알리기', 'i_wait').then((ok) => ok && run(async () => { await api('/stock/nudge', {}); toast('보호자에게 다시 알렸어요', 'i_letter'); })());
  };
  return (
    <div className={cx('case sm tap mt12', lock && 'lockd')} style={{ backgroundImage: `url(/assets/${c.seq % 2 ? 'bg_det_room' : 'bg_case'}.jpg)` }} onClick={tap}>
      {n ? <span className={cx('seal', c.notes.some((x) => x.success) && 'win')}>{!c.closed ? '결과 기다리는 중' : c.notes.some((x) => x.success) ? '해결' : '실패'}</span> : lvLock && <span className="lvseal"><Img n="i_lock" />Lv.{c.unlock_level}</span>}
      <div className="ct"><span className="row" style={{ gap: 6 }}><span className="chip wh">사건 {c.seq}</span><span className={cx('dfc', 'd' + dn)}>{dl} {'★'.repeat(dn)}</span></span><b>{c.title}</b><div className="cap" style={{ color: '#D8DEF5' }}>{st}</div></div></div>);
}
function KCases() {
  const [s] = useData(() => api('/stock'));
  const H = <Hdr t="사건 수첩" style={{ color: '#fff' }} />;
  if (!s) return <Screen h={H}><Skel /></Screen>;
  const solved = s.cases.filter((c) => c.note);
  const got = new Set(solved.flatMap((c) => c.clues.map((k) => c.id + ':' + k.key)));
  const all = s.cases.flatMap((c) => c.clues.map((k) => ({ ...k, id: c.id + ':' + k.key })));
  const G = [['쉬움', 'Lv.1~3, 단서 2개, OX와 초성 퀴즈', 1, 3], ['보통', 'Lv.4~6, 단서 3개, 골라 풀기', 4, 6], ['어려움', 'Lv.7~9, 단서 3개, 보기 4개, 신호가 섞여 있어요', 7, 99]];
  return (
    <Screen h={H}>
      <div className="pad stg">
        <div className="dkcard cshd"><Img n="p_det_mag" className="bob" /><div className="grow"><span className="mockb">지금 Lv.{s.level}</span><div className="h2 mt4">해결한 사건 {s.cases.filter((c) => c.closed).length}/{s.cases.length}</div><div className="cap mt4">레벨이 오를수록 더 어려운 사건이 열려요</div></div></div>
        {G.map(([t, d, a, b], gi) => (
          <div key={t}><div className="cgh mt24"><span className={cx('dfc', 'd' + (gi + 1))}>{t} {'★'.repeat(gi + 1)}</span><span className="cap">{d}</span></div>
            {s.cases.filter((c) => c.unlock_level >= a && c.unlock_level <= b).map((c) => <CaseRow key={c.id} c={c} s={s} />)}</div>))}
        <div className="between mt32 skh"><b className="h3"><Img n="o_notes" className="shi" />단서 도감</b><span className="cap">{got.size}/{all.length}</span></div>
        <div className="cap mt4">사건을 해결하면 단서 카드가 모여요. 눌러서 다시 읽어 봐요</div>
        <div className="dex mt12">{all.map((k) => got.has(k.id)
          ? <button key={k.id} onClick={() => hintBox(k.body, k.title, k.image)}><Img n={k.image} /><b>{k.title}</b></button>
          : <button key={k.id} className="no" onClick={() => toast('사건을 해결하면 모을 수 있어요', 'o_q')}><Img n="o_q" /><b>?</b></button>)}</div>
      </div>
    </Screen>
  );
}
function KStock() {
  const [s] = useData(() => api('/stock'));
  const [tabSel, setTab] = useState(null);
  useEffect(() => {
    if (!s || s.allowed || s.pending) return;
    try { if (sessionStorage.getItem('fg_lockpop')) return; sessionStorage.setItem('fg_lockpop', '1'); } catch { /* */ }
    const t = setTimeout(() => lockPop(s), 500);
    return () => clearTimeout(t);
  }, [!!s]);
  if (!s) return <Screen h={<TopBar title="핀구탐정" dark />}><Skel /></Screen>;
  const val = s.holdings.reduce((a, h) => a + h.price * h.qty, 0);
  const pv = s.holdings.reduce((a, h) => a + (h.prevPrice ?? h.price) * h.qty, 0), dv = val - pv, dp = pv ? dv / pv * 100 : 0;
  const sell = (h, e) => run(async () => {
    const t = e.currentTarget;
    if (!(await confirmBox(`${h.name} 주식을 모두 팔까요?`, '지금 가격으로 팔고\n모의투자금으로 받아요', '팔기', 'p_chart'))) return;
    const r = await api('/stock/sell', { companyId: h.companyId });
    const p = rel(t); floatText(p.x, p.y, `${r.profit >= 0 ? '+' : ''}${won(r.profit)}원`, r.profit >= 0 ? '#FF5A5A' : '#4D8DFF');
    await coinFly(t, { x: center().x, y: 60 }, 8);
    if (r.profit > 0) { confetti(40); stickerBurst(p, ['r_rocket', 'o_coinup', 'e_cool', 'r_sparkle'], 8); }
    toast(`모의투자금 ${won(r.total)}원이 들어왔어요`, 'o_coinup'); refresh();
  })();
  const diaries = (s.requests || []).filter((r) => r.kind === 'refill');
  const tab = tabSel || STAB.v || (s.holdings.length ? 'own' : 'case');
  const solvedN = s.cases.filter((c) => c.closed).length; // 결과가 나온 사건만 '해결'
  const open = (c) => s.allowed && s.level >= c.unlock_level;
  const now = [...s.cases.filter((c) => c.note && !c.closed), ...s.cases.filter((c) => !c.note && open(c))].slice(0, 2);
  const nextLock = s.cases.find((c) => s.level < c.unlock_level);
  return (
    <Screen h={<TopBar title="핀구탐정" dark />}>
      <div className="pad stg"><div className="dkcard mockh"><div className="row"><Img n="p_det" className="bob" style={{ width: 76 }} /><div className="grow"><span className="mockb">모의투자금</span><div className="h2 mt4"><Count n={s.balance} id="mockbal" />원</div><div className="cap mt4">보유 주식 가치 {won(val)}원</div>
              {s.holdings.length > 0 && <div className={cx('mk-day', dv > 0 ? 'up' : dv < 0 ? 'dn' : '')}><span>어제보다</span><b>{dv > 0 ? '▲ ' : dv < 0 ? '▼ ' : ''}{won(Math.abs(dv))}원</b>{dv !== 0 && <em>{dv > 0 ? '+' : '-'}{Math.abs(dp).toFixed(1)}%</em>}{dv === 0 && <em>그대로예요</em>}</div>}</div></div>
          <MockAct s={s} /></div>
        <LockBanner s={s} />
        <div className="seg stabs mt20">{[['own', '내 주식', s.holdings.length], ['case', '사건 수첩', `${solvedN}/${s.cases.length}`]].map(([k, l, n]) => <button key={k} className={cx(tab === k && 'on')} onClick={() => { haptic(6); STAB.v = k; setTab(k); }}>{l} <small>{n}</small></button>)}</div>
        {tab === 'own' ? <>
          {s.holdings.length > 0 && <div className="between mt16 skh"><span className="cap">{s.holdings.length}종목 가지고 있어요</span><b className="cap" style={{ color: '#fff' }}>총 {won(val)}원</b></div>}
          {s.holdings.length ? s.holdings.map((h) => {
            const pf = (h.price - h.avgPrice) * h.qty, pct = (h.price / h.avgPrice - 1) * 100, col = pf > 0 ? '#FF5A5A' : pf < 0 ? '#4D8DFF' : '#fff';
            return (
              <div key={h.companyId} className="dkcard hold mt12"><Img n={h.image} className="hi" /><div className="grow"><b>{h.name}</b><div className="cap">{h.qty}주를 평균 {won(h.avgPrice)}원에 샀어요</div>
                <div className="hv"><span>{won(h.price * h.qty)}원</span><b style={{ color: col }}>{pf !== 0 && <Ico n={pf > 0 ? 'up' : 'down'} size={11} />}{pf > 0 ? '+' : ''}{won(pf)}원 ({pct.toFixed(1)}%)</b></div></div>
                <button className="btn xs sellb" onClick={(e) => sell(h, e)}>팔기</button></div>);
          }) : <div className="dkcard hold empty mt16"><Img n="p_det_mag" className="hi" /><div className="grow"><b>아직 가진 주식이 없어요</b><div className="cap">사건을 해결하면 주식을 살 수 있어요</div></div><button className="btn xs sellb" onClick={() => { STAB.v = 'case'; setTab('case'); }}>사건 보기</button></div>}
          {diaries.length > 0 && <><div className="h3 mt24">내 투자 일기</div>{diaries.map((r) => (
            <div key={r.id} className="dkcard idiary mt12"><div className="row"><span className="cap">{md(r.game_date)}</span><span className={cx('chip', r.status === 'approved' ? 'okchip' : 'wh')}>{r.status === 'approved' ? `${won(r.charged)}원 받음` : '읽는 중'}</span></div>
              <p className="mt8">{r.feeling}</p><div className="nx mt8"><b>다음엔</b>{r.plan}</div></div>))}</>}
        </> : <>
          <div className="cprog mt16"><div className="between"><b>해결한 사건 <em>{solvedN}</em> / {s.cases.length}</b><span>지금 Lv.{s.level}</span></div><div className="bar"><i style={{ width: `${solvedN / s.cases.length * 100}%` }} /></div></div>
          {now.length ? now.map((c) => <CaseRow key={c.id} c={c} s={s} />) : (!s.allowed ? <div className="dkcard hold empty mt12"><Img n="i_lock" className="hi" /><div className="grow"><b>아직 사건이 잠겨 있어요</b><div className="cap">보호자가 허락하면 사건 1부터 풀 수 있어요</div></div></div>
            : <div className="dkcard hold empty mt12"><Img n="p_trophy" className="hi" /><div className="grow"><b>열린 사건을 다 풀었어요!</b><div className="cap">레벨을 올리면 새 사건이 열려요</div></div></div>)}
          {nextLock && <div className="nxcase mt12"><Img n="i_lock" /><div className="grow"><b>Lv.{nextLock.unlock_level}{pp(nextLock.unlock_level, '이', '가')} 되면 새 사건이 열려요</b><span>'{nextLock.title}', 난이도 {diff(nextLock.unlock_level)[0]}</span><small>퀴즈, 저금, 소비일기로 경험치를 모아 레벨을 올려요</small></div></div>}
          <button className="btn mt16 morecase" onClick={() => go('k_cases')}>사건 더 해결하러 가기<small>전체 {s.cases.length}개</small></button>
        </>}
      </div>
    </Screen>
  );
}
function PriceCmp({ avg, now }) {
  const d = (now / avg - 1) * 100, up = d >= 0;
  return (
    <div className="pcmp mt12"><div><span>3개월 평균 가격</span><b>{won(avg)}원</b></div><i><Ico n="arr" size={18} /></i><div className="now"><span>지금 가격</span><b>{won(now)}원</b><em className={up ? 'up' : 'dn'}><Ico n={up ? 'up' : 'down'} size={11} />{Math.abs(d).toFixed(1)}%</em></div></div>
  );
}
const CS = {};
function Case({ p }) {
  const [d] = useData(async () => { const s = await api('/stock'); return { c: s.cases.find((x) => x.id === p.id), s }; }, [p.id]);
  const ck = p.id + (p.more ? 'm' : '');
  const [st, setSt] = useState(() => CS[ck] || { step: 0, flip: {}, solved: {}, co: null, pred: null, qty: 1, reason: '' });
  const [busy, setBusy] = useState(false);
  const body = useRef();
  useEffect(() => { CS[ck] = st; }, [st]);
  useEffect(() => { if (d && p.more && st.step < 2) setSt((x) => ({ ...x, step: 2, solved: Object.fromEntries(d.c.clues.map((k) => [k.key, 1])) })); }, [d]);
  if (!d) return <Screen h={<Hdr t="사건 파일" style={{ color: '#fff' }} />}><Skel /></Screen>;
  const { c, s } = d;
  const H = <Hdr t={c.title} style={{ color: '#fff' }} />;
  if (c.note && (c.closed || !p.more)) return <CaseResult c={c} H={H} />;
  if (p.more && st.step < 2) return <Screen h={H}><Skel /></Screen>;
  const done = new Set(c.notes.map((n) => n.company_id));
  if (!s.allowed) return <Screen h={H}><div className="pad center mt32"><Img n="i_lock" style={{ width: 90, margin: '0 auto' }} /><div className="h3 mt16" style={{ color: '#fff' }}>보호자가 허락하면 열려요</div><button className="btn mt20" onClick={() => go('k_stock')}>돌아가기</button></div></Screen>;
  if (s.level < c.unlock_level) return <Screen h={H}><div className="pad center mt32"><Img n="i_lock" style={{ width: 90, margin: '0 auto' }} /><div className="h3 mt16" style={{ color: '#fff' }}>Lv.{c.unlock_level}{pp(c.unlock_level, '이', '가')} 되면 열려요</div><div className="cap mt8">경험치를 모아 레벨을 올려 봐요</div><button className="btn mt20" onClick={() => go('k_cases')}>사건 수첩으로</button></div></Screen>;
  const set = (o) => setSt((x) => ({ ...x, ...o }));
  const next = () => { set({ step: st.step + 1 }); if (body.current) body.current.scrollTop = 0; };
  const prev = () => { set({ step: st.step - 1 }); if (body.current) body.current.scrollTop = 0; };
  const sk = Math.min(st.step, 3);
  const steps = ['사건 읽기', '단서 모으기', '회사 고르기', '주가 예측'];
  const head = <div className="stepper">{steps.map((x, i) => <span key={i} style={{ display: 'contents' }}>{i > 0 && <b className={i <= sk ? 'on' : ''} />}<i className={i <= sk ? 'on' : ''}>{i + 1}</i></span>)}</div>;
  const quiz = (k) => sheet(({ close }) => {
    const q = k.quiz, opts = q.kind === 'ox' ? ['O', 'X'] : q.options, sh = [...k.key].reduce((t, ch) => t + ch.charCodeAt(0), 0) % opts.length, ord = opts.map((_, i) => (i + sh) % opts.length);
    const ans = async (a, e) => {
      const ok = String(a) === String(q.answer);
      stamp(ok, 800);
      if (!ok) { shake(e.currentTarget); await sleep(650); await hintBox(k.body, '앗, 단서 카드를 다시 읽어볼까?', 'p_det_mag'); quiz(k); return; }
      await sleep(700); close();
      setSt((x) => ({ ...x, solved: { ...x.solved, [k.key]: 1 } }));
      setTimeout(() => { const card = document.querySelector(`.pg:not(.hid) .clue3d[data-k="${k.key}"]`); if (card) { const pp = rel(card); stickerBurst(pp, ['o_q', 'r_sparkle', 'e_wow'], 7); floatText(pp.x, pp.y, '단서 획득!'); } }, 100);
    };
    return (<><div className="center"><Img n={k.image} className="pop" style={{ width: 70, margin: '0 auto' }} /><div className="cap mt8">단서 퀴즈</div><div className="h2 mt4">{k.title}</div><div className="h3 mt12" style={{ fontWeight: 700 }}>{q.q}</div>{q.hint && <div className="chip ye mt8">초성 {q.hint}</div>}</div>
      {q.kind === 'ox' ? <div className="oxbig mt16" style={{ padding: '0 30px' }}><button className="o" onClick={(e) => ans('O', e)}>O</button><button className="x" onClick={(e) => ans('X', e)}>X</button></div>
        : <div className="opts mt16">{ord.map((i) => <button key={i} className="gopt" onClick={(e) => ans(q.kind === 'choice' ? i : opts[i], e)}>{opts[i]}</button>)}</div>}</>);
  }, { center: true });
  const submit = run(async () => {
    setBusy(true);
    try {
      const r = await api('/stock/submit', { caseId: c.id, companyId: st.co, prediction: st.pred, qty: st.qty, reason: st.reason, clues: Object.keys(st.solved), quizScore: Object.keys(st.solved).length });
      delete CS[ck];
      await celebrate({ img: 'p_det_mag', badge: 'r_stamp', kind: 'fire', title: '추리 제출 완료!', sub: `주식을 샀어요! 결과는 ${md(r.resultOn)}에 나와요\n결과 전까지 다른 회사도 추리할 수 있어요`, btn: '확인' });
      await refresh(); gotExp(r.exp);
    } finally { setBusy(false); }
  });
  let b, f;
  const co = c.companies.find((x) => x.id === st.co);
  if (st.step === 0) {
    b = <><div className="tape" /><div className="pad mt20"><div className="paper"><div className="paperhd"><b>핀구 일보</b><span>{md(s.gameDate)}</span></div><div className="h2 mt8" style={{ color: 'var(--dark)' }}>{c.title}</div><TypeWriter text={c.news} className="mt12" style={{ fontSize: 15, lineHeight: 1.7, textAlign: 'left' }} /></div>
      <div className="mt20" style={{ position: 'relative' }}><Say img="p_det_mag">수상한데…? 단서를 모아서 어떤 회사 주가가 오를지 추리해보자!</Say></div></div></>;
    f = <button className="btn shine" onClick={next}>수사 시작하기</button>;
  } else if (st.step === 1) {
    const all = c.clues.every((k) => st.solved[k.key]);
    b = <div className="pad"><div className="sub">카드를 눌러 단서를 뒤집고, 퀴즈를 풀어 단서를 얻어요</div>{c.clues.map((k, i) => (
      <div key={k.key} data-k={k.key} className={cx('clue3d mt16', st.flip[k.key] && 'on')} onClick={(e) => { if (e.target.closest('button')) return; set({ flip: { ...st.flip, [k.key]: !st.flip[k.key] } }); haptic(6); }}><div className="in">
        <div className="f"><Img n="o_q" />단서 카드 {i + 1}<div className="cap mt4">눌러서 뒤집기</div></div>
        <div className="b"><Img n={k.image} /><b className="h3">{k.title}</b><div className="sub mt4" style={{ color: 'var(--g700)' }}>{k.body}</div>
          {st.solved[k.key] ? <span className="chip mt8 okchip"><Img n="i_check" />단서 획득</span> : <button className="btn xs mt8" onClick={() => quiz(k)}>퀴즈 풀고 단서 얻기</button>}</div></div></div>))}</div>;
    f = <button className={cx('btn', all && 'shine')} disabled={!all} onClick={next}>{all ? '회사 조사하러 가기' : `단서 ${Object.keys(st.solved).length}/${c.clues.length}`}</button>;
  } else if (st.step === 2) {
    b = <div className="pad"><div className="sub">{done.size ? `이미 ${done.size}곳을 추리했어요. 다른 회사도 조사해 볼까?` : '사건과 관련된 회사예요. 어느 회사를 조사할까?'}</div>
      <div className="cpick mt12">{c.companies.map((x) => <button key={x.id} className={cx(st.co === x.id && 'sel', done.has(x.id) && 'dn')} onClick={() => (done.has(x.id) ? toast('이미 추리한 회사예요', 'i_check') : set({ co: x.id }))}>{done.has(x.id) && <em className="cdone">추리함</em>}<Img n={x.image} />{x.name}<span className="cap">{won(x.price)}원</span></button>)}</div>
      {co && <div className="ccard mt16" key={co.id} style={{ animation: 'pop .4s' }}><Img n={co.image} /><div className="h2">{co.name}</div><div className="def">{co.info.desc}</div>
        <div className="cinfo mt16"><div><span>업종</span><b>{co.info.sector}</b></div><div><span>재무 건강</span><b>{co.info.fin}등급</b></div><div><span>성장성</span><b className={co.info.grow === '높음' ? 'hi' : ''}>{co.info.grow}</b></div></div>
        <PriceCmp avg={co.info.avg3m} now={co.price} /></div>}</div>;
    f = <button className="btn" disabled={!co} onClick={next}>이 회사로 추리하기</button>;
  } else {
    const cost = co.price * st.qty, left = s.balance - cost, over = left < 0;
    const Q = ({ n, children }) => <div className="wzq"><span className="wzn">주가 예측 {n}/4</span><div className="h1 mt8">{children}</div></div>;
    const Foot = ({ children }) => <div className="btns"><button className="btn gray" onClick={prev}>이전</button>{children}</div>;
    const coRow = <div className="dkcard row mt16"><Img n={co.image} style={{ width: 52 }} /><div className="grow"><b>{co.name}</b><div className="cap">1주 {won(co.price)}원</div></div></div>;
    if (st.step === 3) {
      b = <div className="pad"><Q n={1}>내일 {co.name} 주가는{'\n'}어떻게 될까?</Q>{coRow}
        <div className="pbig mt16"><button className={cx('u', st.pred === 'up' && 'sel')} onClick={() => { set({ pred: 'up' }); haptic(6); }}><Img n="i_up" /><b>오른다</b><span>더 비싸질 거야</span></button>
          <button className={cx('d', st.pred === 'down' && 'sel')} onClick={() => { set({ pred: 'down' }); haptic(6); }}><Img n="i_down" /><b>내린다</b><span>더 싸질 거야</span></button></div></div>;
      f = <Foot><button className="btn" disabled={!st.pred} onClick={next}>다음</button></Foot>;
    } else if (st.step === 4) {
      b = <div className="pad"><Q n={2}>몇 주 살까?</Q>{coRow}
        <div className="dkcard mt12"><div className="qty"><button onClick={() => set({ qty: Math.max(1, st.qty - 1) })}><Ico n="minus" size={22} /></button><span key={st.qty} className="bump">{st.qty}주</span><button onClick={() => set({ qty: Math.min(50, st.qty + 1) })}><Ico n="plus" size={22} /></button></div>
          <div className="qpick mt12">{[1, 3, 5, 10].map((q) => <button key={q} className={st.qty === q ? 'sel' : ''} onClick={() => set({ qty: q })}>{q}주</button>)}</div>
          <div className="qsum mt12"><div><span>내야 할 돈</span><b>{won(cost)}원</b></div><div><span>내 모의투자금</span><b>{won(s.balance)}원</b></div><div><span>사고 나면 남는 돈</span><b className={over ? 'bad' : ''}>{over ? '부족해요' : won(left) + '원'}</b></div></div></div>
        <div className="mockn mt12">{over ? (s.balance < s.refillUnder ? '모의투자금이 거의 없어요. 투자 일기를 쓰면 다시 채워달라고 할 수 있어요.' : '모의투자금이 모자라요. 수량을 줄여봐!') : '모의투자금은 진짜 돈이 아닌 가상 돈이에요'}</div>
        {over && s.balance < s.refillUnder && !s.pending && <button className="btn sm org mt12" style={{ width: '100%' }} onClick={() => askRefill().then(() => go('k_stock'))}>투자 일기 쓰고 채워달라고 하기</button>}</div>;
      f = <Foot><button className="btn" disabled={over} onClick={next}>다음</button></Foot>;
    } else if (st.step === 5) {
      const tips = c.clues.filter((k) => st.solved[k.key]).map((k) => k.title);
      b = <div className="pad"><Q n={3}>왜 그렇게{'\n'}생각해?</Q><div className="sub mt8" style={{ color: '#C9D2EE' }}>모은 단서를 눌러서 이유를 써봐</div>
        <div className="qpick tips mt12">{tips.map((t) => <button key={t} onClick={() => set({ reason: (st.reason ? st.reason.trim() + ' ' : '') + `${t} 때문에` })}>{t}</button>)}</div>
        <textarea className="dkinp mt12" rows={5} maxLength={200} placeholder={`예) ${tips[0] || '단서'} 때문에 ${st.pred === 'up' ? '사람들이 더 많이 살 것 같아' : '사람들이 덜 살 것 같아'}`} value={st.reason} onChange={(e) => set({ reason: e.target.value })} />
        <div className="cap mt4" style={{ textAlign: 'right', color: '#9AA6CC' }}>{st.reason.length}/200</div></div>;
      f = <Foot><button className="btn" disabled={st.reason.trim().length < 5} onClick={next}>{st.reason.trim().length < 5 ? '5글자 이상 써줘' : '다음'}</button></Foot>;
    } else {
      b = <div className="pad"><Q n={4}>이대로{'\n'}제출할까?</Q>
        <div className="dkcard mt16 wzsum"><div className="row"><Img n={co.image} style={{ width: 48 }} /><b className="grow">{co.name}</b><span className={cx('pdc', st.pred)}><Img n={st.pred === 'up' ? 'i_up' : 'i_down'} />{st.pred === 'up' ? '오른다' : '내린다'}</span></div>
          <div className="qsum mt12"><div><span>살 수량</span><b>{st.qty}주</b></div><div><span>내야 할 돈</span><b>{won(cost)}원</b></div><div><span>남는 모의투자금</span><b>{won(left)}원</b></div></div>
          <div className="wzr mt12"><span>추리 이유</span><p>{st.reason}</p></div></div>
        <div className="mockn mt12">제출하면 바꿀 수 없어요. 결과는 내일 나와요!</div></div>;
      f = <Foot><button className="btn shine" disabled={busy || over} onClick={submit}>제출하고 주식 사기</button></Foot>;
    }
  }
  return <Screen h={<>{H}{head}</>} foot={f} bodyRef={body}><div key={st.step} className="stepin">{b}</div></Screen>;
}
function NoteCard({ n, co }) {
  const pct = +n.result_pct, up = pct >= 0, to = Math.round(co.price * (1 + pct / 100));
  const pts = [co.price, co.price * (1 + pct * 0.15 / 100), co.price * (1 - pct * 0.1 / 100), co.price * (1 + pct * 0.5 / 100), co.price * (1 + pct * 0.4 / 100), to];
  const mn = Math.min(...pts), mx = Math.max(...pts), y = (v) => 110 - (v - mn) / (mx - mn || 1) * 90;
  const dd = pts.map((v, i) => `${i ? 'L' : 'M'}${i * 60} ${y(v).toFixed(1)}`).join(' ');
  return (
    <div className="dkcard mt12 ncard" style={{ textAlign: 'left' }}>
      <div className="row"><Img n={co.image} style={{ width: 40 }} /><b className="grow">{co.name}</b><span className={cx('nres', n.success ? 'ok' : 'no')}>{n.success ? '성공' : '빗나감'}</span></div>
      <div className="between mt8"><div className={cx('ticker', up ? 'up' : 'down')}><Ico n={up ? 'up' : 'down'} size={22} /> <Count n={Math.abs(pct)} fmt={(v) => v.toFixed(1)} />%</div><span className="cap">{won(co.price)} <Ico n="arr" size={12} /> {won(to)}원</span></div>
      <svg className="chart mt8" viewBox="-5 0 310 120" width="100%" height="100"><path className="ar" d={`${dd} L300 120 L0 120Z`} fill={up ? 'rgba(255,90,90,.15)' : 'rgba(77,141,255,.15)'} /><path className="ln" d={dd} fill="none" stroke={up ? '#FF5A5A' : '#4D8DFF'} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <div className="nmine mt8"><span className="cap">나의 추리</span><b style={{ color: n.prediction === 'up' ? '#FF7A7A' : '#7FAEFF' }}><Ico n={n.prediction === 'up' ? 'up' : 'down'} size={13} /> {n.prediction === 'up' ? '오른다' : '내린다'}</b>{n.reason && <p>{n.reason}</p>}</div>
    </div>);
}
function CaseResult({ c, H }) {
  const ns = c.notes, coOf = (n) => c.companies.find((x) => x.id === n.company_id);
  const win = ns.filter((n) => n.success).length, left = c.companies.length - ns.length;
  useEffect(() => { if (win) setTimeout(() => achieve(null, 'win'), 400); }, []);
  if (!c.closed) {
    return (
      <Screen h={H} foot={<button className="btn shine" onClick={() => actions.timeSheet()}>시간 여행 하기</button>}>
        <div className="pad center stg" style={{ paddingTop: 24 }}><Img n="p_sleep" className="bob" style={{ width: 150, margin: '0 auto' }} /><div className="h2 mt16">결과를 기다리는 중…</div>
          <div className="sub mt8">결과는 <b>{md(ns[0].result_on)}</b>에 나와요</div>
          <div className="mt16" style={{ textAlign: 'left' }}>{ns.map((n) => { const co = coOf(n); return (
            <div key={n.id} className="dkcard row mt8"><Img n={co.image} style={{ width: 44 }} /><div className="grow"><b>{co.name}</b><div className="cap">{n.reason}</div></div><span className={cx('pdc', n.prediction)}><Img n={n.prediction === 'up' ? 'i_up' : 'i_down'} />{n.prediction === 'up' ? '오른다' : '내린다'}</span></div>); })}</div>
          {left > 0 && <button className="btn org mt16 morecase" style={{ width: '100%' }} onClick={() => go('case', { id: c.id, more: 1 })}>다른 회사도 추리하기<small>{left}곳 남았어요 (결과 전까지)</small></button>}
          <div className="dkcard mt16"><Say img="p_det_mag" style={{ color: 'var(--g900)' }}>시계 버튼으로 하루를 넘기면 결과가 나와요!</Say></div></div>
      </Screen>
    );
  }
  return (
    <Screen h={H} foot={<button className="btn" onClick={() => go('k_stock', {}, 'tab')}>내 주식 보러 가기</button>}>
      <div className="pad center stg"><Img n={win ? 'p_trophy' : 'p_sad'} className="pop" style={{ width: 130, margin: '10px auto 0' }} />
        <div className="h2 mt8">{win === ns.length ? '추리 성공!' : win ? `${ns.length}곳 중 ${win}곳 성공!` : '아쉽게 빗나갔어'}</div>
        {ns.map((n) => <NoteCard key={n.id} n={n} co={coOf(n)} />)}
        {c.lesson ? <div className="dkcard mt12 lesson" style={{ textAlign: 'left' }}><div className="cap"><Img n="o_notes" />탐정 노트: 왜 이렇게 됐을까?</div><div className="mt8" style={{ fontSize: 15, lineHeight: 1.65 }}>{c.lesson}</div></div> : null}
      </div>
    </Screen>
  );
}

/* ── 퀴즈 맵 (대한민국 8곳 여행) ── */
const KP = (lon, lat) => [(lon - 125.9) * 100, (38.72 - lat) * 110 + 10];
const KCOAST = [[126.15,37.72],[126.68,37.83],[126.75,37.97],[127.1,38.27],[127.6,38.31],[128.1,38.33],[128.37,38.6],[128.62,38.15],[128.92,37.78],[129.12,37.48],[129.36,37.0],[129.44,36.5],[129.42,36.1],[129.58,36.06],[129.46,35.62],[129.33,35.36],[129.08,35.08],[128.72,35.0],[128.42,34.84],[128.02,34.9],[127.72,34.72],[127.42,34.55],[127.05,34.52],[126.62,34.3],[126.32,34.58],[126.42,34.92],[126.3,35.22],[126.5,35.6],[126.72,35.98],[126.55,36.22],[126.18,36.62],[126.5,36.92],[126.82,37.02],[126.66,37.35],[126.58,37.52]].map(([x, y]) => KP(x, y));
const smooth = (pts) => { const n = pts.length; let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`; for (let i = 0; i < n; i++) { const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n]; const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]; d += `C${c1.map((v) => v.toFixed(1))} ${c2.map((v) => v.toFixed(1))} ${p2.map((v) => v.toFixed(1))}`; } return d + 'Z'; };
const KPATH = smooth(KCOAST), KJEJU = [70, 532];
const KCITY = [['서울', 108, 118], ['강릉', 298, 104], ['대전', 168, 232], ['대구', 282, 300], ['부산', 318, 410], ['전주', 96, 318], ['광주', 100, 416], ['제주', 70, 532, 1]];
const KW = 380, KH = 568;
const segD = (a, b, i) => { const mx = (a[1] + b[1]) / 2, my = (a[2] + b[2]) / 2, dx = b[1] - a[1], dy = b[2] - a[2], k = i % 2 ? .22 : -.22; return `M${a[1]},${a[2]} Q${mx - dy * k},${my + dx * k} ${b[1]},${b[2]}`; };
const KMTN = [[232, 166, 1], [254, 192, .8], [206, 376, .9]];
const KCLOUD = [[40, 0, 34], [210, 1, 46], [120, .55, 40]];
function KoreaMap({ qs, cur, avatar }) {
  const ci = cur ? qs.indexOf(cur) : qs.length - 1;
  const [pos, setPos] = useState(Math.max(0, ci - 1));
  useEffect(() => { const t = setTimeout(() => setPos(ci), 350); return () => clearTimeout(t); }, [ci]);
  const pc = KCITY[Math.min(pos, 7)];
  const solved = qs.filter((q) => q.correct).length, pct = Math.round(solved / qs.length * 100);
  const pp = { left: pc[1] / KW * 100 + '%', top: pc[2] / KH * 100 + '%' };
  return (
    <div className="kmap" style={{ aspectRatio: `${KW}/${KH}` }}>
      <svg viewBox={`0 0 ${KW} ${KH}`} className="kmsvg">
        <defs><pattern id="kwave" width="26" height="14" patternUnits="userSpaceOnUse"><path d="M2 8q4-4 8 0t8 0" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" /></pattern>
          <linearGradient id="kland" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#EEF8E8" /></linearGradient>
          <filter id="kshd" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#2B6CC4" floodOpacity=".22" /></filter></defs>
        <rect x="-26" y="-14" width={KW + 52} height={KH + 28} fill="url(#kwave)" className="kwave" />
        {[[30, 70], [345, 330], [24, 250], [250, 545], [350, 470], [170, 470]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.4" className="kspark" style={{ animationDelay: i * .45 + 's' }} />)}
        <g className="kfoam"><path d={KPATH} /><ellipse cx={KJEJU[0]} cy={KJEJU[1]} rx="40" ry="19" /></g>
        <g filter="url(#kshd)"><path d={KPATH} className="kland" /><ellipse cx={KJEJU[0]} cy={KJEJU[1]} rx="40" ry="19" className="kland" /><circle cx="360" cy="140" r="5" className="kland" /></g>
        {KMTN.map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`} className="kmtn"><path d="M-16 8 L-3 -12 L10 8Z" /><path d="M-2 8 L9 -6 L20 8Z" className="b" /><path d="M-7 -5.5 L-3 -12 L1 -5.5 L-1 -7 L-3 -5 L-5 -7Z" className="s" /></g>)}
        <g className="kboat" transform="translate(212 512)"><g><path d="M-14 0 H14 L9 7 H-9Z" fill="#FF7A45" /><path d="M0 -1 V-20 L11 -4Z" fill="#fff" stroke="#D5E6F8" strokeWidth="1" /><path d="M-1 -1 V-15 L-9 -3Z" fill="#FFD45C" /></g></g>
        {qs.slice(0, 7).map((q, i) => { const d = segD(KCITY[i], KCITY[i + 1], i); return <g key={i}><path d={d} className={cx('kroute', i < ci ? 'on' : i === 6 ? 'sea' : '')} />{i < ci ? <path d={d} className="kflow" /> : i === ci ? <path d={d} className="knext" /> : null}</g>; })}
        {KCLOUD.map(([y, d, w], i) => <g key={i} className="kcloud" style={{ animationDelay: -d * 40 + 's', '--y': y + 'px' }}><g transform={`scale(${w / 40})`}><ellipse cx="0" cy="0" rx="20" ry="9" /><ellipse cx="-8" cy="-5" rx="9" ry="8" /><ellipse cx="6" cy="-8" rx="11" ry="10" /></g></g>)}
      </svg>
      <div className="kml" style={{ right: '3%', top: '30%' }}>동해</div><div className="kml" style={{ left: '2%', top: '44%' }}>서해</div><div className="kml" style={{ left: '50%', top: '93%' }}>남해</div>
      <div className="kprog"><i style={{ '--p': pct }}><Img n="r_lvup" /></i><span><b>{solved}<small>/{qs.length}곳</small></b><em>도착</em></span></div>
      {qs.slice(0, 8).map((q, i) => {
        const [n, x, y, side] = KCITY[i];
        return (<button key={q.id} className={cx('kpin', side && 'side', q.correct && 'done', q === cur && 'cur', q.correct === false && 'wrong', q.category === 'BONUS' && 'bonus')} style={{ left: x / KW * 100 + '%', top: y / KH * 100 + '%', '--d': i * 70 + 'ms' }} onClick={() => go('quiz', { id: q.id })}>
          <span className="kdot"><Img n={q.correct ? 'i_check' : q.image || QIMG[q.category] || 'o_q'} /></span>
          <span className="ktx"><span className="kname"><em>{i + 1}</em>{n}</span><span className="ktopic">{qCat(q)}</span></span></button>);
      })}
      <i className="kpshd" style={pp} />
      <Img n={avatar} className="kpawn" style={pp} />
    </div>
  );
}
function KQuiz() {
  const me = useMe();
  const [qs] = useData(() => api('/quiz'));
  const [tab, setTab] = useState(() => sessionStorage.getItem('fg_qtab') || 'map');
  const pick = (t) => { sessionStorage.setItem('fg_qtab', t); setTab(t); };
  if (!qs || !me) return <Screen h={<TopBar title="퀴즈" />}><Skel /></Screen>;
  if (!qs.length) return <Screen h={<TopBar title="퀴즈" />} bodyCls="quizbg"><div className="pad mt16"><Say img="p_think">새 퀴즈판을 준비하고 있어요. 조금만 기다려 줘!</Say></div></Screen>;
  const cur = qs.find((q) => !q.correct), solved = qs.filter((q) => q.correct).length;
  const ci = cur ? qs.indexOf(cur) : -1;
  return (
    <Screen h={<TopBar title="퀴즈" />} bodyCls="quizbg">
      <div className="pad stg qpad">
        <button className="mz-ban tap" onClick={() => go('money')}><span className="grow"><em>새 게임</em><b>돈 박물관</b><span>진짜 돈 사진 보고 얼마인지 맞혀 봐!</span><small>부모님과 같이 풀어 보면 더 재밌어요</small></span><span className="mz-banimg"><Img n="m_n10000" className="a" /><Img n="m_c100" className="b" /></span><i>›</i></button>
        <div className="seg"><button className={cx(tab === 'map' && 'on')} onClick={() => pick('map')}>퀴즈 지도</button><button className={cx(tab === 'list' && 'on')} onClick={() => pick('list')}>퀴즈 목록 <small className="qcnt">{solved}/{qs.length}</small></button></div>
        {tab === 'map' ? <>
          <div className="card mt8 kmcard"><KoreaMap qs={qs} cur={cur} avatar={me.user.avatar} /></div>
          {cur ? <button className="btn big shine mt8" onClick={() => go('quiz', { id: cur.id })}>{KCITY[ci]?.[0] || ci + 1}에서 '{qCat(cur)}' 풀기</button> : <div className="mt16"><Say img="p_trophy">전국 여행 완주! 이번 달 퀴즈를 모두 풀었어</Say></div>}
          <div className="qtip mt12"><Img n="r_lvup" /><span>정답마다 <b>경험치 +30</b><br />틀려도 힌트를 보고 다시 도전할 수 있어요</span></div>
        </> : <div className="qlist mt12">{qs.map((q, i) => (
          <button key={q.id} className={cx('qrow tap', q === cur && 'cur')} onClick={() => go('quiz', { id: q.id })}><span className="qi" style={{ background: QCOLORS[(q.tile - 1) % 8] + '22' }}><Img n={q.image || QIMG[q.category] || 'o_q'} /></span>
            <span className="grow"><span className="qc"><em>{KCITY[i]?.[0] || q.tile + '번'}</em>{q.kind === 'ox' ? 'OX 퀴즈' : q.kind === 'essay' ? '나의 생각' : '골라봐'}</span><b>{qCat(q)}</b></span>
            {q.correct ? <span className="qst ok">완료</span> : q.correct === false ? <span className="qst no">다시 도전</span> : <span className="qst">풀기</span>}</button>))}</div>}
      </div>
    </Screen>
  );
}
let STREAK = 0;
const qCat = (q) => q.category === 'BONUS' ? '보너스 퀴즈' : q.category;
const KIND = { ox: 'OX 퀴즈', essay: '나의 생각', choice: '골라봐' };
function Quiz({ p }) {
  const [q] = useData(async () => (await api('/quiz')).find((x) => x.id === p.id), [p.id]);
  const [res, setRes] = useState(null);
  const [pick, setPick] = useState(null);
  const [essay, setEssay] = useState('');
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState(null);
  useEffect(() => { if (q?.my_answer) setEssay(q.my_answer); }, [q?.id]);
  if (!q) return <Screen h={<Hdr t="퀴즈" />} bodyCls="quizbg"><Skel /></Screen>;
  const col = QCOLORS[(q.tile - 1) % 8];
  const ans = (v, e) => run(async () => {
    if (v === undefined || v === '' || busy || res) return;
    const t = e.currentTarget;
    setBusy(true); setPick(String(v));
    try {
      const r = await api(`/quiz/${q.id}/answer`, { answer: v, attempt: hint ? 2 : 1 });
      stamp(r.correct);
      if (r.retry) {
        STREAK = 0; shake(t); haptic(20);
        await sleep(700);
        await hintBox(r.hint);
        setHint(r.hint); setPick(null);
        return;
      }
      if (r.correct) {
        STREAK++;
        confetti(40); stickerBurst(rel(t), ['r_sparkle', 'r_medal', 'e_party', 'r_heart'], 8);
        if (STREAK >= 2) setTimeout(() => { const pp = center(0.25); floatText(pp.x - 40, pp.y, `${STREAK}연속 정답!`, '#FF7A5A'); }, 600);
      } else { STREAK = 0; shake(t); }
      setRes(r);
      gotExp(r.exp, t);
    } finally { setBusy(false); }
  })();
  const retry = () => { setRes(null); setPick(null); setHint(null); };
  const ansLabel = (r) => q.kind === 'ox' ? r.answer : q.kind === 'choice' ? q.options[+r.answer] ?? r.answer : r.answer;
  const optCls = (v) => cx('gopt', res && String(v) === String(res.answer) && 'ok', res && !res.correct && pick === String(v) && 'no', pick === String(v) && 'sel');
  return (
    <Screen h={<Hdr t="" />} bodyCls="quizbg">
      <div className="pad stg"><div className="qhead"><div className="qtt"><div className="qcat">{qCat(q)}</div><div className="qmeta"><span className="qn">{q.tile}번 칸</span><span className="qchip" style={{ background: col }}>{KIND[q.kind] || '퀴즈'}</span></div></div><Img n={q.image || QIMG[q.category] || 'o_q'} className="bob qimg" /></div>
        <div className={cx('qtext', q.kind === 'essay' && 'sm')}>{q.question}</div>
        {hint && !res && <div className="qhint mt12"><span>힌트</span>{hint}</div>}
        {q.correct && !res && <div className="explain mt16"><Img n="p_cheer" /><div><b className="grn">이미 맞힌 문제예요!</b><span className="cap" style={{ display: 'block' }}>다시 맞히면 랭킹 점수 +3점 (하루 최대 15점)</span><div className="ex">{q.explanation}</div></div></div>}
        {q.kind === 'ox' && <div className="oxbig mt20"><button className={cx('o', pick === 'O' && 'sel')} disabled={!!res || busy} onClick={(e) => ans('O', e)}><b>O</b><span>맞아요</span></button><button className={cx('x', pick === 'X' && 'sel')} disabled={!!res || busy} onClick={(e) => ans('X', e)}><b>X</b><span>아니에요</span></button></div>}
        {q.kind === 'choice' && <div className="opts mt16">{q.options.map((o, i) => <button key={i} className={optCls(i)} disabled={!!res || busy} onClick={(e) => ans(String(i), e)}><i>{i + 1}</i><span>{o}</span></button>)}</div>}
        {q.kind === 'essay' && <><textarea className="inp mt16" maxLength={300} placeholder="5글자 이상 자유롭게 써봐" value={essay} onChange={(e) => setEssay(e.target.value)} /><button className="btn mt12" disabled={!!res || busy} onClick={(e) => ans(essay.trim(), e)}>제출하기</button></>}
        {res && <div key="res"><div className="explain mt16"><Img n={res.correct ? 'p_jump' : 'p_think'} /><div><b className={res.correct ? 'grn' : 'org'}>{res.correct ? '정답!' : `아쉬워! 정답은 ${ansLabel(res)}`}</b><div className="ex">{res.explanation}</div></div></div>
          <div className="btns mt16">{!res.correct && <button className="btn gray" onClick={retry}>다시 풀기</button>}<button className="btn" onClick={() => back()}>보드로 돌아가기</button></div></div>}
      </div>
    </Screen>
  );
}

function KMore() { return <Screen h={<TopBar title="더보기" />}><MoreMenu /></Screen>; }

export const kidPages = {
  k_home: { C: KHome, tab: 'k_home' },
  k_moa: { C: KMoa, sub: true },
  goal_new: { C: GoalNew },
  goal: { C: Goal, sub: true },
  k_stock: { C: KStock, tab: 'k_stock', dark: true },
  case: { C: Case, dark: true },
  k_cases: { C: KCases, dark: true, sub: true },
  k_quiz: { C: KQuiz, tab: 'k_quiz' },
  quiz: { C: Quiz },
  k_more: { C: KMore, tab: 'k_more' },
};
