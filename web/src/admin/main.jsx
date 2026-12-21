// 핀구 관리자 웹 — /admin
import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import './admin.css';
import { api, nav, useRoute, setAuthLost, cx, toast, canDo } from './lib';
import { Btn, Field, ModalHost, ToastHost, Loading } from './ui';
import { Dashboard } from './pages/dashboard';
import { Sets, SetEdit } from './pages/quiz';
import { Bank } from './pages/bank';
import { QuizStats, UserStats, LearnStats } from './pages/stats';
import { Admins, Audit, Account } from './pages/admin';
import { RankAdmin } from './pages/rank';

const MENU = [
  ['', [['dashboard', '대시보드', 'stats.read']]],
  ['콘텐츠', [['sets', '퀴즈판', 'quiz.read'], ['bank', '예비 문제와 그림', 'quiz.read']]],
  ['운영', [['rank', '주간 랭킹', 'stats.read']]],
  ['통계', [['quiz-stats', '퀴즈 성과', 'stats.read'], ['user-stats', '회원 통계', 'stats.read'], ['learn-stats', '학습과 행동 통계', 'stats.read']]],
  ['설정', [['admins', '관리자와 권한', 'admin.manage'], ['audit', '감사 로그', 'audit.read'], ['account', '내 계정', null]]],
];
const PAGES = { dashboard: Dashboard, sets: Sets, set: SetEdit, bank: Bank, 'quiz-stats': QuizStats, 'user-stats': UserStats, 'learn-stats': LearnStats, admins: Admins, audit: Audit, account: Account, rank: RankAdmin };
const ACTIVE = { set: 'sets' };

function Login({ onIn }) {
  const [f, setF] = useState({ loginId: '', password: '', otp: '' });
  const [otp, setOtp] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const r = await api('/login', otp ? f : { loginId: f.loginId, password: f.password });
      if (r.needOtp) { setOtp(true); return; }
      onIn(r.me);
    } catch (x) { setErr(x.message); if (otp) setF((s) => ({ ...s, otp: '' })); } finally { setBusy(false); }
  };
  const on = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  return (
    <div className="login">
      <form className="lbox" onSubmit={submit}>
        <img src="/icon-192.png" alt="" className="llogo" />
        <h1>핀구 관리자</h1>
        <p>운영자 전용이에요. 모든 접속은 기록돼요.</p>
        {!otp ? <>
          <Field label="아이디"><input value={f.loginId} onChange={on('loginId')} autoFocus autoComplete="username" /></Field>
          <Field label="비밀번호"><input type="password" value={f.password} onChange={on('password')} autoComplete="current-password" /></Field>
        </> : <Field label="인증 코드" hint="OTP 앱의 6자리"><input className="otp" value={f.otp} onChange={(e) => setF((s) => ({ ...s, otp: e.target.value.replace(/\D/g, '').slice(0, 6) }))} inputMode="numeric" autoFocus autoComplete="one-time-code" /></Field>}
        {err && <div className="lerr">{err}</div>}
        <Btn kind="primary" className="big" disabled={busy}>{busy ? '확인 중…' : otp ? '인증하기' : '로그인'}</Btn>
        <small className="lnote">5번 틀리면 30분 동안 잠겨요</small>
      </form>
    </div>
  );
}

function MustChange({ me, onDone }) {
  const [f, setF] = useState({ current: '', next: '', again: '' });
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (f.next !== f.again) return setErr('새 비밀번호가 서로 달라요');
    try { await api('/me/password', { current: f.current, next: f.next }); toast('비밀번호를 바꿨어요'); onDone(); } catch (x) { setErr(x.message); }
  };
  const on = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  return (
    <div className="login">
      <form className="lbox" onSubmit={submit}>
        <h1>비밀번호 바꾸기</h1>
        <p>{me.name}님, 임시 비밀번호로 들어왔어요. 새 비밀번호를 정해 주세요.</p>
        <Field label="지금(임시) 비밀번호"><input type="password" value={f.current} onChange={on('current')} autoFocus autoComplete="current-password" /></Field>
        <Field label="새 비밀번호" hint="영문+숫자 8자 이상"><input type="password" value={f.next} onChange={on('next')} autoComplete="new-password" /></Field>
        <Field label="새 비밀번호 확인"><input type="password" value={f.again} onChange={on('again')} autoComplete="new-password" /></Field>
        {err && <div className="lerr">{err}</div>}
        <Btn kind="primary" className="big">바꾸기</Btn>
      </form>
    </div>
  );
}

function Shell({ me, logout, children, page }) {
  const cur = ACTIVE[page] || page;
  return (
    <div className="shell">
      <aside className="side">
        <a className="brand" href="/admin" onClick={(e) => { e.preventDefault(); nav('/admin'); }}><img src="/icon-192.png" alt="" /><b>핀구</b><span>Admin</span></a>
        <nav>{MENU.map(([g, items]) => {
          const vis = items.filter(([, , p]) => canDo(me, p));
          if (!vis.length) return null;
          return <div key={g} className="grp">{g && <div className="gt">{g}</div>}
            {vis.map(([k, t]) => <a key={k} href={'/admin/' + k} className={cx(cur === k && 'on')} onClick={(e) => { e.preventDefault(); nav('/admin/' + k); }}>{t}</a>)}</div>;
        })}
          <div className="grp"><div className="gt">문서</div>
            <a href="/admin-spec" target="_blank" rel="noopener" className="ext">관리자 화면설계서 <i>↗</i></a>
            <a href="/spec" target="_blank" rel="noopener" className="ext">앱 화면설계서 <i>↗</i></a>
          </div>
        </nav>
        <div className="who">
          <span className="av">{me.name.slice(0, 1)}</span>
          <div><b>{me.name}</b><small>{me.roleName}</small></div>
          <button className="lo" onClick={logout} title="로그아웃">로그아웃</button>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}

function App() {
  const [me, setMe] = useState(undefined);
  const route = useRoute();
  useEffect(() => {
    setAuthLost((code) => { if (code === 428) setMe((m) => m && { ...m, mustChange: true }); else setMe(null); });
    api('/me').then((r) => setMe(r.me), () => setMe(null));
  }, []);
  const logout = async () => { await api('/logout', {}).catch(() => {}); setMe(null); nav('/admin', true); };
  if (me === undefined) return <div className="boot"><Loading /></div>;
  if (!me) return <Login onIn={setMe} />;
  if (me.mustChange) return <MustChange me={me} onDone={() => setMe({ ...me, mustChange: false })} />;
  let page = route.page;
  if (!PAGES[page]) page = 'dashboard';
  if (page === 'dashboard' && !canDo(me, 'stats.read')) page = 'sets';
  const P = PAGES[page];
  return <Shell me={me} logout={logout} page={page}><P key={page + (route.id || '')} me={me} id={route.id} qs={route.qs} setMe={setMe} /></Shell>;
}

createRoot(document.getElementById('admin')).render(<><App /><ModalHost /><ToastHost /></>);
