// 공통 화면: 온보딩 · 시간여행 · 알림 · 가족 · 계약 · 아이템 · 더보기 · 일기
import { useEffect, useMemo, useRef, useState } from 'react';
import { api, setUid, loadMe, useMe, ME, isKid, curKid, useCurKid, won, pp, md, dw, DOW, sleep, haptic, cx, refresh, useData, run } from '../lib/core';
import { go, back } from '../lib/nav';
import { hideBoot } from '../lib/boot';
import { sheet, closeSheet, toast, celebrate, busyCele, confirmBox, numpadSheet, flipDate, setWarp, uiStore } from '../lib/ui';
import { Img, Ico, Vid, Hdr, TopBar, Say, Empty, Chev, Count, Skel, Screen, Bar, LvProgress, actions } from '../lib/kit';
import { confetti, sparks, floatText, rel, shake, bump, stickerBurst, hearts, achieve, starRain } from '../lib/fx';
import { gotExp } from '../lib/game';
import { rankSheet } from './rank';

/* ── 스플래시 ── */
function Splash() {
  // 부팅 스플래시가 이 화면을 덮고 있다가 넘어갈 때 함께 걷혀요 (영상이 처음부터 다시 시작되는 끊김 방지)
  const next = () => { go('intro', {}, 'root'); hideBoot(); };
  useEffect(() => { const t = setTimeout(next, 2600); return () => clearTimeout(t); }, []);
  const snow = useMemo(() => Array.from({ length: 22 }, (_, i) => ({ left: Math.random() * 100 + '%', animationDuration: 4 + Math.random() * 5 + 's', animationDelay: -Math.random() * 6 + 's', '--dx': (Math.random() - 0.5) * 80 + 'px', width: 4 + Math.random() * 6, height: 4 + Math.random() * 6, key: i })), []);
  return (
    <div className="splash" onClick={next}>
      <Vid n="v_splash" poster="k_splash" className="spv" />
      <div className="snow">{snow.map(({ key, ...s }) => <i key={key} style={s} />)}</div>
      <div className="spt"><Img n="o_logo" className="lg" /><h1>핀구</h1><p>우리 가족 첫 금융 놀이터</p></div>
    </div>
  );
}

/* ── 인트로 (스와이프) ── */
const INTRO = [
  { v: 'v_intro0', k: 'k_intro0', o: ['o_coin', 'o_piggy'], t: '용돈을 똑똑하게', d: '받은 돈, 쓴 돈을 기입장에 적고\n필요한지 갖고 싶은지 생각해봐요' },
  { v: 'v_intro1', k: 'k_intro1', o: ['o_chart', 'o_notes'], t: '핀구탐정이 되어 주식 공부', d: '사건 속 단서를 모아\n주가가 오를지 내릴지 추리해요' },
  { v: 'v_intro2', k: 'k_intro2', o: ['o_mail', 'r_heart'], t: '가족과 함께 성장해요', d: '계약서로 약속하고, 응원 카드를 주고받고\n시간 여행으로 하루를 빠르게!' },
];
function Intro() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const x0 = useRef(null);
  const to = (n) => { if (n < 0 || n > 2) return; setDir(n > i ? 1 : -1); setI(n); haptic(6); };
  const s = INTRO[i];
  return (
    <div className="intro" onPointerDown={(e) => (x0.current = e.clientX)} onPointerUp={(e) => { if (x0.current === null) return; const dx = e.clientX - x0.current; x0.current = null; if (dx < -50) to(i + 1); if (dx > 50) to(i - 1); }}>
      <div className="vis" key={i} style={{ '--dir': dir }}>
        <Vid n={s.v} poster={s.k} className="iv" />
        <Img n={s.o[0]} className="obj" style={{ left: 20, top: 'calc(env(safe-area-inset-top) + 30px)' }} />
        <Img n={s.o[1]} className="obj" style={{ right: 20, top: 'calc(env(safe-area-inset-top) + 90px)', animationDelay: '-3s' }} />
      </div>
      <div className="itx pad center stg" key={'t' + i}>
        <div className="dots">{INTRO.map((_, k) => <i key={k} className={k === i ? 'on' : ''} onClick={() => to(k)} />)}</div>
        <div className="h1 mt20">{s.t}</div><div className="sub mt12" style={{ whiteSpace: 'pre-line', fontSize: 15 }}>{s.d}</div>
      </div>
      <div className="foot"><div className="btns">
        {i < 2 && <button className="btn gray" onClick={() => go('role')}>건너뛰기</button>}
        <button className={cx('btn', i === 2 && 'shine')} onClick={() => (i < 2 ? to(i + 1) : go('role'))}>{i < 2 ? '다음' : '체험 시작하기'}</button>
      </div><button className="lnk" onClick={() => go('login')}>이미 계정이 있나요? <b>로그인</b></button></div>
    </div>
  );
}

/* ── 역할 · 프로필 ── */
const OB = { role: null, nick: '', avatar: null, age: 'elem_high', rel: 'mom', id: '', pw: '' };
/* 아이디 · 닉네임 중복검사 (입력 멈추고 0.4초 뒤 서버 확인) */
const ID_RE = /^[a-z0-9_]{4,16}$/;
function useDup(kind, v) {
  const [r, setR] = useState({ s: 'idle' });
  useEffect(() => {
    const t = v.trim();
    if (!t) return setR({ s: 'idle' });
    if (kind === 'loginId' && !ID_RE.test(t)) return setR({ s: 'bad', msg: '영문 소문자, 숫자, _ 로 4~16자' });
    setR({ s: 'wait', msg: '확인하는 중…' });
    let live = true;
    const h = setTimeout(() => api(`/auth/check?${kind}=${encodeURIComponent(t)}`).then((x) => live && setR({ s: x.ok ? 'ok' : 'bad', msg: x.msg })).catch(() => live && setR({ s: 'bad', msg: '확인하지 못했어요. 다시 시도해 주세요' })), 400);
    return () => { live = false; clearTimeout(h); };
  }, [kind, v]);
  return r;
}
export const EMO_IMG = { '❤️': 'r_heart', '👍': 'i_like', '👏': 'p_thumb', '🤗': 'p_hug', '🤔': 'e_think', '😮': 'e_wow' };
const Hint = ({ r, def }) => <div className={cx('fhint', r.s)}>{r.s === 'ok' && <i><Ico n="check" size={12} /></i>}{r.msg || def}</div>;
function Field({ label, children, hint }) { return <label className="fld"><span className="fl">{label}</span>{children}{hint}</label>; }

/* ── 로그인 ── */
function Login() {
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const box = useRef();
  const ok = id.trim() && pw;
  const submit = async () => {
    if (!ok || busy) return;
    setBusy(true); setErr('');
    try {
      const r = await api('/auth/login', { loginId: id, password: pw });
      setUid(r.userId);
      await loadMe();
      toast(`${r.nickname}님,\n다시 만나서 반가워요!`, ME()?.avatar || 'p_wave', { top: true, sub: isKid() ? '오늘도 핀구랑 돈 공부해요' : '아이의 소식을 확인해 보세요' });
      go(isKid() ? 'k_home' : 'p_home', {}, 'root');
    } catch (e) { setErr(e.message); shake(box.current); haptic([10, 40, 10]); } finally { setBusy(false); }
  };
  return (
    <Screen h={<Hdr t="" />} bodyCls="wz" foot={<><button className="btn big" disabled={!ok || busy} onClick={submit}>{busy ? '들어가는 중…' : '로그인'}</button><button className="lnk" onClick={() => go('role')}>처음이라면 <b>새로 시작하기</b></button></>}>
      <div className="pad wz-step auth">
        <Img n="p_wave" className="pop pf-mini" />
        <div className="wz-q center">다시 만나서 반가워요!</div><div className="wz-s center">만들어 둔 아이디로 이어서 체험해요</div>
        <div className="mt28" ref={box}>
          <Field label="아이디"><input className="inp" autoCapitalize="off" autoCorrect="off" autoComplete="username" maxLength={16} placeholder="아이디" value={id} onChange={(e) => { setId(e.target.value.toLowerCase()); setErr(''); }} /></Field>
          <Field label="비밀번호"><div className="pwb"><input className="inp" type={show ? 'text' : 'password'} autoComplete="current-password" maxLength={32} placeholder="비밀번호" value={pw} onChange={(e) => { setPw(e.target.value); setErr(''); }} onKeyDown={(e) => e.key === 'Enter' && submit()} /><button type="button" onClick={() => setShow(!show)}>{show ? '숨기기' : '보기'}</button></div></Field>
          {err && <div className="fhint bad">{err}</div>}
        </div>
      </div>
    </Screen>
  );
}
function Role() {
  const [role, setRole] = useState(OB.role);
  const pick = (r, e) => { OB.role = r; setRole(r); const p = rel(e.currentTarget); sparks(p.x, p.y, 12); };
  const say = role === 'parent' ? <>가입 후 <b>가족 연결</b>에서<br />아이 아이디로 초대할 수 있어요</> : role === 'kid' ? <>가입 후 <b>가족 연결</b>에서<br />보호자에게 연결을 요청해요</> : <>역할을 골라봐!<br />아이 또는 보호자로 시작해요</>;
  return (
    <Screen h={<Hdr t="" />} foot={<button className="btn big" disabled={!role} onClick={() => go('profile')}>다음</button>}>
      <div className="pad stg role">
        <div className="h1 center">누구로 체험할까요?</div>
        <div className="sub center mt12">개인정보 없이 아이디와 비밀번호만 만들어요<br />가족은 가입 후 아이디로 연결해요</div>
        <div className="who mt28">
          <button className={role === 'kid' ? 'sel' : ''} onClick={(e) => pick('kid', e)}><div className="ci" style={{ background: '#E6F0FF' }}><Img n="p_main" /></div><b>아이</b><span>용돈을 관리하고<br />주식과 퀴즈로 배워요</span></button>
          <button className={role === 'parent' ? 'sel' : ''} onClick={(e) => pick('parent', e)}><div className="ci" style={{ background: '#FFF3D6' }}><Img n="p_family" /></div><b>보호자</b><span>용돈 보내기와 승인<br />레포트</span></button>
        </div>
        <div className="rsay mt28" key={role}>
          <Img n={role === 'parent' ? 'p_hug' : role === 'kid' ? 'p_thumb' : 'p_wave'} className="pop" />
          <div className="bub">{say}</div>
        </div>
      </div>
    </Screen>
  );
}
const eunN = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c <= 11171 && c % 28 ? '은' : '는'); };
const KID_AV = ['p_main', 'p_flower', 'p_plain', 'p_redhat'];
const KID_AV_N = { p_main: '기본 핀구', p_flower: '꽃 핀구', p_plain: '심플 핀구', p_redhat: '빨간모자 핀구' };
const AGES = [['elem_low', '초등 저학년', '1~3학년'], ['elem_high', '초등 고학년', '4~6학년'], ['middle', '중학생', '1~3학년']];
const RELS = [['mom', '엄마', 'p_hug'], ['dad', '아빠', 'p_thumb'], ['guardian', '보호자', 'p_family']];
function Profile() {
  const kid = OB.role === 'kid';
  const [av, setAv] = useState(OB.avatar && (kid ? KID_AV : ['p_family']).includes(OB.avatar) ? OB.avatar : kid ? 'p_main' : 'p_family');
  const [nick, setNick] = useState(OB.nick);
  const [seg, setSeg] = useState(kid ? OB.age : OB.rel);
  const [busy, setBusy] = useState(false);
  const [st, setSt] = useState({ i: 0, dir: 1 });
  const [lid, setLid] = useState(OB.id);
  const [pw, setPw] = useState(OB.pw);
  const [pw2, setPw2] = useState(OB.pw);
  const [show, setShow] = useState(false);
  const inp = useRef(), idRef = useRef();
  const idR = useDup('loginId', lid), nkR = useDup('nickname', nick);
  const pwOk = pw.length >= 4, pwSame = pw === pw2;
  const acctOk = idR.s === 'ok' && pwOk && pwSame && pw2;
  const nickOk = nick.trim() && nkR.s === 'ok';
  useEffect(() => { OB.avatar = av; OB.nick = nick; OB.id = lid; OB.pw = pw; kid ? (OB.age = seg) : (OB.rel = seg); }, [av, nick, seg, lid, pw]);
  const keys = kid ? ['acct', 'av', 'nick', 'seg'] : ['acct', 'nick', 'seg'];
  const N = keys.length, step = keys[st.i], last = st.i === N - 1;
  const to = (i) => { haptic(6); setSt((x) => ({ i, dir: i > x.i ? 1 : -1 })); };
  const start = run(async () => {
    const n = nick.trim();
    if (!n) { to(keys.indexOf('nick')); return toast('닉네임을 입력해 주세요', 'e_sweat'); }
    setBusy(true);
    try {
      let r;
      try { r = await api('/demo/start', { role: OB.role, nickname: n, avatar: av, ageBand: OB.age, relation: OB.rel, loginId: lid.trim(), password: pw }); }
      catch (e) { if (/아이디/.test(e.message)) to(0); else if (/닉네임/.test(e.message)) to(keys.indexOf('nick')); throw e; }
      setUid(r.userId); Object.assign(OB, { pw: '' });
      const m = await loadMe();
      await celebrate({ img: kid ? 'p_rich' : 'p_family_coin', kind: 'money', title: '핀구에 온 걸 환영해요!', sub: `${n}님, 환영해요!\n다음엔 아이디 ${lid.trim()}(으)로\n로그인하면 이어서 할 수 있어요`, btn: '출발!' });
      go(isKid() ? 'k_home' : 'p_home', {}, 'root');
    } finally { setBusy(false); }
  });
  const next = () => {
    if (step === 'acct' && !acctOk) { shake(idRef.current); return; }
    if (step === 'nick' && !nickOk) { shake(inp.current); return toast(nkR.msg || '닉네임을 입력해 주세요', 'e_sweat'); }
    last ? start() : to(st.i + 1);
  };
  useEffect(() => { if (step === 'nick') setTimeout(() => inp.current?.focus(), 380); }, [step]);
  const body = {
    acct: (<div className="auth">
      <div className="wz-q center">계정을 만들어요</div><div className="wz-s center">이름이나 전화번호 같은 개인정보는 받지 않아요<br />다음에 이어서 하려면 꼭 기억해 둬요!</div>
      <div className="mt28" ref={idRef}>
        <Field label="아이디" hint={<Hint r={idR} def="영문 소문자, 숫자, _ 로 4~16자" />}><input className={cx('inp', idR.s === 'ok' && 'ok', idR.s === 'bad' && 'bad')} autoCapitalize="off" autoCorrect="off" autoComplete="username" maxLength={16} placeholder="예) pingu123" value={lid} onChange={(e) => setLid(e.target.value.toLowerCase().replace(/\s/g, ''))} /></Field>
        <Field label="비밀번호" hint={<div className={cx('fhint', pw && (pwOk ? 'ok' : 'bad'))}>{pw && pwOk && <i><Ico n="check" size={12} /></i>}4자 이상</div>}><div className="pwb"><input className="inp" type={show ? 'text' : 'password'} autoComplete="new-password" maxLength={32} placeholder="비밀번호" value={pw} onChange={(e) => setPw(e.target.value)} /><button type="button" onClick={() => setShow(!show)}>{show ? '숨기기' : '보기'}</button></div></Field>
        <Field label="비밀번호 확인" hint={pw2 ? <div className={cx('fhint', pwSame ? 'ok' : 'bad')}>{pwSame && <i><Ico n="check" size={12} /></i>}{pwSame ? '비밀번호가 같아요' : '비밀번호가 달라요'}</div> : null}><input className="inp" type={show ? 'text' : 'password'} autoComplete="new-password" maxLength={32} placeholder="한 번 더 입력" value={pw2} onChange={(e) => setPw2(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && next()} /></Field>
      </div>
    </div>),
    av: (<>
      <div className="wz-q center">어떤 핀구로 할까?</div><div className="wz-s center">나를 대신할 캐릭터를 골라줘</div>
      <div className="avbig"><Img key={av} n={av} className="pop" style={{ width: '92%', marginTop: '18%' }} /></div>
      <div className="pf-name">{KID_AV_N[av]}</div>
      <div className="avs mt16">{KID_AV.map((a) => <button key={a} className={a === av ? 'sel' : ''} onClick={(e) => { setAv(a); haptic(6); const p = rel(e.currentTarget); sparks(p.x, p.y, 10); }}><Img n={a} /></button>)}</div>
    </>),
    nick: (<div className="wz-center center">
      <Img n={av} className="pop pf-mini" />
      <div className="wz-q">{kid ? '이름을 알려줘!' : '어떻게 불러드릴까요?'}</div><div className="wz-s">핀구에서 쓰는 닉네임이에요 (최대 12자)</div>
      <input ref={inp} className="wz-inp inp" maxLength={12} placeholder={kid ? '예) 핀구왕' : '예) 민준맘'} value={nick} onChange={(e) => setNick(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && next()} />
      <Hint r={nkR} def="다른 사람과 겹치지 않는 닉네임이어야 해요" />
    </div>),
    seg: (<>
      <div className="wz-q center">{kid ? `${eunN(nick.trim() || '너')} 몇 학년이야?` : '아이와 어떤 관계인가요?'}</div><div className="wz-s center">{kid ? '나이에 맞는 퀴즈와 미션을 준비할게' : '아이 화면에 이렇게 보여요'}</div>
      <div className="pf-list mt28">{kid
        ? AGES.map(([k, l, d]) => <button key={k} className={seg === k ? 'sel' : ''} onClick={() => { setSeg(k); haptic(6); }}><b>{l}</b><span>{d}</span></button>)
        : RELS.map(([k, l, im]) => <button key={k} className={seg === k ? 'sel' : ''} onClick={() => { setSeg(k); haptic(6); }}><Img n={im} /><b>{l}</b></button>)}</div>
    </>),
  }[step];
  return (
    <Screen h={<Hdr t="" onBack={st.i ? () => to(st.i - 1) : undefined} />} bodyCls="wz"
      foot={<button className={cx('btn big', last && 'shine')} disabled={busy || (step === 'acct' && !acctOk) || (step === 'nick' && !nickOk)} onClick={next}>{busy ? '가족을 만드는 중…' : last ? '핀구 시작하기' : '다음'}</button>}>
      <div className="wz-prog"><i style={{ width: (st.i + 1) / N * 100 + '%' }} /></div>
      <div className="pad wz-step" key={step} style={{ '--dir': st.dir }}>{body}</div>
    </Screen>
  );
}

/* ── ⏱ 시간 여행 ── */
actions.timeSheet = () => ME()?.family && sheet(() => {
  const me = ME();
  return (
    <>
      <div className="center"><Img n="p_sleep" className="pop" style={{ width: 110, margin: '0 auto' }} /><div className="h2 mt8">시간 여행</div>
        <div className="sub mt8">지금은 <b>{md(me.family.gameDate)} ({dw(me.family.gameDate)})</b>이에요.<br />시간을 넘기면 용돈, 주식 결과, 모으기 기한이 처리돼요.</div></div>
      <div className="g2 mt20">
        <button className="card tap center" style={{ padding: '20px 10px' }} onClick={() => warp(1)}><Img n="p_sun" className="wico" /><b className="h3">하루 넘기기</b><div className="cap mt4">주식 결과 확인</div></button>
        <button className="card tap center" style={{ padding: '20px 10px' }} onClick={() => warp(7)}><Img n="o_calendar" className="wico" /><b className="h3">일주일 넘기기</b><div className="cap mt4">용돈날과 주간 일기</div></button>
      </div>
    </>
  );
});
const addDays = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
async function warp(days) {
  closeSheet(true);
  const from = ME().family.gameDate;
  setWarp({ date: from, phase: 'run' }); haptic([10, 30, 10, 30, 10]);
  const req = api('/time', { days });
  for (let i = 1; i <= days; i++) { await sleep(days === 1 ? 900 : 260); setWarp({ date: addDays(from, i), phase: 'run', tick: i }); }
  let r;
  try { r = await req; } catch (e) { setWarp(null); toast(e.message, 'e_sweat'); return; }
  setWarp({ date: r.to, phase: 'done' });
  await sleep(380);
  const evs = r.events.length ? r.events : [{ icon: 'p_sleep', text: '특별한 일이 없었어요. 기입장이나 퀴즈를 해볼까?', date: r.to }];
  setWarp({ date: r.to, phase: 'ev', evs, n: r.events.length });
  if (r.events.some((e) => e.type === 'stock' || e.type === 'allowance' || e.type === 'give')) setTimeout(() => { confetti(40); starRain(14, ['o_coin', 'r_sparkle', 'o_star']); }, 300);
}
export function Warp() {
  const { warp: w } = uiStore.use();
  const dd = useRef();
  useEffect(() => bump(dd.current), [w?.tick]);
  const [bye, setBye] = useState(false);
  useEffect(() => { if (w?.phase === 'run' && !w.tick) setBye(false); }, [w]);
  if (!w) return null;
  const ok = async () => { setBye(true); setTimeout(() => setWarp(null), 300); await refresh(); flipDate(); };
  return (
    <div className={cx('warp', w.phase !== 'run' && 'done')} style={bye ? { animation: 'fade .3s reverse forwards' } : undefined}>
      <div className="stars" />
      {w.phase !== 'ev' && <div className="clock"><span style={{ left: '50%', top: 8, transform: 'translateX(-50%)' }}>12</span><span style={{ right: 12, top: '50%', transform: 'translateY(-50%)' }}>3</span><span style={{ left: '50%', bottom: 8, transform: 'translateX(-50%)' }}>6</span><span style={{ left: 14, top: '50%', transform: 'translateY(-50%)' }}>9</span><i className="h" /><i className="m" /><b /></div>}
      <div className="dd" ref={dd}>{md(w.date)} ({dw(w.date)})</div>
      <div className="lbl">{w.phase === 'ev' ? (w.n ? `${w.n}개의 일이 있었어요` : '별일 없이 지나갔어요') : '시간이 빠르게 흐르는 중…'}</div>
      {w.phase === 'ev' && <div className="evs">{w.evs.map((e, i) => <div key={i} className="ev" style={{ animationDelay: i * 160 + 'ms' }}><Img n={e.icon} /><div>{e.text}<small>{md(e.date)}</small></div></div>)}
        <button className="btn mt8" style={{ animation: `pop .4s ${w.evs.length * 160 + 200}ms both` }} onClick={ok}>확인</button></div>}
    </div>
  );
}

/* ── 알림 ── */
const LINK = { ledger: () => (isKid() ? ['k_ledger', { sub: 'ledger' }] : ['p_ledger', { sub: 'ledger' }]), requests: () => (isKid() ? 'requests' : ['p_ledger', { sub: 'req' }]), moa: () => (isKid() ? ['k_ledger', { sub: 'moa' }] : ['p_ledger', { sub: 'moa' }]), stock: 'k_stock', diary: 'diary', contract: 'contract', family: 'family', kid: 'p_home', quiz: 'k_quiz', rank: () => (isKid() ? 'rank' : 'p_home'), more: 'items' };
const NOTI_IMG = { welcome: 'p_wave', allowance: 'o_money', allow_req: 'o_mail', ledger: 'o_notes', give: 'o_money', purchase: 'o_basket', reaction: 'r_heart', contract: 'o_notes', goal: 'o_piggy', goal_req: 'o_piggy', cheer: 'o_mail', stock_result: 'o_chart', diary_due: 'o_diary', diary: 'o_diary', level_up: 'r_lvup', link: 'p_family', link_request: 'p_family', link_invite: 'p_family', mock_req: 'p_det_mag', mock_charge: 'p_det_mag', mock_nudge: 'p_det_mag', rank: 'r_trophy' };
const NOTI_CAT = [
  ['money', '용돈과 기입장', 'o_money', ['ledger', 'give', 'allowance', 'allow_req', 'purchase', 'reaction', 'contract', 'diary', 'diary_due']],
  ['moa', '모으기', 'o_piggy', ['goal', 'goal_req', 'cheer']],
  ['stock', '핀구탐정', 'p_det_mag', ['stock_result', 'mock_req', 'mock_charge', 'mock_nudge']],
  ['family', '가족', 'p_family', ['link', 'link_request', 'link_invite', 'welcome']],
  ['etc', '성장, 기타', 'r_lvup', []],
];
const notiCat = (t) => (NOTI_CAT.find((c) => c[3].includes(t)) || NOTI_CAT[4])[0];
function Noti() {
  const [list] = useData(() => api('/noti'));
  const [cat, setCat] = useState('all');
  useEffect(() => { if (ME()?.unread) api('/noti/read', {}).catch(() => {}); }, []);
  const open = (v) => { let l = LINK[v]; if (typeof l === 'function') l = l(); if (!l) return; if (Array.isArray(l)) return go(l[0], l[1], 'tab'); if (['k_stock', 'k_quiz', 'p_home'].includes(l)) return go(l, {}, 'tab'); go(l); };
  const item = (n) => (
    <div key={n.id} className="noti mt8 tap" onClick={() => open(n.link)} style={n.read_at ? { opacity: 0.6, boxShadow: 'none' } : undefined}>
      <span className={n.read_at ? '' : 'nn'}><Img n={NOTI_IMG[n.type] || 'o_mail'} /></span>
      <div className="grow"><b style={{ fontSize: 14 }}>{n.title}</b>{n.body && <div className="cap mt4">{n.body}</div>}</div><span className="cap">{md(n.game_date)}</span>
    </div>);
  const groups = list ? NOTI_CAT.map((c) => [c, list.filter((n) => notiCat(n.type) === c[0])]).filter(([, a]) => a.length) : [];
  const shown = cat === 'all' ? groups : groups.filter(([c]) => c[0] === cat);
  return (
    <Screen h={<Hdr t="알림" />}>
      {!list ? <Skel /> : <div className="pad">{list.length ? <>
        <div className="chips scroll ncats">
          <button className={cx('chip', cat === 'all' && 'sel')} onClick={() => setCat('all')}>전체 {list.length}</button>
          {groups.map(([c, a]) => <button key={c[0]} className={cx('chip', cat === c[0] && 'sel')} onClick={() => setCat(c[0])}>{c[1]} {a.length}{a.some((n) => !n.read_at) && <i className="ndot" />}</button>)}
        </div>
        <div className="stg" key={cat}>{shown.map(([c, a]) => (
          <div key={c[0]} className="ngrp">
            {cat === 'all' && <div className="nhd"><Img n={c[2]} /><b>{c[1]}</b><span className="cap">{a.length}</span>{a.length > 3 && <button className="cap tap nmore" onClick={() => setCat(c[0])}>모두 보기</button>}</div>}
            {(cat === 'all' ? a.slice(0, 3) : a).map(item)}
          </div>))}</div>
      </> : <Empty img="p_sleep">아직 알림이 없어요</Empty>}</div>}
    </Screen>
  );
}

// 보호자가 없는 아이: 보호자가 필요한 기능 앞에서 가족 연결로 안내
export const hasParent = (me) => !!me?.members?.some((m) => m.role === 'parent');
export const needParent = async (me, why) => {
  if (hasParent(me)) return true;
  if (await confirmBox('먼저 보호자와 연결해요', why, '가족 연결하러 가기', 'p_family')) go('family');
  return false;
};

/* ── 가족 연결 ── */
function Family() {
  const me = useMe();
  const [f] = useData(() => api('/family'));
  const [code, setCode] = useState(null);
  const [cin, setCin] = useState('');
  const [q, setQ] = useState('');
  const [found, setFound] = useState(null);
  const [err, setErr] = useState('');
  const cref = useRef(), qref = useRef();
  const parent = !isKid(me);
  const linked = !parent && me?.members.some((m) => m.role === 'parent');
  const done = async () => { await celebrate({ img: 'p_family', kind: 'love', title: '가족 연결 완료!', sub: parent ? '이제 가족과 함께해요' : '이제 보호자와 함께\n용돈과 모으기를 할 수 있어요' }); await loadMe(); go(isKid() ? 'k_home' : 'p_home', {}, 'root'); };
  const make = run(async () => { const r = await api('/family/code', {}); setCode(r.code); navigator.clipboard?.writeText(r.code).then(() => toast('코드를 복사했어요', 'o_mail')).catch(() => {}); });
  const join = run(async () => {
    const c = cin.trim().toUpperCase();
    if (c.length !== 6) return shake(cref.current);
    const r = await api('/family/join', { code: c });
    if (r.status === 'approved') await done();
    else { toast('연결 요청을 보냈어요\n보호자가 수락하면 연결돼요', 'o_mail'); refresh(); }
  });
  const search = async () => {
    setErr(''); setFound(null);
    if (q.trim().length < 4) return shake(qref.current);
    try { setFound(await api('/family/search?id=' + encodeURIComponent(q.trim()))); } catch (e) { setErr(e.message); }
  };
  const ask = run(async () => {
    const r = await api('/family/ask', { userId: found.id });
    toast(r.status === 'invited' ? `${found.nickname}에게 초대를 보냈어요\n수락하면 연결돼요` : `${found.nickname}에게 연결을 요청했어요\n승인하면 연결돼요`, 'o_mail');
    setFound(null); setQ(''); refresh();
  });
  const decide = (id, ok, e) => run(async () => {
    const p = rel(e.currentTarget);
    const r = await api('/family/requests/' + id, { approve: ok });
    if (r.joined) return done();
    if (ok) { hearts(p, 8); confetti(50); toast('가족이 되었어요!', 'p_family'); await loadMe(); } else toast(parent ? '요청을 거절했어요' : '초대를 거절했어요');
    refresh();
  })();
  const cancel = (id) => run(async () => { await api(`/family/invites/${id}/cancel`, {}); toast('초대를 취소했어요'); refresh(); })();
  const unlink = (m) => run(async () => {
    if (!(await confirmBox(`${m.nickname}${pp(m.nickname, '과', '와')} 연결을 끊을까요?`, '진행 중인 모으기는 끝나고\n모은 돈은 아이에게, 지원금은 보호자에게 돌아가요\n용돈 계약과 주식 탐정 허락도 끝나요', '연결 끊기', 'p_sad'))) return;
    await api('/family/unlink', { userId: m.id }); toast(`${m.nickname}${pp(m.nickname, '과', '와')} 연결을 끊었어요`); await loadMe(); refresh();
  })();
  if (!f || !me) return <Screen h={<Hdr t="가족 연결" />}><Skel /></Screen>;
  const Ava = ({ m }) => <div className="av" style={{ width: 44, height: 44, background: m.role === 'kid' ? 'var(--sky-l)' : '#FFF3D6' }}><Img n={m.avatar} /></div>;
  return (
    <Screen h={<Hdr t="가족 연결" />}>
      <div className="pad stg">
        {f.invites?.length > 0 && <div className="card hl"><div className="h3">가족 초대가 왔어요</div>{f.invites.map((r) => (
          <div key={r.id} className="row mt12"><Ava m={{ ...r, role: 'parent' }} /><div className="grow"><b>{r.nickname}</b><div className="cap">보호자</div></div>
            <button className="btn xs gray" onClick={(e) => decide(r.id, false, e)}>거절</button><button className="btn xs" onClick={(e) => decide(r.id, true, e)}>수락</button></div>))}</div>}
        {parent && f.requests.length > 0 && <div className="card hl mt12"><div className="h3">연결 요청 {f.requests.length}</div>{f.requests.map((r) => (
          <div key={r.id} className="row mt12"><Ava m={r} /><div className="grow"><b>{r.nickname}</b><div className="cap">{r.role === 'kid' ? '아이' : '보호자'}</div></div>
            <button className="btn xs gray" onClick={(e) => decide(r.id, false, e)}>거절</button><button className="btn xs" onClick={(e) => decide(r.id, true, e)}>승인</button></div>))}</div>}
        <div className="card mt12"><div className="h3">우리 가족</div><div className="mt12">{me.members.map((m) => (
          <div key={m.id} className="row" style={{ padding: '8px 0' }}><Ava m={m} />
            <b className="grow">{m.nickname}{m.id === me.user.id && <> <span className="chip bl" style={{ height: 22 }}>나</span></>}</b>{m.is_bot && <span className="chip">체험용</span>}<span className="cap">{m.role === 'kid' ? '아이' : '보호자'}</span>
            {parent && m.role === 'kid' && !m.is_bot && <button className="btn xs gray" style={{ marginLeft: 8 }} onClick={() => unlink(m)}>연결 끊기</button>}</div>))}</div>
          {parent && <div className="cap mt8">아이가 여러 명이면 모두 연결해서 한 번에 관리할 수 있어요</div>}
          {!parent && !linked && <div className="cap mt8">보호자와 연결하면 용돈 요청, 모으기, 용돈 계약서, 주식 탐정을 함께 할 수 있어요</div>}</div>
        {linked ? <div className="card mt12"><div className="sub">보호자와 연결돼 있어요. 다른 가족으로 옮기려면 보호자가 먼저 연결을 끊어야 해요.</div></div> : <>
          <div className="card mt12"><div className="h3">아이디로 찾기</div><div className="sub mt4">{parent ? '아이 아이디를 입력하고 초대를 보내요. 아이가 수락하면 연결돼요' : '보호자 아이디를 입력하고 연결을 요청해요. 보호자가 수락하면 연결돼요'}</div>
            <div className="srch mt12"><input ref={qref} className="inp" placeholder="아이디" autoCapitalize="off" autoComplete="off" value={q} onChange={(e) => { setQ(e.target.value); setErr(''); setFound(null); }} onKeyDown={(e) => e.key === 'Enter' && search()} /><button className="btn sm" onClick={search}>찾기</button></div>
            {err && <div className="cap mt8" style={{ color: 'var(--red,#F25555)' }}>{err}</div>}
            {found && <div className="row found mt12"><Ava m={found} /><div className="grow"><b>{found.nickname}</b><div className="cap">{found.role === 'kid' ? '아이' : '보호자'}</div></div><button className="btn xs" onClick={ask}>{parent ? '초대하기' : '연결 요청'}</button></div>}
            {parent && f.sent?.length > 0 && <div className="mt16"><div className="cap">수락을 기다리는 초대</div>{f.sent.map((r) => (
              <div key={r.id} className="row mt8"><Ava m={r} /><b className="grow">{r.nickname}</b><span className="cap" style={{ marginRight: 8 }}><Img n="i_wait" className="ici" />대기 중</span><button className="btn xs gray" onClick={() => cancel(r.id)}>취소</button></div>))}</div>}
            {!parent && f.myRequest?.status === 'pending' && <div className="cap mt12" style={{ color: 'var(--orange)' }}><Img n="i_wait" className="ici" />보호자의 승인을 기다리는 중이에요</div>}</div>
          <div className="card mt12 center"><div className="h3">가족 코드 보내기</div><div className="sub mt4">{parent ? '아이에게 코드를 알려주면 우리 가족으로 연결돼요' : '보호자에게 코드를 알려주면 연결돼요'}</div>
            <div className="mt16">{code ? <><div className="code6">{code.split('').map((c, i) => <span key={i} style={{ animationDelay: i * 80 + 'ms' }}>{c}</span>)}</div><div className="cap mt12">24시간 동안 쓸 수 있어요</div></> : <button className="btn sm" onClick={make}>코드 만들기</button>}</div></div>
          <div className="card mt12"><div className="h3">코드로 연결하기</div><div className="sub mt4">{parent ? '다른 가족에게 받은 6자리 코드를 입력해요' : '보호자에게 받은 6자리 코드를 입력해요'}</div>
            <input ref={cref} className="codein mt12" maxLength={6} placeholder="ABC123" autoComplete="off" value={cin} onChange={(e) => setCin(e.target.value.toUpperCase())} /><button className="btn mt12" onClick={join}>연결 요청</button></div>
        </>}
      </div>
    </Screen>
  );
}

/* ── 용돈 계약서 ── */
export const CYC = { weekly: '매주', biweekly: '2주마다', monthly: '매달' };
const RULES = ['용돈의 30%는 먼저 저축하기', '5,000원 넘는 물건은 하루 고민하기', '일주일에 한 번 주간 일기 쓰기', '용돈 계약은 한 달마다 다시 이야기하기'];
function ContractBody() {
  const me = useMe();
  const kidMe = isKid(me);
  const kid = kidMe ? me?.user : curKid(me);
  const [d] = useData(async () => api('/contract' + (kidMe ? '' : '?kid=' + kid.id)), [kid?.id]);
  const [cf, setCf] = useState(null);
  const seal = useRef();
  const c = d === undefined ? undefined : d;
  useEffect(() => { if (c === undefined) return; setCf((x) => (x && x.kid === kid.id ? x : { kid: kid.id, edit: !c, amount: c?.amount || 10000, cycle: c?.cycle || 'weekly', payDow: c?.pay_dow ?? 1, rules: c?.rules || [RULES[0]] })); }, [c, kid?.id]);
  const set = (o) => setCf((x) => ({ ...x, ...o }));
  const stampSeal = () => setTimeout(() => { const s = seal.current; if (!s) return; s.classList.add('anim'); haptic([30, 20, 60]); setTimeout(() => { const p = rel(s); sparks(p.x, p.y, 18, ['#F25555', '#FFC21A']); stickerBurst(p, ['r_stamp', 'r_heart', 'r_sparkle', 'e_party'], 8); confetti(40); }, 350); }, 120);
  const save = run(async () => {
    const r = await api('/contract', { kidId: cf.kid, amount: cf.amount, cycle: cf.cycle, payDow: cf.payDow, rules: cf.rules });
    setCf(null);
    if (r.status === 'signed') { await refresh(); stampSeal(); toast(`${r.autoSignedBy || '상대'}가 바로 서명했어요!`, 'p_heart'); }
    else { toast('계약서를 보냈어요\n서명을 기다려요', 'o_mail'); refresh(); }
  });
  const sign = run(async () => { await api('/contract/sign', {}); setCf(null); await refresh(); stampSeal(); });
  const amt = run(async () => { const v = await numpadSheet({ title: '용돈 금액', max: 200000, quick: [1000, 5000, 10000], initial: cf.amount, img: 'o_money' }); if (v) set({ amount: Math.max(1000, v) }); });
  if (kidMe && me && !hasParent(me) && !c) return (
    <Screen h={<Hdr t="용돈 계약서" />} foot={<button className="btn" onClick={() => go('family')}>가족 연결하러 가기</button>}>
      <div className="pad"><Empty img="p_family">보호자와 연결하면<br />용돈 계약서를 함께 쓸 수 있어요</Empty></div>
    </Screen>
  );
  if (c === undefined || !cf) return <Screen h={<Hdr t="용돈 계약서" />}><Skel /></Screen>;
  if (cf.edit) {
    return (
      <Screen h={<Hdr t={c ? '계약서 수정' : '용돈 계약서 만들기'} />} foot={<button className="btn shine" onClick={save}>{kidMe ? '보호자에게 제안하기' : '아이에게 보내기'}</button>}>
        <div className="pad stg">
          <Say img={kidMe ? 'p_think' : 'p_hug'}>{kidMe ? '용돈을 얼마나, 언제 받을지 제안해봐! 보호자가 서명하면 계약 완료!' : `${kid.nickname}${pp(kid.nickname, '과', '와')} 용돈 약속을 정해보세요. 아이가 서명하면 자동으로 지급돼요.`}</Say>
          <div className="card mt16 tap" onClick={amt}><div className="cap">용돈 금액</div><div className="between mt4"><b style={{ fontSize: 26 }}><Count n={cf.amount} id="ctramt" />원</b><span className="chip bl">변경</span></div></div>
          <div className="cap mt16" style={{ fontWeight: 700 }}>주기</div><div className="seg mt8">{Object.entries(CYC).map(([k, l]) => <button key={k} className={cf.cycle === k ? 'on' : ''} onClick={() => set({ cycle: k })}>{l}</button>)}</div>
          <div className="cap mt16" style={{ fontWeight: 700 }}>받는 요일</div><div className="chips mt8">{DOW.map((d2, i) => <button key={i} className={cx('chip', cf.payDow === i && 'sel')} onClick={() => set({ payDow: i })}>{d2}</button>)}</div>
          <div className="cap mt16" style={{ fontWeight: 700 }}>우리의 약속</div><div className="opts mt8">{RULES.map((r) => { const on = cf.rules.includes(r); return <button key={r} className={cx('opt ck', on && 'sel')} onClick={() => set({ rules: on ? cf.rules.filter((x) => x !== r) : [...cf.rules, r] })}><i>{on && <Ico n="check" size={12} />}</i>{r}</button>; })}</div>
        </div>
      </Screen>
    );
  }
  const canSign = c && ((kidMe && c.status === 'sent') || (!kidMe && c.status === 'proposed'));
  const stLabel = { sent: '아이 서명을 기다리고 있어요', proposed: '보호자 서명을 기다리고 있어요', signed: '서명 완료' }[c?.status] || '';
  return (
    <Screen h={<Hdr t="용돈 계약서" />} foot={canSign ? <div className="btns"><button className="btn gray" onClick={() => set({ edit: true })}>수정 제안</button><button className="btn shine" onClick={sign}>서명하기</button></div> : <button className="btn gray" onClick={() => set({ edit: true })}>{c.status === 'signed' ? '계약 다시 쓰기' : '수정하기'}</button>}>
      <div className="pad stg"><div className="ctr"><h3>용 돈 계 약 서</h3><div className="cap center mt4">{stLabel}</div>
        <div className="mt16"><div className="ln"><span>받는 사람</span><b>{kid.nickname}</b></div><div className="ln"><span>금액</span><b>{won(c.amount)}원</b></div>
          <div className="ln"><span>주기</span><b>{CYC[c.cycle]} {DOW[c.pay_dow]}요일</b></div>{c.next_pay_date && <div className="ln"><span>다음 지급일</span><b>{md(c.next_pay_date)}</b></div>}</div>
        <div className="cap mt16" style={{ fontWeight: 800 }}>우리의 약속</div>{(c.rules || []).length ? c.rules.map((r, i) => <div key={i} style={{ fontSize: 14, marginTop: 8 }}>{i + 1}. {r}</div>) : <div className="cap mt8">-</div>}
        <div style={{ height: 70 }} />{c.status === 'signed' && <div className="seal2" ref={seal}>계약<br />완료</div>}</div>
        {c.status === 'signed' && <div className="mt16"><Say img="p_coin_run">시계 버튼으로 지급일을 넘기면<br />용돈이 자동으로 들어와요!</Say></div>}
      </div>
    </Screen>
  );
}

/* ── 캐릭터 꾸미기 ── */
function Items() {
  const me = useMe();
  const [items] = useData(() => api('/items'));
  const [pv, setPv] = useState(0);
  const [it, setIt] = useState(0);
  if (!items || !me) return <Screen h={<Hdr t="캐릭터 꾸미기" />}><Skel /></Screen>;
  const av = items.filter((i) => i.kind !== 'title'), ti = items.filter((i) => i.kind === 'title');
  const equip = (i, e) => run(async () => {
    if (!i.unlocked) { shake(e.currentTarget); return toast(`Lv.${i.unlock_level}${pp(i.unlock_level, '이', '가')} 되면 받을 수 있어요! 경험치를 더 모아 봐요`, 'r_lvup'); }
    const p = rel(e.currentTarget);
    await api('/items/equip', { itemId: i.id });
    stickerBurst(p, ['r_sparkle', 'r_crown', 'e_cool'], 7); setPv((x) => x + 1);
    await refresh();
  })();
  return (
    <Screen h={<Hdr t="캐릭터 꾸미기" />}>
      <div className="pad"><div className="center"><div className="avstage"><div className="spot" /><Img key={me.user.avatar + pv} n={me.user.avatar} className="bob pop avimg" /></div>
        <div className="chip ye mt12">Lv.{me.level.level} {me.user.title}</div></div><div className="card mt16"><LvProgress L={me.level} /></div>
        <div className="seg mt24">{['캐릭터', '칭호'].map((t, i) => <button key={t} className={it === i ? 'on' : ''} onClick={() => { haptic(6); setIt(i); }}>{t} {i ? ti.length : av.length}</button>)}</div>
        {it === 0 ? <div className="g3 mt16 stg" key="a">{av.map((i) => (
          <button key={i.id} className={cx('card tap center itm', i.equipped && 'eq', !i.unlocked && 'lk')} onClick={(e) => equip(i, e)}>
            <Img n={i.asset} style={{ width: 70, height: 70, objectFit: 'contain', margin: '0 auto' }} /><b style={{ fontSize: 12, display: 'block', marginTop: 4 }}>{i.name}</b><span className="cap">{i.unlocked ? (i.equipped ? '착용 중' : '착용하기') : <><Img n="i_lock" className="ici" />Lv.{i.unlock_level}</>}</span></button>))}</div>
        : <div className="opts mt16 stg" key="t">{ti.map((i) => (
          <button key={i.id} className={cx('opt', i.equipped && 'sel')} style={i.unlocked ? undefined : { opacity: 0.5 }} onClick={(e) => equip(i, e)}>{i.name}<span className="cap" style={{ marginLeft: 'auto' }}>{i.unlocked ? (i.equipped ? '사용 중' : '') : <><Img n="i_lock" className="ici" />Lv.{i.unlock_level}</>}</span></button>))}</div>}
      </div>
    </Screen>
  );
}

/* ── 소개 영상 ── */
function Promo() {
  return (
    <Screen h={<Hdr t="핀구 소개 영상" />}>
      <div className="pad">
        <div className="promov"><video src="/promo.mp4" poster="/promo_poster.jpg" controls playsInline preload="metadata" /></div>
        <div className="card mt12"><div className="h3">핀구와 함께하는 우리 아이 첫 경제 수업</div><div className="cap mt4">기록하기부터 생각하기, 모으기, 돈 박물관, 경제 탐정까지 아이 눈높이로 배워요. 보호자는 용돈 계약서와 부탁, 레포트로 함께해요.</div></div>
        <button className="btn mt12" onClick={() => window.open('/guide', '_blank')}>사용 가이드 보기</button>
      </div>
    </Screen>
  );
}

/* ── 더보기 (공통) ── */
export function MoreMenu() {
  const me = useMe();
  if (!me) return null;
  const kid = isKid(me);
  const Row = ({ img, t, onClick, extra }) => <button className="mrow tap" style={{ width: '100%' }} onClick={onClick}><Img n={img} /><span>{t}</span>{extra}<span className="chev"><Chev /></span></button>;
  const badge = (n) => n ? <span className="chip" style={{ background: 'var(--orange)', color: '#fff', marginLeft: 6 }}>{n}</span> : null;
  const L = me.level;
  return (
    <div className="pad stg">
      <div className="card"><div className="lvc"><div className="ava"><span className="clip"><Img n={me.user.avatar} /></span>{kid && <span className="lv">Lv.{L.level}</span>}</div><div className="grow"><div className="cap">{kid ? <>아이<i className="sep" />{me.user.title}</> : '보호자'}</div><div className="h2">{me.user.nickname}</div>{me.user.loginId && <div className="cap mt4">아이디 {me.user.loginId}</div>}</div><button className="btn xs gray" onClick={editNick}>수정</button></div>
        {kid && <div className="mt12"><LvProgress L={L} reward={false} /></div>}</div>
      <div className="card mt12" style={{ padding: '4px 16px' }}>
        <Row img="o_diary" t={kid ? '주간 일기' : '아이 주간 일기'} onClick={() => go('diary')} />
        <Row img="o_notes" t="용돈 계약서" onClick={() => go('contract')} />
        {kid && <Row img="p_glass_smile" t="캐릭터 꾸미기" onClick={() => go('items')} />}
        {kid && <Row img="o_coins" t="돈 박물관 게임" onClick={() => go('money')} />}
        {kid && <Row img="r_crown" t="이번 주 랭킹" onClick={() => go('rank')} />}
        {kid && <Row img="r_trophy" t="나의 배지" onClick={() => go('badges')} />}
        {!kid && <Row img="r_crown" t="아이 랭킹 설정" onClick={rankSheet} />}
        <Row img="p_family" t="가족 연결" onClick={() => go('family')} extra={badge(me.pendingLinks)} />
        <Row img="o_mail" t="알림" onClick={() => go('noti')} extra={badge(me.unread)} />
      </div>
      <div className="h3 mt24">체험 모드</div>
      <div className="card mt12" style={{ padding: '4px 16px' }}>
        {me.members.some((m) => m.is_bot) && <Row img="p_hug" t="다른 가족 입장으로 보기" onClick={switchRole} />}
        <Row img="o_calendar" t="시간 여행" onClick={() => actions.timeSheet()} />
        <Row img="p_party" t="핀구 소개 영상" onClick={() => go('promo')} />
        <Row img="p_book" t="핀구 소개와 사용 가이드" onClick={() => window.open('/guide', '_blank')} />
        <Row img="o_report" t="화면설계서 보기" onClick={() => window.open('/spec', '_blank')} />
        <Row img="p_wave" t="로그아웃" onClick={resetDemo} />
      </div>
      <div className="cap center mt24">핀구에서는 실제 돈이 오가지 않아요. 기록하며 배우는 연습장이에요</div>
    </div>
  );
}
const editNick = () => sheet(({ close }) => {
  const [v, setV] = useState(ME().user.nickname);
  const r = useDup('nickname', v), same = v.trim() === ME().user.nickname;
  return <><div className="h3">닉네임 바꾸기</div><input className="inp mt12" maxLength={12} value={v} onChange={(e) => setV(e.target.value)} />{!same && <Hint r={r} />}<button className="btn mt16" disabled={same || r.s !== 'ok'} onClick={run(async () => { await api('/me', { nickname: v }); close(); refresh(); toast('바꿨어요!', 'p_wave'); })}>저장</button></>;
});
const switchRole = () => sheet(({ close }) => {
  const me = ME(), others = me.members.filter((m) => m.id !== me.user.id && m.is_bot);
  const to = run(async (id) => { close(true); const done = busyCele('입장 바꾸는 중…', 'p_wave'); setUid(id); await loadMe(); await sleep(700); done(); go(isKid() ? 'k_home' : 'p_home', {}, 'root'); });
  return <><div className="h3">누구의 입장으로 볼까요?</div><div className="sub mt4">체험용으로 가족 구성원 화면을 바로 볼 수 있어요</div>
    <div className="opts mt16">{others.map((m) => <button key={m.id} className="opt" onClick={() => to(m.id)}><Img n={m.avatar} />{m.nickname} <span className="cap">({m.role === 'kid' ? '아이' : '보호자'}{m.is_bot ? ', 체험용' : ''})</span></button>)}</div></>;
});
const resetDemo = run(async () => {
  if (!(await confirmBox('로그아웃할까요?', '아이디와 비밀번호로 언제든\n다시 들어와서 이어서 할 수 있어요', '로그아웃', 'p_wave'))) return;
  setUid(null); Object.assign(OB, { role: null, nick: '', id: '', pw: '' }); go('login', {}, 'root');
});

/* ── 주간 일기 (기입장 기반) ── */
const DQ = [['q1', '이번 주 가장 잘한 소비는?'], ['q2', '다음 주에는 어떻게 쓰고 싶어?']];
export const MOODS = [['happy', '기뻤어', 'f_happy'], ['worried', '걱정됐어', 'f_worried'], ['proud', '뿌듯했어', 'f_proud'], ['meh', '그냥 그랬어', 'f_meh']];
const DF = { mood: null, q1: '', q2: '' };
const DT = { tab: 0 };
function DiaryBody() {
  const me = useMe();
  const kidMe = isKid(me);
  const kid = kidMe ? me?.user : curKid(me);
  const [d] = useData(() => api('/diary' + (kidMe ? '' : '?kid=' + kid.id)), [kid?.id]);
  const [f, setF] = useState(DF);
  const [tab, setTab] = useState(DT.tab);
  useEffect(() => { Object.assign(DF, f); }, [f]);
  const saveBtn = useRef();
  if (!d || !kid) return <Screen h={<Hdr t="주간 일기" />}><Skel /></Screen>;
  const total = d.items.reduce((a, b) => a + b.price, 0), need = d.items.filter((i) => i.need_want === 'need').reduce((a, b) => a + b.price, 0);
  const days = Array.from({ length: 7 }, (_, i) => addDays(d.weekStart, i));
  const write = kidMe && !d.written;
  const W = d.weekEnd < (ME()?.family.gameDate || d.weekEnd) ? '지난주' : '이번 주'; // 이번 주 소비가 없으면 지난주 일기를 써요
  const save = run(async () => {
    if (!f.mood) return toast(`${W} 기분을 골라줘!`, 'f_worried');
    const r = await api('/diary', { mood: f.mood, answers: { q1: f.q1, q2: f.q2 } });
    setF({ mood: null, q1: '', q2: '' });
    await gotExp(r.exp, saveBtn.current);
    await celebrate({ img: 'p_book', kind: 'love', title: '주간 일기 완성!', sub: '솔직하게 돌아본 너,\n정말 멋져!', confettiN: 50 });
    DT.tab = 2; setTab(2); refresh();
  });
  const react = (id, e, ev) => run(async () => {
    const comment = { '❤️': '솔직하게 써줘서 고마워!', '👍': '잘 하고 있어!', '👏': '대단해! 칭찬해', '🤗': '다음 주도 같이 계획해보자' }[e];
    const p = rel(ev.currentTarget);
    await api(`/diary/${id}/react`, { emoji: e, comment });
    stickerBurst(p, [EMO_IMG[e], 'r_sparkle'], 5); e === '❤️' ? hearts(p, 6) : sparks(p.x, p.y);
    setTimeout(refresh, 500);
  })();
  const tabs = kidMe ? [W, '일기 쓰기', `지난 일기 ${d.diaries.length}`] : [W, `지난 일기 ${d.diaries.length}`];
  const T = Math.min(tab, tabs.length - 1), key = kidMe ? ['week', 'write', 'past'][T] : ['week', 'past'][T];
  const setT = (i) => { haptic(6); DT.tab = i; setTab(i); };
  const pane = {
    week: (<>
      {kidMe ? (write
        ? <button className="dyb tap mb12" onClick={() => setT(1)}><i className="gv-o o1" /><i className="gv-o o2" /><Img n="o_diary" className="dyb-img bob" />
            <div className="grow"><span className="dyb-tag">{W} 일기</span><b>{W} 일기를 써 볼까?</b><span className="dyb-s">기분이랑 잘한 소비를 적어 봐</span></div><span className="dyb-exp">+40<small>경험치</small></span></button>
        : <button className="dyb done tap mb12" onClick={() => setT(2)}><i className="gv-o o1" /><i className="gv-o o2" /><Img n="p_book" className="dyb-img" />
            <div className="grow"><span className="dyb-tag">{W} 일기</span><b>{W} 일기는 다 썼어!</b><span className="dyb-s">누르면 지난 일기에서 다시 볼 수 있어요</span></div><span className="dyb-ok">✓</span></button>)
        : <div className={cx('dyb mb12', d.written && 'done')}><i className="gv-o o1" /><i className="gv-o o2" /><Img n={d.written ? 'p_book' : 'o_diary'} className="dyb-img" />
            <div className="grow"><span className="dyb-tag">{W} 일기</span><b>{d.written ? '아이가 일기를 다 썼어요' : '아직 일기를 쓰지 않았어요'}</b><span className="dyb-s">{d.written ? '지난 일기에서 읽고 반응을 남겨 주세요' : '쓰면 알림으로 알려드려요'}</span></div></div>}
      <div className="card dw-sum">
        <div className="between"><b className="h3">{md(d.weekStart)} ~ {md(d.weekEnd)}</b><span className="chip bl">쓴 돈 {d.items.length}번</span></div>
        <div className="wk mt16">{days.map((x, i) => <div key={x} className={d.items.some((it) => it.game_date === x) ? 'has' : ''} style={{ animationDelay: i * 60 + 'ms' }}>{DOW[(i + 1) % 7]}</div>)}</div>
        <div className="dw-total"><span>{W} 쓴 돈</span><b><Count n={total} />원</b></div>
        <div className="between dw-leg mt8"><span>받은 돈 +{won(d.sum?.income || 0)}원</span><span>모은 돈 {won(d.sum?.save || 0)}원</span></div>
        {total > 0 && <><div className="hbar mt12"><HB w={need / total * 100} c="var(--sky)" /><HB w={(total - need) / total * 100} c="var(--orange)" /></div><div className="between dw-leg mt8"><span><i style={{ background: 'var(--sky)' }} />필요해 {won(need)}원</span><span><i style={{ background: 'var(--orange)' }} />갖고 싶어 {won(total - need)}원</span></div></>}
      </div>
      <div className="h3 mt24">{W}에 쓴 돈</div>
      <div className="card mt12 list" style={{ padding: '4px 18px' }}>{d.items.length ? d.items.map((it, i) => <div key={i} className="it"><div className="ico"><Img n={it.image || 'o_basket'} /></div><div className="grow"><b style={{ fontSize: 15 }}>{it.name}</b><div className="cap">{md(it.game_date)}<i className="sep" />{it.need_want === 'need' ? '필요해' : '갖고 싶어'}</div></div><b>-{won(it.price)}</b></div>) : <div className="cap center" style={{ padding: 20 }}>{W}에는 쓴 돈 기록이 없어요</div>}</div>
    </>),
    write: write ? (<>
      <div className="dw-q">{W} 기분은 어땠어?</div>
      <div className="fish mt16">{MOODS.map(([k, l, im]) => <button key={k} className={f.mood === k ? 'sel' : ''} onClick={(e) => { setF({ ...f, mood: k }); const p = rel(e.currentTarget); sparks(p.x, p.y, 8); }}><Img n={im} />{l}</button>)}</div>
      {DQ.map(([k, q]) => <div key={k} className="qbox mt16"><div className="q">{q}</div><textarea rows={3} maxLength={300} placeholder="자유롭게 적어봐" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></div>)}
    </>) : (<div className="center" style={{ paddingTop: 30 }}><Img n="p_book" className="bob" style={{ width: 140, margin: '0 auto' }} /><div className="h2 mt16">{W} 일기는<br />다 썼어!</div><div className="sub mt8">시계 버튼으로 시간 여행을 하면<br />다음 주 일기를 쓸 수 있어요</div></div>),
    past: d.diaries.length ? d.diaries.map((x) => (
      <div key={x.id} className="card mt12 dw-past"><div className="row"><Img n={(MOODS.find((m) => m[0] === x.mood) || MOODS[3])[2]} style={{ width: 52 }} /><div className="grow"><b style={{ fontSize: 17 }}>{md(x.period_start)} 주</b><div className="cap">{won(x.summary.total || 0)}원<i className="sep" />{x.summary.count || 0}건<i className="sep" />{(MOODS.find((m) => m[0] === x.mood) || MOODS[3])[1]}</div></div></div>
        {Object.entries(x.answers || {}).filter(([, v]) => v).map(([k, v]) => <div key={k} className="dw-a"><span>{(DQ.find((q) => q[0] === k) || [0, k])[1]}</span><p>{v}</p></div>)}
        {(x.reactions || []).map((r, i) => <div key={i} className="react"><span className="em">{EMO_IMG[r.emoji] ? <Img n={EMO_IMG[r.emoji]} /> : r.emoji}</span><div><b>{r.from}</b><div>{r.comment || ''}</div></div></div>)}
        {!kidMe && <div className="emo mt12">{['❤️', '👍', '👏', '🤗'].map((e) => <button key={e} onClick={(ev) => react(x.id, e, ev)}><Img n={EMO_IMG[e]} /></button>)}</div>}
      </div>)) : <Empty img="p_book">아직 쓴 일기가 없어요</Empty>,
  }[key];
  return (
    <Screen h={<Hdr t={kidMe ? '주간 일기' : `${kid.nickname}의 주간 일기`} />} foot={key === 'write' && write ? <button ref={saveBtn} className="btn big shine" onClick={save}>일기 저장하고 경험치 +40</button> : null}>
      <div className="tabs2 dw-tabs">{tabs.map((t, i) => <button key={t} className={T === i ? 'on' : ''} onClick={() => setT(i)}>{t}{i === 1 && kidMe && write && <i className="dot" />}</button>)}</div>
      <div className="pad stg mt16" key={key}>{pane}</div>
    </Screen>
  );
}
export function HB({ w, c }) { const [x, setX] = useState(0); useEffect(() => { const t = requestAnimationFrame(() => requestAnimationFrame(() => setX(w))); return () => cancelAnimationFrame(t); }, [w]); return <i style={{ width: x + '%', background: c }} />; }

/* ── 나의 배지 (달성 컬렉션) ── */
const BADGES = [
  ['ledger', '첫 기록', 'o_notes', '용돈기입장 첫 기록'], ['streak7', '꾸준왕', 'r_fire', '7일 연속 기록'], ['quiz', '퀴즈 도전자', 'r_medal', '금융 퀴즈 정답'], ['goal', '꿈 저금통', 'o_piggycoin', '모으기 목표 만들기'],
  ['contract', '약속 지킴이', 'r_stamp', '용돈 계약서 쓰기'], ['stock', '꼬마 탐정', 'p_det_mag', '탐정 사건 해결'], ['time', '시간 여행자', 'r_rocket', '시간 여행 해보기'], ['diary', '일기왕', 'o_diary', '주간 일기 쓰기'],
];
function Badges() {
  const me = useMe();
  const has = (k) => me?.missions.includes(k);
  const n = BADGES.filter(([k]) => has(k)).length;
  useEffect(() => { if (n === BADGES.length) setTimeout(() => achieve(null, 'win'), 500); }, []);
  if (!me) return null;
  const tap = (b, e) => { const p = rel(e.currentTarget); if (has(b[0])) { stickerBurst(p, [b[2], 'r_sparkle', 'r_heart'], 7); toast(`${b[1]} 배지 획득!`, b[2]); } else { shake(e.currentTarget); toast(`${b[3]}하면 받을 수 있어요`, 'p_think'); } };
  return (
    <Screen h={<Hdr t="나의 배지" />}>
      <div className="pad stg">
        <div className="card center bdghead"><Img n={n === BADGES.length ? 'p_trophy' : 'r_trophy'} className="bob" style={{ width: 110, margin: '0 auto' }} /><div className="h2 mt8">{n} / {BADGES.length}</div><div className="cap mt4">미션을 완료하면 배지를 모을 수 있어요</div><Bar pct={n / BADGES.length * 100} color="var(--yellow)" className="mt12" /></div>
        <div className="g3 mt16 bdg">{BADGES.map((b, i) => (
          <button key={b[0]} className={cx('card tap center', has(b[0]) ? 'got' : 'no')} style={{ '--i': i }} onClick={(e) => tap(b, e)}>
            <div className="bimg"><Img n={b[2]} /></div><b>{b[1]}</b><span className="cap">{has(b[0]) ? '획득!' : <Img n="i_lock" className="ici" />}</span></button>))}</div>
      </div>
    </Screen>
  );
}

// 보호자인데 연결된 아이가 없으면 안내 화면
const needKid = (Body, title) => function NeedKid(props) {
  const me = useMe();
  if (me && !isKid(me) && !curKid(me)) return <Screen h={<Hdr t={title} />}><div className="pad"><Empty img="p_family">아직 연결된 아이가 없어요</Empty><button className="btn" onClick={() => go('family')}>가족 코드로 연결하기</button></div></Screen>;
  return <Body {...props} />;
};
const Contract = needKid(ContractBody, '용돈 계약서');
const Diary = needKid(DiaryBody, '주간 일기');

export const sharedPages = {
  splash: { C: Splash, full: true },
  intro: { C: Intro, full: true },
  role: { C: Role },
  profile: { C: Profile },
  login: { C: Login },
  noti: { C: Noti, sub: true },
  family: { C: Family, sub: true },
  contract: { C: Contract, sub: true },
  items: { C: Items, sub: true },
  diary: { C: Diary, sub: true },
  badges: { C: Badges, sub: true },
  promo: { C: Promo, sub: true },
};
export { useCurKid };
