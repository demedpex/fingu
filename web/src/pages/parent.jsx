// 보호자 화면: 홈 · 기입장(기록 · 모으기 · 필요해요 카드) · 레포트 · 더보기
import { useRef, useState } from 'react';
import { A, api, useMe, ME, kidsOf, curKid, curKidStore, useCurKid, won, pp, md, cx, refresh, useData, run, statusLabel, haptic } from '../lib/core';
import { go } from '../lib/nav';
import { sheet, toast, celebrate, confirmBox, numpadSheet, pickSheet } from '../lib/ui';
import { Img, Ico, TopBar, Hdr, Say, Empty, Chev, Count, Skel, Screen, Jar, Donut, Grow, actions } from '../lib/kit';
import { sparks, floatText, rel, center, coinFly, flyEmoji, bump, stickerBurst, hearts, peek } from '../lib/fx';
import { MoreMenu, CYC } from './shared';
import { GoalRow, Missions } from './kid';
import { LedgerBody, RequestsBody, giveSheet, moodImg } from './ledger';
import { CARDS, CUSTOM, cardOf, CardCover, CheerCard } from '../lib/cheer';

const RE_EMO = ['👍', '❤️', '👏', '🤔'];
const RE_IMG = { '👍': 'i_like', '🤔': 'e_think', '❤️': 'r_heart', '👏': 'o_clap', '😮': 'e_wow' };
const MISSIONS_PARENT = [['give', '준 용돈 기록하기', 'give'], ['reply', '필요해요 카드에 답하기', 'requests'], ['contract', '용돈 계약서 쓰기', 'contract'], ['link', '가족 코드로 연결하기', 'family'], ['time', '시간 여행 해보기', null]];

function KidSel() {
  const me = useMe(), k = useCurKid(), ks = kidsOf(me);
  if (ks.length < 2) return null;
  return <div className="kidsel mt12">{ks.map((x) => <button key={x.id} className={x.id === k?.id ? 'sel' : ''} onClick={() => { curKidStore.set(x.id); haptic(6); refresh(); }}><Img n={x.avatar} />{x.nickname}</button>)}</div>;
}

const pMissionGo = (to) => (!to ? actions.timeSheet() : to === 'give' ? giveSheet() : go(to));

function PHome() {
  const me = useMe(), k = useCurKid();
  const [d] = useData(async () => {
    if (!k) return { none: true };
    const [lg, goals, ct, diary, rqs] = await Promise.all([api('/ledger?kid=' + k.id), api('/goals?kid=' + k.id), api('/contract?kid=' + k.id), api('/diary?kid=' + k.id), api('/requests?kid=' + k.id)]);
    return { lg, goals, ct, diary, rqs };
  }, [k?.id]);
  const [emo, setEmo] = useState({});
  if (!me || !d) return <Screen h={<TopBar />}><Skel /></Screen>;
  if (d.none) return <Screen h={<TopBar />}><div className="pad"><Empty img="p_family">아직 연결된 아이가 없어요</Empty><button className="btn" onClick={() => go('family')}>가족 코드로 연결하기</button></div></Screen>;
  const { lg, goals, ct, diary, rqs } = d;
  const req = goals.filter((g) => g.status === 'requested'), lastD = diary.diaries[0], pend = rqs.filter((r) => r.status === 'pending');
  const recent = lg.entries.slice(0, 6);
  const react = (p, e, ev) => run(async () => {
    const t = ev.currentTarget;
    await api(`/ledger/${p.id}/react`, { emoji: e });
    setEmo((x) => ({ ...x, [p.id]: e }));
    const pp = rel(t); sparks(pp.x, pp.y, 8);
    if (e === '❤️') hearts(pp, 5); else if (e === '👍') stickerBurst(pp, ['p_thumb', 'r_sparkle', 'r_medal'], 5);
  })();
  const rq = k.mock_req, first = !k.stock_ok;
  const mockCharge = run(async () => {
    const v = await numpadSheet({ title: first ? '주식 탐정 허락하기' : rq ? '일기 읽고 채워주기' : '모의투자금 채워주기', sub: first ? `${k.nickname}에게 줄 모의투자금을 정해주세요\n연습용 가짜 돈이에요` : `${k.nickname}의 주식 연습용 가짜 돈이에요`, max: 500000, quick: [10000, 30000, 50000], initial: rq?.amount || 30000, ok: first ? '허락하고 주기' : '채워주기', img: 'p_det_mag' });
    if (!v) return;
    await api('/stock/charge', { kidId: k.id, amount: v });
    toast(first ? `주식 탐정을 허락하고 ${won(v)}원을 줬어요` : `모의투자금 ${won(v)}원을 채워줬어요`, 'p_det_mag'); refresh();
  });
  return (
    <Screen h={<TopBar />}>
      <div className="pad stg home"><KidSel />
        <div className="card mt12" id="kidcard" style={{ background: 'linear-gradient(135deg,#FFF6D8,#FFE9F6)' }}><div className="lvc"><div className="ava" style={{ background: '#fff' }}><span className="clip"><Img n={k.avatar} /></span><span className="lv">Lv.{k.level}</span></div>
          <div className="grow"><div className="cap">{k.title || ''}</div><div className="h2">{k.nickname}{k.is_bot && <span className="chip" style={{ verticalAlign: 'middle', marginLeft: 6 }}>체험용</span>}</div><div className="mt4" style={{ fontWeight: 800 }}>이번 주 쓴 돈 <span className="org">{won(lg.sum.spend + lg.sum.goal_spend)}원</span></div></div></div>
          <div className="lg-hsum mt12"><div><span>받은 돈</span><b className="blue">+{won(lg.sum.income)}</b></div><div><span>기록한 날</span><b>{new Set(lg.entries.map((e) => e.date)).size}일</b></div><div><span>남은 돈(기록)</span><b>{won(lg.left)}</b></div></div>
          <div className="allow"><button className="btn sm shine" onClick={giveSheet}>용돈 줬어요</button><button className="btn sm white" onClick={() => go('p_ledger', { sub: 'ledger' }, 'tab')}>기입장 보기</button></div>
          <div className="cap mt8">핀구에서는 돈이 오가지 않아요. 직접 준 용돈을 기록하면 아이가 기입장에 적어요.</div></div>
        {pend.length > 0 && <div className="noti mt12 tap" onClick={() => go('p_ledger', { sub: 'req' }, 'tab')}><span className="nn"><Img n="o_mail" /></span><div className="grow"><b>필요해요 카드 {pend.length}장이 왔어요</b><div className="cap">{pend[0].reason} · {won(pend[0].amount)}원</div></div><Chev /></div>}
        <div className="card mt12 mockc"><div className="row"><Img n="p_det_mag" style={{ width: 46 }} /><div className="grow"><div className="cap"><span className="mockb">모의투자</span>핀구탐정용</div>
            {first ? <b style={{ fontSize: 16 }}>아직 허락 전이에요</b> : <b style={{ fontSize: 18 }}><Count n={k.mock_balance || 0} id={'km' + k.id} />원</b>}</div>
          {!rq && <button className="btn sm org" onClick={mockCharge}>{first ? '허락하기' : '채워주기'}</button>}</div>
          {rq && rq.kind === 'start' && <div className="mreq mt12"><b>{k.nickname}{pp(k.nickname, '이', '가')} 주식 탐정을 해보고 싶대요</b><p>허락하고 모의투자금을 주면 시작할 수 있어요.</p><button className="btn sm org mt8" style={{ width: '100%' }} onClick={mockCharge}>허락하고 투자금 주기</button></div>}
          {rq && rq.kind === 'refill' && <div className="mreq mt12"><b>{k.nickname}의 투자 일기</b><p>{rq.feeling}</p><div className="nx"><span>다음엔</span>{rq.plan}</div><div className="cap mt8">요청 금액 {won(rq.amount)}원</div><button className="btn sm org mt8" style={{ width: '100%' }} onClick={mockCharge}>읽고 채워주기</button></div>}
          <div className="cap mt8">주식 연습용 가짜 돈이에요. 실제 돈과는 상관없어요.</div></div>
        <div className="card mt12 row"><div className="grow"><div className="cap">용돈 약속</div><b style={{ fontSize: 16 }}>{ct?.status === 'signed' ? '약속한 날마다 알려드려요' : '용돈 계약서로 약속해요'}</b></div>
          <button className={cx('chip', ct?.status === 'signed' ? 'bl' : 'ye', ct?.status === 'proposed' && 'wig')} onClick={() => go('contract')}>{ct ? (ct.status === 'signed' ? `${CYC[ct.cycle]} ${won(ct.amount)}원 계약 중` : ct.status === 'proposed' ? '아이 제안 도착!' : '서명 대기') : '계약서 쓰기'}</button></div>
        {req.map((g) => <div key={g.id} className="noti mt12 tap" onClick={() => go('p_ledger', { sub: 'moa' }, 'tab')}><span className="nn"><Img n={g.icon || 'o_piggy'} /></span><div className="grow"><b>'{g.name}' 모으기 승인 요청</b><div className="cap">목표 {won(g.target)}원<i className="sep" />보태줘 {won(g.pending_change?.helpRequest || 0)}원</div></div><Chev /></div>)}
        <div className="between mt24"><b className="h3">최근 기입장</b><span className="cap">반응을 남겨주세요</span></div>
        <div className="card mt8" style={{ padding: '4px 16px' }}><div className="list">{recent.length ? recent.map((p) => { const cur = emo[p.id] ?? p.emoji; return (
          <div key={p.id} className="it"><div className="ico"><Img n={p.icon || (p.kind === 'income' ? 'o_coins' : p.kind === 'save' ? 'o_piggycoin' : 'o_basket')} /></div><div className="grow" style={{ minWidth: 0 }}><b style={{ fontSize: 14 }}>{p.item}{p.mood && <Img n={moodImg(p.mood)} className="ici" />}</b><div className="cap">{md(p.date)}<i className="sep" />{p.kind === 'spend' ? <span className={p.need_want === 'need' ? 'blue' : 'org'}>{p.need_want === 'need' ? '필요해' : '갖고 싶어'}</span> : p.kind === 'income' ? '받았어요' : '모았어요'}<i className="sep" />{p.kind === 'spend' ? '-' : p.kind === 'income' ? '+' : ''}{won(p.amount)}원</div></div>
            <div className="emo">{RE_EMO.map((e) => <button key={e} className={cur === e ? 'sel' : ''} onClick={(ev) => react(p, e, ev)}><Img n={RE_IMG[e]} /></button>)}</div></div>); }) : <div className="cap center" style={{ padding: 18 }}>이번 주에는 아직 기록이 없어요</div>}</div></div>
        <button className="card tap mt12 row" style={{ width: '100%' }} onClick={() => go('diary')}><Img n="o_diary" style={{ width: 46 }} /><div className="grow" style={{ textAlign: 'left' }}><b>주간 일기</b><div className="cap">{lastD ? <>{md(lastD.period_start)} 주 일기<i className="sep" />{lastD.reactions?.length ? '답장 완료' : '답장을 기다려요'}</> : '아직 쓴 일기가 없어요'}</div></div><Chev /></button>
        <Missions me={me} list={MISSIONS_PARENT} onAct={pMissionGo} />
        <div className="mt16"><Say img="p_hug">오른쪽 아래 시계 버튼으로 시간을 빠르게 넘기면 약속 용돈날, 주식 결과를 바로 볼 수 있어요.</Say></div>
      </div>
    </Screen>
  );
}

/* ── 모으기 (보호자) ── */
function PMoaBody() {
  const k = useCurKid();
  const [gs] = useData(() => (k ? api('/goals?kid=' + k.id) : []), [k?.id]);
  if (!gs) return <Skel />;
  const req = gs.filter((g) => g.status === 'requested'), rest = gs.filter((g) => g.status !== 'requested');
  const approve = (g, e) => run(async () => {
    const t = e.currentTarget, hr = g.pending_change?.helpRequest || 0, max = Math.floor(g.target / 2);
    const help = await numpadSheet({ title: '얼마를 보태줄까요?', sub: `${hr ? `아이가 ${won(hr)}원을 부탁했어요\n` : ''}약속이에요. 다 모으면 직접 보태 주세요 (최대 ${won(max)}원)`, max, quick: [1000, 5000, 10000], initial: Math.min(hr, max), ok: '승인하고 보태줄게', img: 'o_piggycoin', zero: '보태지 않고 승인하기' });
    if (help === null) return;
    await api(`/goals/${g.id}/approve`, { help: help || 0 });
    await coinFly(t, { x: center().x, y: 80 }, 8);
    stickerBurst(rel(t), ['r_stamp', 'r_sparkle', 'p_thumb'], 6);
    toast('승인했어요!\n응원 카드도 보내보세요', 'p_cheer'); refresh();
  })();
  const reject = (g) => sheet(({ close }) => {
    const [m, setM] = useState('');
    const pick = run(async (reason) => { await api(`/goals/${g.id}/reject`, { reason, message: m }); close(); toast('아이에게 이유를 전했어요', 'o_mail'); refresh(); });
    return (<><div className="h3">거절 이유</div><div className="opts mt12">{['기간을 다시 정해보자', '목표 금액이 너무 커', '다른 걸 먼저 모아보자', '같이 이야기해보자'].map((r) => <button key={r} className="opt" onClick={() => pick(r)}>{r}</button>)}</div>
      <div className="qbox mt12"><div className="q">아이에게 한마디 (이유를 누르면 전송돼요)</div><textarea rows={2} maxLength={200} placeholder="다정하게 이유를 알려주세요" value={m} onChange={(e) => setM(e.target.value)} /></div></>);
  });
  return (
      <div className="pad stg home">
        {req.map((g) => <div key={g.id} className="goal mt12" style={{ border: '2px solid var(--yellow)' }}><div className="gi" style={{ background: '#FFF9D6' }}><Img n={g.icon || 'o_box'} className="bob" /></div><div className="gb"><span className="st requested">승인 요청</span><div className="h3 mt8">{g.name}</div>
          <div className="kv"><span>목표 금액</span><b>{won(g.target)}원</b></div><div className="kv"><span>기간</span><b>{md(g.start_date)} ~ {md(g.end_date)}</b></div><div className="kv"><span>보태줘 부탁</span><b className="org">{won(g.pending_change?.helpRequest || 0)}원</b></div>
          <div className="btns mt12"><button className="btn sm gray" onClick={() => reject(g)}>거절</button><button className="btn sm shine" onClick={(e) => approve(g, e)}>승인하기</button></div></div></div>)}
        {rest.map((g) => <GoalRow key={g.id} g={g} />)}
        {!gs.length && <div className="mt16"><Empty img="p_coinpig">{k?.nickname || '아이'}의 모으기가 아직 없어요</Empty></div>}
        <div className="card mt24 moatip"><div className="row"><Img n="p_cheer" className="bob" /><b>이렇게 함께해 주세요</b></div>
          <ol>{[['o_notes', '아이가 목표를 만들면 승인해 주세요'], ['o_piggycoin', '보태줄 금액을 약속할 수 있어요'], ['r_heart', '목표를 눌러 응원 카드를 보내 보세요'], ['r_trophy', '다 모으면 함께 축하해 주세요']].map(([im, t], i) => <li key={i} style={{ '--i': i }}><span className="no">{i + 1}</span><Img n={im} />{t}</li>)}</ol></div>
      </div>
  );
}
/* ── 기입장 탭 (보호자): 아이 기록 · 모으기 · 필요해요 카드 ── */
let P_SUB = 'ledger';
function PLedger({ p }) {
  const k = useCurKid();
  const [sub, setSub] = useState(p.sub || P_SUB);
  P_SUB = sub;
  const [rq] = useData(() => (k ? api('/requests?kid=' + k.id) : []), [k?.id]);
  const n = (rq || []).filter((r) => r.status === 'pending').length;
  if (!k) return <Screen h={<TopBar title="기입장" />}><div className="pad"><Empty img="p_family">아직 연결된 아이가 없어요</Empty><button className="btn" onClick={() => go('family')}>가족 코드로 연결하기</button></div></Screen>;
  return (
    <Screen h={<TopBar title="기입장" />} foot={sub === 'ledger' ? <button className="btn big shine" onClick={giveSheet}>용돈 줬어요 기록하기</button> : null}>
      <div className="pad"><KidSel /><div className="tabs2 lg-sub">{[['ledger', `${k.nickname}의 기입장`], ['moa', '모으기'], ['req', '필요해요 카드']].map(([x, l]) => <button key={x} className={sub === x ? 'on' : ''} onClick={() => { haptic(5); setSub(x); }}>{l}{x === 'req' && n > 0 && <i className="dot" />}</button>)}</div></div>
      {sub === 'ledger' ? <div className="pad stg" key={'l' + k.id}><LedgerBody kidId={k.id} /></div> : sub === 'moa' ? <PMoaBody key={'m' + k.id} /> : <div className="pad stg" key={'r' + k.id}><RequestsBody kidId={k.id} /></div>}
    </Screen>
  );
}
const CARD_OPTS = [...CARDS, CUSTOM];
function PGoal({ p }) {
  const me = useMe();
  const [g] = useData(async () => { const gs = await api('/goals'); const x = gs.find((y) => y.id === p.id); if (!x) throw new Error('모으기를 찾을 수 없어요'); return x; }, [p.id]);
  if (!g) return <Screen h={<Hdr t="모으기" />}><Skel /></Screen>;
  const pct = Math.min(100, (g.saved + g.help_amount) / g.target * 100);
  const cheer = () => sheet(({ close }) => {
    const [pick, setPick] = useState(0);
    const [msgs, setMsgs] = useState({});
    const c = CARD_OPTS[pick], m = msgs[c.k] ?? c.m;
    const sel = useRef();
    const from = me?.user.call_name || me?.user.nickname || '보호자';
    const send = run(async () => {
      if (!m.trim()) return toast('메시지를 써 주세요', 'e_think');
      await api(`/goals/${g.id}/cheer`, { sticker: 'c:' + c.k, message: m.trim() });
      const pp = rel(sel.current); close();
      flyEmoji('i_letter', pp);
      sparks(pp.x, pp.y - 80, 14, ['#FFA6FF', '#BA67EC', '#FFF061']);
      hearts({ x: pp.x, y: pp.y - 120 }, 6);
      toast('응원 카드를 보냈어요!', 'o_mail'); setTimeout(() => refresh(), 600);
    });
    return (<><div className="h3">응원 카드 고르기</div>
      <div className="chpick">{CARD_OPTS.map((x, i) => <button key={x.k} className={i === pick ? 'sel' : ''} onClick={(e) => { setPick(i); haptic(6); e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); }}><CardCover c={x} mini /></button>)}</div>
      <div className="chprev" ref={sel}><CheerCard sticker={'c:' + c.k} from={from} msg={m} /></div>
      <div className="chedit"><textarea rows={3} maxLength={100} value={m} placeholder={c.k === 'custom' ? '아이에게 하고 싶은 말을 써 주세요' : '메시지'} onChange={(e) => setMsgs({ ...msgs, [c.k]: e.target.value })} /><div className="cnt">{m.length}/100</div></div>
      <button className="btn mt16" onClick={send}>보내기</button></>);
  });
  return (
    <Screen h={<Hdr t={g.name} />} foot={['active', 'requested', 'success'].includes(g.status) && <button className="btn shine" onClick={cheer}>응원 카드 보내기</button>}>
      <div className="pad stg"><div className="center mt20"><span className={'st ' + g.status}>{statusLabel[g.status]}</span> <span className="cap">{g.kid_name}</span></div><div className="mt32"><Jar pct={pct} /></div>
        <div className="center mt12"><b style={{ fontSize: 24 }}><Count n={g.saved + g.help_amount} /></b><span className="sub"> / {won(g.target)}원</span></div>
        <div className="card mt16"><div className="kv"><span>아이가 모은 돈</span><b>{won(g.saved)}원</b></div><div className="kv"><span>보태주기로 한 돈</span><b>{won(g.help_amount)}원</b></div><div className="kv"><span>기한</span><b>{md(g.end_date)}</b></div></div>
        {(g.cheers || []).length > 0 && <><div className="h3 mt24">보낸 응원</div>{g.cheers.map((c, i) => <div key={i} className="chsent"><CardCover c={cardOf(c.sticker)} mini msg={c.message} /><div className="tx"><b>{c.from}</b> {c.read ? <span className="chip rd">읽음</span> : <span className="chip">안 읽음</span>}<div>{c.message}</div></div></div>)}</>}
      </div>
    </Screen>
  );
}

/* ── 레포트 ── */
const CAT_C = ['#348BFF', '#FF7A5A', '#BA67EC', '#52C17F', '#FFC21A', '#FFA6FF', '#2EB8B8'];
/* ── 프리미엄 레포트 (P-RPT) ── */
const RP_TABS = ['핵심 인사이트', '전문가 피드백', '소비 분석', '퀴즈 분석', '대화 가이드', '성장 지도'];
const pctOf = (a, b) => (b ? Math.round(a / b * 100) : 0);
function VBars({ data, avg, unit = '' }) {
  const max = Math.max(1, ...data.map((d) => d.v), avg || 0);
  return (
    <div className="vbars">
      {avg ? <div className="avg" style={{ bottom: `calc(${avg / max * 100}% * .78 + 26px)` }}><span>평균</span></div> : null}
      {data.map((d, i) => <div key={i} className={cx('vb', i === data.length - 1 && 'now')}><em>{d.v ? won(d.v) + unit : ''}</em><div className="vc"><Grow h pct={d.v / max * 100} /></div><span>{d.l}</span></div>)}
    </div>
  );
}
function Radar({ vals, labels, size = 240 }) {
  const c = size / 2, R = size / 2 - 40, n = vals.length;
  const pt = (i, k) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [c + Math.cos(a) * R * k, c + Math.sin(a) * R * k]; };
  const poly = (k) => vals.map((_, i) => pt(i, typeof k === 'function' ? k(i) : k).join(',')).join(' ');
  return (
    <svg className="radar" viewBox={`0 0 ${size} ${size}`} width="100%" style={{ maxWidth: size, display: 'block', margin: '0 auto' }}>
      {[0.25, 0.5, 0.75, 1].map((k) => <polygon key={k} points={poly(k)} fill="none" stroke="var(--g200)" strokeWidth="1" />)}
      {vals.map((_, i) => { const [x, y] = pt(i, 1); return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="var(--g200)" />; })}
      <polygon className="rd-area" points={poly((i) => Math.max(0.06, vals[i] / 100))} fill="rgba(52,139,255,.22)" stroke="var(--sky)" strokeWidth="2.5" strokeLinejoin="round" />
      {vals.map((v, i) => { const [x, y] = pt(i, Math.max(0.06, v / 100)); return <circle key={i} cx={x} cy={y} r="4" fill="#fff" stroke="var(--sky)" strokeWidth="2.5" />; })}
      {labels.map((l, i) => { const [x, y] = pt(i, 1.24); return <text key={i} x={x} y={y + 4} textAnchor="middle" fontSize="12.5" fontWeight="800" fill="var(--g700)">{l}</text>; })}
    </svg>
  );
}
function Para({ t }) { return <div className="rp-body">{t.split('\n\n').map((x, i) => <p key={i}>{x}</p>)}</div>; }
function Tags({ t }) { return <div className="rp-tags">{t.map((x) => <span key={x}>{x}</span>)}</div>; }

function buildReport(r) {
  const nick = r.kid.nickname, N = nick, Nn = N + pp(N, '은', '는'), Ng = N + pp(N, '이', '가'), Nr = N + pp(N, '을', '를');
  const s = r.spend, cats = s.cats.map((c, i) => ({ ...c, c: CAT_C[i % CAT_C.length] }));
  const needPct = pctOf(s.need, s.total), wantPct = s.total ? 100 - needPct : 0;
  const qRate = pctOf(r.quiz.right_answers, r.quiz.answers);
  const goalPct = r.goals.total ? pctOf(r.goals.success + r.goals.active * 0.5, r.goals.total) : 0;
  const stkPct = pctOf(r.stock.success, r.stock.cases);
  const savePct = pctOf(r.goals.saved, r.goals.saved + s.total);
  const area = [
    { k: '소비 습관', has: s.total > 0, v: Math.min(100, 40 + Math.round(needPct * 0.6)), u: '점', c: 'var(--sky)', d: needPct >= 60 ? '필요한 곳에 계획적으로 썼어요' : '갖고 싶은 소비가 조금 많았어요', m: s.total ? `총 ${won(s.total)}원 중 필요 소비 ${needPct}%` : '' },
    { k: '모으기', has: r.goals.total > 0, v: Math.min(100, 40 + goalPct * 0.6 | 0), u: '점', c: 'var(--green)', d: r.goals.success ? '목표를 끝까지 해냈어요' : '차곡차곡 모으는 중이에요', m: r.goals.total ? `${r.goals.total}개 중 ${r.goals.success}개 성공, ${won(r.goals.saved)}원 모음` : '' },
    { k: '퀴즈 학습', has: r.quiz.answers > 0, v: qRate, u: '점', c: 'var(--purple)', d: qRate >= 80 ? '개념을 정확히 이해했어요' : '반복할수록 더 잘해요', m: r.quiz.answers ? `${r.quiz.answers}문제 중 ${r.quiz.right_answers}개 정답` : '' },
    { k: '투자 도전', has: r.stock.cases > 0, v: Math.min(100, 40 + stkPct * 0.6 | 0), u: '점', c: 'var(--orange)', d: r.stock.success ? '근거를 찾아 추리했어요' : '도전하며 배우는 중이에요', m: r.stock.cases ? `사건 ${r.stock.cases}건 중 ${r.stock.success}건 추리 성공` : '' },
  ];
  const on = area.filter((a) => a.has);
  const score = on.length ? Math.round(on.reduce((x, a) => x + a.v, 0) / on.length) : 0;
  const recPct = Math.min(100, Math.round((r.record?.days28 || 0) / 20 * 100));
  const radar = [s.total ? needPct : 0, goalPct, qRate, stkPct, Math.max(recPct, Math.min(100, r.diaries * 25))];
  const qc = (r.quiz.cats || []).map((c) => ({ ...c, rate: pctOf(c.ok, c.n) }));
  const best = [...qc].sort((a, b) => b.rate - a.rate)[0], worst = qc.length > 1 ? [...qc].sort((a, b) => a.rate - b.rate)[0] : null;
  const type = savePct >= 50 ? '저축형' : needPct >= 60 ? '계획 소비형' : s.total ? '자유 소비형' : '탐색형';
  const topCat = cats[0]?.category;
  const expert = {
    소비: { x: 'x_kim', who: '김지연', role: '소비 코치, 심리학 박사',
      h: !s.total ? `소비 기록을\n기다리고 있어요` : wantPct > 60 ? `흥미 있는 곳엔\n아낌없이 써요!` : `필요한 곳에\n똑똑하게 써요!`,
      sub: s.total ? `${topCat} 소비가 가장 많았어요` : '아이가 기입장에 쓴 돈을 적으면 분석이 시작돼요',
      tags: s.total ? [wantPct > 60 ? '#내재동기형 소비' : '#계획형 소비', `#${topCat}러`, `#필요 ${needPct}%`] : ['#첫 소비 대기'],
      b: !s.total ? `아직 ${N}의 소비 기록이 없어요. 용돈기입장에 쓴 돈을 적으면서 ‘필요해’와 ‘갖고 싶어’를 스스로 고르는 경험이 쌓이면, 소비 성향을 분석해 드릴게요.` :
        wantPct > 60 ? `이번 달 ${Nn} ‘갖고 싶어’ 소비가 ${wantPct}%로, 개인의 관심사에 따라 돈을 쓰는 내재동기형 소비 패턴을 보였어요.\n\n흥미 기반 소비는 자기 결정력을 키우는 기회가 되지만, 가치 판단 기준이 약하면 과소비로 이어질 수 있어요. ‘왜 이걸 골랐는지’ 되묻는 대화와 ‘하루 기다려보기’ 약속을 추천해요.` :
        `이번 달 ${Nn} 필요한 소비가 ${needPct}%로, 계획을 세우고 꼭 필요한 곳에 돈을 쓰는 모습을 보였어요.\n\n이런 습관은 자기조절력과 연결되며 장기적인 금융 습관의 기반이 돼요. 잘한 선택에 구체적으로 칭찬해 주시면 습관이 더 단단해져요.` },
    퀴즈: { x: 'x_lee', who: '이다연', role: '학습 코치, 데이터 분석가',
      h: !r.quiz.answers ? `첫 퀴즈를\n기다리고 있어요` : qRate >= 80 ? `기초 개념에 강한\n똑똑한 개념러!` : `틀리면서 배우는\n꾸준한 도전러!`,
      sub: r.quiz.answers ? `${r.quiz.tried}개 칸에 도전해 정답률 ${qRate}%` : '퀴즈판에서 한 칸씩 풀어볼 수 있어요',
      tags: r.quiz.answers ? [`#정답률 ${qRate}%`, best ? `#${best.category} 강점` : '#꾸준함'] : ['#퀴즈 대기'],
      b: !r.quiz.answers ? `퀴즈 기록이 쌓이면 ${Ng} 어떤 개념에 강하고, 어떤 부분을 어려워하는지 분석해 드려요.` :
        qRate >= 80 ? `이번 달 ${Nn} 개념을 정확히 이해하고, 반복 학습으로 안정적인 기억을 만드는 탄탄한 학습자예요.\n\n정답률 ${qRate}%는 성취 동기가 높다는 신호예요. 스스로 진도를 조절할 수 있어 심화 주제에도 잘 적응할 거예요.` :
        `이번 달 ${Nn} 정답률 ${qRate}%로, 틀린 문제에서 다시 배우는 과정을 거치고 있어요.\n\n오답을 다시 풀어보는 경험이 개념을 오래 기억하게 해줘요. 결과보다 ‘끝까지 풀어본 것’을 칭찬해 주세요.` },
    주식: { x: 'x_jung', who: '정재민', role: '투자 코치, 경제 전문가',
      h: !r.stock.cases ? `탐정 사건을\n기다리고 있어요` : stkPct >= 50 ? `근거를 찾는\n신중한 분석가!` : `새 기회를 놓치지 않는\n도전형 투자자!`,
      sub: r.stock.cases ? `추리 성공률 ${stkPct}%, 손익 ${r.stock.pnl >= 0 ? '+' : ''}${won(r.stock.pnl)}원` : '핀구탐정에서 첫 사건을 풀어보세요',
      tags: r.stock.cases ? [stkPct >= 50 ? '#근거 기반 투자' : '#빠른 판단', `#사건 ${r.stock.cases}건`] : ['#탐정 대기'],
      b: !r.stock.cases ? `핀구탐정은 뉴스와 단서를 보고 주가를 추리하는 놀이예요. 사건을 풀면 ${N}의 투자 성향을 분석해 드려요.` :
        stkPct >= 50 ? `이번 달 ${Nn} 단서를 모아 근거를 세우고 판단하는 모습을 보였어요.\n\n결과가 좋았던 이유를 말로 설명해 보게 하면 분석력이 더 단단해져요.` :
        `이번 달 ${Nn} 짧은 시간 안에 판단하고 행동하는 능력이 돋보였어요. 새로운 자극에 빠르게 반응해 기회를 포착하는 유형이에요.\n\n다만 충동적인 결정이 생길 수 있으니, 투자 전에 ‘이유 한 가지’를 말해보는 기준을 만들어 주세요.` },
    모으기: { x: 'x_kim', who: '김지연', role: '저축 코치, 심리학 박사',
      h: !r.goals.total ? `첫 모으기를\n기다리고 있어요` : r.goals.success ? `목표를 지키는\n꾸준한 저축가!` : `차곡차곡 모으는\n성실한 저축가!`,
      sub: r.goals.total ? `${won(r.goals.saved)}원 모았어요` : '작고 가까운 목표부터 시작해 보세요',
      tags: r.goals.total ? [`#목표 ${r.goals.total}개`, r.goals.success ? '#지연만족' : '#진행 중'] : ['#목표 대기'],
      b: !r.goals.total ? `모으기 목표를 함께 정해 보세요. 일주일 안에 이룰 수 있는 작은 목표가 성공 경험을 만들어 줘요.` :
        `목표 금액을 정하고 꾸준히 모으는 모습은 ${Ng} 지연 만족을 위한 인내력을 갖고 있다는 뜻이에요.\n\n이는 소비 자극을 견디는 자기조절력과 연결되고, 장기 저축 습관의 기반이 돼요. 응원 카드가 끝까지 해내는 힘이 됩니다.` },
  };
  const guide = [
    { k: '칭찬 포인트', c: '#348BFF', t: r.goals.success ? `“목표를 끝까지 지켜낸 거 정말 대단해! 어떻게 참았어?”` : needPct >= 60 ? `“꼭 필요한 걸 잘 골랐구나! 어떻게 결정했어?”` : `“끝까지 해보려는 모습이 멋지다! 오늘 뭐가 제일 재밌었어?”` },
    { k: '대화 확장', c: '#52C17F', t: topCat ? `${topCat}에 가장 많이 썼어요. “다음 달엔 얼마 정도 쓰면 좋을까?” 같이 예산을 정해 보세요.` : '요즘 무엇을 사고 싶은지, 왜 사고 싶은지 함께 이야기해 보세요.' },
    { k: '투자 대화', c: '#FF7A5A', t: `“수익보다 중요한 게 뭘까?” 회사를 고른 이유를 말로 설명해 보게 해주세요.` },
    { k: '가치관 대화', c: '#BA67EC', t: `“돈으로 살 수 없는 소중한 건 뭘까?” 가족이 함께 답을 나눠 보세요.` },
  ];
  const kw = [s.total && (needPct >= 60 ? '#계획소비' : '#흥미소비'), r.goals.success && '#지연만족', r.goals.total && '#꾸준한저축', qRate >= 80 && '#개념정복', r.stock.cases && (stkPct >= 50 ? '#근거추리' : '#빠른판단'), (r.diaries || r.record?.days28 >= 7) && '#기록하는습관'].filter(Boolean);
  return { recPct, nick, N, Nn, Ng, Nr, s, cats, needPct, wantPct, qRate, goalPct, stkPct, savePct, area, score, radar, qc, best, worst, type, expert, guide, kw: kw.length ? kw : ['#첫걸음'] };
}

function PReport() {
  const k = useCurKid();
  const [r] = useData(() => (k ? api('/report?kid=' + k.id) : null), [k?.id]);
  const [tab, setTab] = useState(0);
  const [ex, setEx] = useState('소비');
  if (r === undefined) return <Screen h={<TopBar title="레포트" />}><Skel /></Screen>;
  if (!r) return <Screen h={<TopBar title="레포트" />}><Empty img="p_family">연결된 아이가 없어요</Empty></Screen>;
  const R = buildReport(r), s = R.s;
  const ym = String(r.gameDate).slice(0, 7).split('-');
  const mon = `${+ym[1]}월`;
  const gd = new Date(String(r.gameDate).slice(0, 10) + 'T00:00:00Z');
  const wk0 = new Date(gd); wk0.setUTCDate(gd.getUTCDate() - ((gd.getUTCDay() + 6) % 7));
  const weeks = [4, 3, 2, 1, 0].map((n) => { const d = new Date(wk0); d.setUTCDate(wk0.getUTCDate() - n * 7); const key = d.toISOString().slice(0, 10); return { l: n ? `${d.getUTCMonth() + 1}/${d.getUTCDate()}` : '이번 주', v: (s.weeks || []).find((w) => w.wk === key)?.amount || 0 }; });
  const wAvg = Math.round(weeks.reduce((a, b) => a + b.v, 0) / 5);
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(gd); d.setUTCDate(gd.getUTCDate() - 6 + i); const key = d.toISOString().slice(0, 10); return { l: DOWK[d.getUTCDay()], on: (r.quiz.days || []).includes(key) }; });
  const streak = days.filter((d) => d.on).length;
  const E = R.expert[ex];
  const stage = r.quiz.answers === 0 ? 0 : R.qRate >= 85 && r.quiz.tried >= 8 ? 3 : r.quiz.tried >= 3 ? 2 : 1;
  const pick = (i, e) => { haptic(6); setTab(i); const b = e?.currentTarget; b && b.parentNode.scrollTo({ left: b.offsetLeft - (b.parentNode.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); document.querySelector('.body')?.scrollTo({ top: document.querySelector('.rp-tabs')?.offsetTop - 4 || 0, behavior: 'smooth' }); };
  const body = [
    /* 0 핵심 인사이트 */
    <>
      <div className="rp-sec">
        <div className="rp-k">{mon} 금융 점수</div>
        <div className="rp-score"><b><Count n={R.score} fmt={(x) => Math.round(x)} /></b><span>점</span>{R.score ? <em className={R.score >= 70 ? 'up' : ''}>{R.score >= 85 ? '최상위권' : R.score >= 70 ? '상위권' : '성장 중'}</em> : null}</div>
        <p className="rp-lead">{R.score ? <>{R.Nn} <b>{[...R.area].filter((a) => a.has).sort((a, b) => b.v - a.v)[0].k}</b> 영역이<br />가장 돋보였어요</> : <>아이가 활동하면<br />점수가 채워져요</>}</p>
        <div className="rp-k mt24">영역별 점수</div>
        <div className="rp-bars mt12">{R.area.map((a) => <div key={a.k}><span>{a.k}</span><div className="tr"><Grow pct={a.has ? a.v : 0} style={{ background: a.c }} /></div><b style={{ color: a.has ? a.c : 'var(--g300)' }}>{a.has ? a.v + a.u : '—'}</b></div>)}</div>
      </div>
      {R.area.map((a) => (
        <div key={a.k} className="scorec mt12" style={{ borderLeftColor: a.c }}>
          <div className="between"><b className="t">{a.k}</b><b className="v" style={{ color: a.has ? a.c : 'var(--g300)' }}>{a.has ? a.v + a.u : '기록 없음'}</b></div>
          <div className="d">{a.has ? a.d : '아직 활동 기록이 없어요'}</div>{a.m && <div className="m">{a.m}</div>}
        </div>))}
      <div className="rp-sec mt12"><b className="h3">다각도 성향</b><div className="cap mt4">5가지 금융 역량을 한눈에 보여줘요</div>
        <div className="mt12"><Radar vals={R.radar} labels={['소비 계획', '저축', '개념 이해', '추리력', '기록 습관']} /></div></div>
    </>,
    /* 1 전문가 피드백 */
    <>
      <div className="seg rp-seg">{Object.keys(R.expert).map((x) => <button key={x} className={ex === x ? 'on' : ''} onClick={() => { haptic(6); setEx(x); }}>{x}</button>)}</div>
      <div className="rp-ex" key={ex}>
        <div className="rp-k mt20">핀구 전문가가 말하는 {mon} {R.N}의 {ex}</div>
        <div className="rp-h">{E.h}</div>
        <div className="rp-subl">{E.sub}</div>
        <Tags t={E.tags} />
        <Img n={ex === '소비' ? 'p_flower_basket' : ex === '퀴즈' ? 'p_glass_smile' : ex === '주식' ? 'p_det_mag' : 'o_piggycoin'} className="rp-ill pop" />
        <div className="rp-sec">
          <div className="expert"><Img n={E.x} /><div><b>{E.who}</b><div className="cap">{E.role}</div></div></div>
          <Para t={E.b} />
        </div>
      </div>
    </>,
    /* 2 소비 분석 */
    <>
      <div className="rp-sec">
        <div className="rp-k">{R.N}의 기입장 · 쓴 돈</div>
        <div className="rp-big"><Count n={s.total} />원</div>
        <div className="rp-note">{s.total ? <>필요한 소비가 <b>{R.needPct}%</b>예요</> : '아직 소비 기록이 없어요'}</div>
        <div className="rp-rec mt16"><div><b>{r.record?.days28 || 0}일</b><span>최근 4주 기록한 날</span></div><div><b>{r.record?.streak || 0}일</b><span>지금 연속 기록</span></div><div><b>{r.record?.feel || 0}개</b><span>기분·한 줄 일기</span></div></div>
        <div className="mt20"><Donut parts={R.cats.length ? R.cats.map((c) => ({ v: c.amount, c: c.c })) : [{ v: 1, c: 'var(--g100)' }]} size={180} sw={30}><div><div className="cap">TOP 1</div><b style={{ fontSize: 18 }}>{R.cats[0]?.category || '-'}</b></div></Donut></div>
        {R.cats.length > 0 && <div className="rp-legend mt16">{R.cats.map((c) => <div key={c.category}><i style={{ background: c.c }} /><span>{c.category}</span><b>{pctOf(c.amount, s.total)}%</b></div>)}</div>}
      </div>
      <div className="rp-sec mt12"><b className="h3">주간 소비 추이</b><div className="cap mt4">최근 5주 소비예요. 점선은 평균이에요</div><div className="mt16"><VBars data={weeks} avg={wAvg} /></div></div>
      <div className="rp-sec mt12"><b className="h3">{R.N}의 최애 소비 목록</b><div className="cap mt4">자주 산 물건으로 라이프 스타일을 볼 수 있어요</div>
        {(s.top || []).length ? <div className="rp-top mt12">{s.top.map((t, i) => <div key={t.name}><b className="no">{i + 1}</b><Img n={t.icon || 'o_box'} /><span className="grow">{t.name}</span><b className="n">{t.n}회</b></div>)}</div> : <div className="cap mt12">아직 쓴 돈 기록이 없어요</div>}</div>
      <div className="rp-sec mt12"><div className="between"><b className="h3">용돈 사용 성향</b><span className="chip bl">{R.type}</span></div>
        <div className="rp-split mt16"><Grow pct={100 - R.savePct} style={{ background: 'var(--orange)' }} /><Grow pct={R.savePct} style={{ background: 'var(--sky)' }} /></div>
        <div className="between rp-splitl mt8"><span><i style={{ background: 'var(--orange)' }} />소비 {won(s.total)}원</span><span><i style={{ background: 'var(--sky)' }} />저축 {won(r.goals.saved)}원</span></div>
        <div className="rp-k mt20">필요 vs 갖고 싶어</div>
        <div className="rp-split mt8"><Grow pct={s.total ? R.needPct : 0} style={{ background: 'var(--sky)' }} /><Grow pct={R.wantPct} style={{ background: 'var(--pink)' }} /></div>
        <div className="between rp-splitl mt8"><span><i style={{ background: 'var(--sky)' }} />필요해 {won(s.need)}원</span><span><i style={{ background: 'var(--pink)' }} />갖고 싶어 {won(s.want)}원</span></div>
      </div>
    </>,
    /* 3 퀴즈 분석 */
    <>
      <div className="rp-sec"><div className="between"><b className="h3">{R.N}의 학습 여정</b><span className="chip bl">{stage}단계</span></div>
        <div className="rp-steps mt20">{['기초 문제 풀이', '개념 이해', '복습 정복'].map((t, i) => <div key={t} className={cx(i < stage && 'done', i === stage - 1 && 'cur')}><i>{i + 1}</i><span>{t}</span></div>)}</div></div>
      <div className="rp-sec mt12"><b className="h3">이번 주 퀴즈 출석</b><div className="cap mt4">{streak ? `7일 중 ${streak}일 퀴즈를 풀었어요` : '이번 주는 아직 퀴즈를 풀지 않았어요'}</div>
        <div className="rp-week mt16">{days.map((d, i) => <div key={i} className={d.on ? 'on' : ''}><span>{d.l}</span><i>{d.on && <Ico n="check" size={12} />}</i></div>)}</div></div>
      <div className="rp-sec mt12"><b className="h3">분야별 정답률</b>
        {R.qc.length ? <div className="rp-bars mt16">{R.qc.map((c, i) => <div key={c.category}><span>{c.category}</span><div className="tr"><Grow pct={c.rate} style={{ background: CAT_C[i % CAT_C.length] }} /></div><b>{c.rate}%</b></div>)}</div> : <div className="cap mt12">퀴즈를 풀면 분야별로 보여줘요</div>}</div>
      {R.best && <div className="rp-call mt12" style={{ '--c': 'var(--green)' }}><b>칭찬해 주세요!</b><p>{R.best.category} 퀴즈 {R.best.n}문제 중 {R.best.ok}개를 맞혔어요.</p></div>}
      {R.worst && R.worst.rate < 100 && <div className="rp-call mt12" style={{ '--c': 'var(--orange)' }}><b>어려워해요</b><p>{R.worst.category} 문제의 정답률이 {R.worst.rate}%예요.<br />다음 달 퀴즈에서 비중을 늘릴게요.</p></div>}
    </>,
    /* 4 대화 가이드 */
    <>
      <div className="center"><Img n="p_family" className="bob" style={{ width: 140, margin: '0 auto' }} /><div className="rp-h center mt8">{R.Nr} 위해<br />이렇게 대화해 봐요!</div><div className="cap mt8">이번 달 활동을 바탕으로 만든 맞춤 가이드예요</div></div>
      {R.guide.map((g) => <div key={g.k} className="rp-guide mt12" style={{ '--c': g.c }}><b>{g.k}</b><p>{g.t}</p></div>)}
    </>,
    /* 5 성장 지도 */
    <>
      <div className="rp-ice" style={{ backgroundImage: `url(${A('bg_ice')})` }}><Img n="o_iceberg" className="ib" />
        <span className="tg" style={{ left: 14, top: 40 }}>보이는 행동<b>{r.goals.success ? '꾸준한 저축' : s.total ? '스스로 고르기' : '첫 탐색'}</b></span>
        <span className="tg" style={{ right: 14, top: 150 }}>숨은 습관<b>{R.needPct >= 60 ? '계획 세우기' : '관심사 찾기'}</b></span>
        <span className="tg" style={{ left: 22, bottom: 22 }}>자라는 힘<b>{r.goals.total ? '자기조절력' : '호기심'}</b></span></div>
      <div className="rp-sec mt12"><b className="h3">성장 키워드</b><Tags t={R.kw} /></div>
      <div className="rp-sec mt12 rp-pingu"><Img n="p_glass_smile" /><div><b>핀구의 한마디</b><p>{r.goals.success ? <>이번 달 {R.Nn}<br />참는 힘이 쑥쑥 자랐어!</> : s.total ? <>스스로 고르고 판단하는 힘이<br />자라고 있어!</> : <>이제 막 출발했어!<br />다음 달이 기대돼</>}</p></div></div>
      <div className="rp-sec mt12"><b className="h3">이런 것을 배웠어요</b><div className="chips mt12">{(R.qc.length ? R.qc.map((c) => c.category) : ['필요와 욕구']).concat(r.goals.total ? ['저축'] : [], r.stock.cases ? ['주가와 뉴스'] : []).map((x) => <span key={x} className="chip bl">{x}</span>)}</div></div>
    </>,
  ][tab];
  return (
    <Screen h={<TopBar title="레포트" />}>
      {kidsOf().length > 1 && <div className="pad"><KidSel /></div>}
      <div className="rp-cover mt12"><span className="chip wh">{ym[0]}년 {mon} 레포트</span><div className="t mt12">{R.N}의<br />금융 성장 레포트</div><Img n="p_flower_chart" className="bob" style={{ width: 130, margin: '10px auto 0' }} /><div className="mt8 rp-cd">{md(r.gameDate)} 기준<i className="sep" />Lv.{r.kid.level} {r.kid.title || ''}</div></div>
      <div className="rp-experts"><b>핀구 전문가 3인이 함께 분석했어요</b><div className="row mt12">{[['x_kim', '김지연', '심리학 박사'], ['x_lee', '이다연', '데이터 분석가'], ['x_jung', '정재민', '경제 전문가']].map(([x, n, ro]) => <div key={x} className="ep"><Img n={x} /><b>{n}</b><span>{ro}</span></div>)}</div></div>
      <div className="rp-tabs">{RP_TABS.map((t, i) => <button key={t} className={tab === i ? 'on' : ''} onClick={(e) => pick(i, e)}>{t}</button>)}</div>
      <div className="pad rp-pane" key={tab}>{body}<div style={{ height: 24 }} /></div>
    </Screen>
  );
}
const DOWK = ['일', '월', '화', '수', '목', '금', '토'];
function PMore() { return <Screen h={<TopBar title="더보기" />}><MoreMenu /></Screen>; }

export const parentPages = {
  p_home: { C: PHome, tab: 'p_home' },
  p_ledger: { C: PLedger, tab: 'p_ledger' },
  p_goal: { C: PGoal },
  p_report: { C: PReport, tab: 'p_report' },
  p_more: { C: PMore, tab: 'p_more' },
};
