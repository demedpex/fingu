// A-12 관리자·권한 · A-13 감사 로그 · A-14 내 계정
import { useState } from 'react';
import { api, useData, n, dt, cx, toast, run, nav } from '../lib';
import { Card, Head, Loading, ErrorBox, Btn, Field, ask } from '../ui';

const ROLE_C = { super: 'violet', editor: 'blue', cs: 'amber', analyst: 'green' };
const PERM_T = { 'quiz.read': '퀴즈판 보기', 'quiz.edit': '퀴즈판 만들기와 고치기', 'quiz.publish': '발행, 반려, 보관', 'stats.read': '통계 보기', 'rank.manage': '랭킹 숨김 처리', 'admin.manage': '관리자 초대와 권한', 'audit.read': '감사 로그 보기' };

function TempPw({ who, pw, close }) {
  return (
    <div className="modal"><div className="mbox">
      <h3>{who} 임시 비밀번호</h3>
      <div className="mbody">이 화면을 닫으면 다시 볼 수 없어요. 본인에게 안전하게 전해 주세요. 처음 로그인하면 바로 바꾸게 돼요.</div>
      <div className="tpw"><code>{pw}</code><Btn className="sm" onClick={() => navigator.clipboard?.writeText(pw).then(() => toast('복사했어요'))}>복사</Btn></div>
      <div className="mact"><Btn kind="primary" onClick={close}>확인했어요</Btn></div>
    </div></div>
  );
}

export function Admins({ me }) {
  const [d, err, reload] = useData(() => api('/admins'), []);
  const [inv, setInv] = useState(null);
  const [pw, setPw] = useState(null);
  if (err) return <ErrorBox err={err} retry={reload} />;
  if (!d) return <Loading />;
  const up = run(async (a, body, msg) => {
    const r = await api('/admins/' + a.id, body);
    if (r.tempPassword) setPw({ who: a.name, pw: r.tempPassword });
    toast(msg); reload();
  });
  const create = run(async () => {
    const r = await api('/admins', inv);
    setPw({ who: inv.name, pw: r.tempPassword }); setInv(null); reload();
  });
  const confirm = async (a, title, body, payload, msg, danger) => { if (await ask({ title, body, danger, ok: '확인' })) up(a, payload, msg); };
  return (
    <>
      <Head crumb="설정 › 관리자와 권한" title="관리자와 권한" right={<Btn kind="primary" onClick={() => setInv({ loginId: '', name: '', role: 'editor' })}>+ 관리자 초대</Btn>} />
      <Card pad={false}>
        <table className="tbl">
          <thead><tr><th>이름</th><th>아이디</th><th>역할</th><th>2단계 인증</th><th>마지막 로그인</th><th>상태</th><th /></tr></thead>
          <tbody>{d.list.map((a) => {
            const self = a.id === me.id;
            return (
              <tr key={a.id} className={cx(!a.active && 'off')}>
                <td><b>{a.name}</b>{self && <span className="pill gray sm">나</span>}</td>
                <td className="mono">{a.loginId}</td>
                <td>{self ? <span className={cx('pill', ROLE_C[a.role])}>{a.roleName}</span> : (
                  <select value={a.role} disabled={!a.active} onChange={(e) => confirm(a, `${a.name}님 역할을 바꿀까요?`, `${d.roles[a.role]} → ${d.roles[e.target.value]}`, { role: e.target.value }, '역할을 바꿨어요')}>
                    {Object.entries(d.roles).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>)}
                </td>
                <td>{a.otp ? <span className="pill green">켜짐</span> : <span className="pill gray">꺼짐</span>}</td>
                <td className="mute">{a.lastLoginAt ? dt(a.lastLoginAt) : '아직 없음'}</td>
                <td>{!a.active ? <span className="pill mute">사용 안 함</span> : a.locked ? <span className="pill red">잠김</span> : a.mustChange ? <span className="pill amber">비밀번호 변경 대기</span> : <span className="pill green">사용 중</span>}</td>
                <td className="r acts">
                  {a.locked && <Btn className="sm" onClick={() => up(a, { unlock: true }, '잠금을 풀었어요')}>잠금 풀기</Btn>}
                  {!self && a.active && <Btn className="sm" onClick={() => confirm(a, `${a.name}님 비밀번호를 초기화할까요?`, '새 임시 비밀번호가 만들어지고 지금 로그인은 끊겨요.', { resetPw: true }, '초기화했어요')}>비밀번호 초기화</Btn>}
                  {!self && a.otp && <Btn className="sm" onClick={() => confirm(a, '2단계 인증을 끌까요?', '휴대폰을 잃어버렸을 때만 써 주세요.', { resetOtp: true }, '2단계 인증을 껐어요', 1)}>OTP 초기화</Btn>}
                  {!self && (a.active
                    ? <Btn className="sm" kind="danger-line" onClick={() => confirm(a, `${a.name}님 계정을 끌까요?`, '바로 로그아웃되고 다시 켤 때까지 들어올 수 없어요.', { active: false }, '계정을 껐어요', 1)}>끄기</Btn>
                    : <Btn className="sm" onClick={() => up(a, { active: true }, '계정을 켰어요')}>다시 켜기</Btn>)}
                </td>
              </tr>
            );
          })}</tbody>
        </table>
      </Card>
      <Card t="역할별 권한" className="mt">
        <table className="tbl perm">
          <thead><tr><th>권한</th>{Object.entries(d.roles).map(([k, v]) => <th key={k} className="c">{v}</th>)}</tr></thead>
          <tbody>{Object.entries(d.perms).map(([p, roles]) => <tr key={p}><td>{PERM_T[p] || p}</td>{Object.keys(d.roles).map((r) => <td key={r} className="c">{roles.includes(r) ? <span className="ok">●</span> : <span className="mute">–</span>}</td>)}</tr>)}</tbody>
        </table>
        <div className="cap">회원 개인정보(이름, 연락처)는 어떤 역할에도 보이지 않아요. 통계는 모두 묶음 숫자로만 보여요.</div>
      </Card>
      {inv && (
        <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && setInv(null)}><div className="mbox">
          <h3>관리자 초대</h3>
          <Field label="아이디" hint="영문 소문자와 숫자 4자 이상"><input value={inv.loginId} onChange={(e) => setInv({ ...inv, loginId: e.target.value.toLowerCase() })} autoFocus /></Field>
          <Field label="이름"><input value={inv.name} maxLength={20} onChange={(e) => setInv({ ...inv, name: e.target.value })} /></Field>
          <Field label="역할"><select value={inv.role} onChange={(e) => setInv({ ...inv, role: e.target.value })}>{Object.entries(d.roles).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
          <div className="mact"><Btn onClick={() => setInv(null)}>취소</Btn><Btn kind="primary" disabled={!inv.loginId || !inv.name} onClick={create}>초대하기</Btn></div>
        </div></div>
      )}
      {pw && <TempPw {...pw} close={() => setPw(null)} />}
    </>
  );
}

/* ───────── 감사 로그 ───────── */
const ACT = {
  login: '로그인', login_fail: '로그인 실패', login_locked: '로그인 잠김', pw_change: '비밀번호 변경', otp_on: '2단계 인증 켬', otp_off: '2단계 인증 끔',
  admin_create: '관리자 초대', admin_role: '역할 변경', admin_enable: '계정 켬', admin_disable: '계정 끔', admin_pw_reset: '비밀번호 초기화', admin_otp_reset: 'OTP 초기화',
  set_create: '퀴즈판 만듦', set_meta: '퀴즈판 정보 수정', set_review: '검수 요청', set_reject: '반려', set_publish: '발행', set_unpublish: '발행 취소', set_archive: '보관', set_delete: '퀴즈판 삭제',
  quiz_save: '문제 저장', quiz_move: '순서 바꿈', quiz_delete: '문제 삭제',
  bank_create: '예비 문제 만듦', bank_save: '예비 문제 수정', bank_active: '예비 문제 사용여부', bank_delete: '예비 문제 삭제',
  media_upload: '그림 올림', media_meta: '그림 정보 수정', media_delete: '그림 삭제',
};
const ACT_GROUPS = [['', '모든 작업'], ['login', '로그인'], ['admin_', '관리자 관리'], ['set_', '퀴즈판'], ['quiz_', '문제'], ['bank_', '예비 문제'], ['media_', '그림'], ['set_publish', '발행만']];
const FIELD = { category: '주제', kind: '유형', question: '문제', options: '보기', answer: '정답', explanation: '정답 설명', hint: '힌트', exp: '경험치', image: '그림', title: '이름', month: '달', ageBand: '나이대' };
const show = (v) => (v == null || v === '' ? '(없음)' : Array.isArray(v) ? v.join(' / ') : String(v));

function Diff({ d }) {
  if (!d) return <span className="mute">-</span>;
  if (d.before && d.after && typeof d.before === 'object') {
    const keys = Object.keys({ ...d.before, ...d.after }).filter((k) => JSON.stringify(d.before[k]) !== JSON.stringify(d.after[k]));
    if (!keys.length) return <span className="mute">바뀐 내용 없음</span>;
    return <div className="diff">{d.live && <span className="pill amber sm">발행 중 수정</span>}{keys.map((k) => <div key={k}><b>{FIELD[k] || k}</b><del>{show(d.before[k])}</del><ins>{show(d.after[k])}</ins></div>)}</div>;
  }
  if (typeof d.after === 'string') { const L = { draft: '작성 중', review: '검수 대기', published: '발행', archived: '보관' }; return <div className="diff"><div><b>상태</b>{L[d.before] || d.before} → {L[d.after] || d.after}</div>{d.memo && <div><b>사유</b>{d.memo}</div>}</div>; }
  if (d.after && !d.before && typeof d.after === 'object') return <div className="diff"><span className="mute">새로 만듦</span> {d.after.question}</div>;
  if (d.memo) return <div className="diff"><b>사유</b> {d.memo}</div>;
  return <code className="mute sm">{JSON.stringify(d).slice(0, 120)}</code>;
}

export function Audit() {
  const [f, setF] = useState({ days: 7, admin: '', action: '', page: 0 });
  const q = `days=${f.days}&page=${f.page}${f.admin ? '&admin=' + f.admin : ''}${f.action ? '&action=' + f.action : ''}`;
  const [d, err, reload] = useData(() => api('/audit?' + q), [q]);
  const [open, setOpen] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value, page: 0 });
  if (err) return <ErrorBox err={err} retry={reload} />;
  return (
    <>
      <Head crumb="설정 › 감사 로그" title="감사 로그" sub="관리자가 한 모든 작업이 남아요. 지울 수 없어요." right={
        <div className="sfbar">
          <select value={f.days} onChange={set('days')}>{[1, 7, 30, 90, 365].map((v) => <option key={v} value={v}>최근 {v}일</option>)}</select>
          <select value={f.admin} onChange={set('admin')}><option value="">모든 관리자</option>{d?.admins.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
          <select value={f.action} onChange={set('action')}>{ACT_GROUPS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </div>} />
      <Card pad={false}>
        {!d ? <Loading /> : (
          <table className="tbl">
            <thead><tr><th>시각</th><th>관리자</th><th>작업</th><th>대상</th><th>내용</th><th>IP</th></tr></thead>
            <tbody>
              {d.list.map((r) => (
                <tr key={r.id} className={cx(r.detail && 'click', open === r.id && 'on')} onClick={() => setOpen(open === r.id ? null : r.id)}>
                  <td className="mute nowrap">{dt(r.created_at)}</td>
                  <td>{r.name || <span className="mute">(알 수 없음)</span>}</td>
                  <td><span className={cx('pill', /fail|locked|disable|reject|delete/.test(r.action) ? 'red' : /publish/.test(r.action) ? 'green' : 'gray')}>{ACT[r.action] || r.action}</span></td>
                  <td>{r.target}</td>
                  <td className="dcell">{open === r.id ? <Diff d={r.detail} /> : r.detail ? <span className="link">자세히</span> : <span className="mute">-</span>}</td>
                  <td className="mono mute">{r.ip}</td>
                </tr>
              ))}
              {!d.list.length && <tr><td colSpan={6} className="empty">기록이 없어요</td></tr>}
            </tbody>
          </table>
        )}
      </Card>
      {d && (f.page > 0 || d.more) && (
        <div className="pager">
          <Btn className="sm" disabled={!f.page} onClick={() => setF({ ...f, page: f.page - 1 })}>‹ 이전</Btn>
          <span>{f.page + 1}쪽</span>
          <Btn className="sm" disabled={!d.more} onClick={() => setF({ ...f, page: f.page + 1 })}>다음 ›</Btn>
        </div>
      )}
    </>
  );
}

/* ───────── 내 계정 ───────── */
export function Account({ me, setMe }) {
  const [pw, setPw] = useState({ current: '', next: '', again: '' });
  const [otp, setOtp] = useState(null);
  const [code, setCode] = useState('');
  const change = run(async () => {
    if (pw.next !== pw.again) return toast('새 비밀번호가 서로 달라요', 'err');
    await api('/me/password', { current: pw.current, next: pw.next });
    setPw({ current: '', next: '', again: '' }); toast('비밀번호를 바꿨어요');
  });
  const setup = run(async () => { setOtp(await api('/me/otp/setup', {})); setCode(''); });
  const enable = run(async () => { await api('/me/otp/enable', { secret: otp.secret, code }); setOtp(null); setCode(''); setMe({ ...me, otp: true }); toast('2단계 인증을 켰어요'); });
  const disable = run(async () => {
    const c = await ask({ title: '2단계 인증 끄기', body: 'OTP 앱에 보이는 6자리 코드를 넣어 주세요.', input: 1, required: 1, placeholder: '123456', ok: '끄기', danger: 1 });
    if (!c) return;
    await api('/me/otp/disable', { code: c }); setMe({ ...me, otp: false }); toast('2단계 인증을 껐어요');
  });
  const on = (k) => (e) => setPw({ ...pw, [k]: e.target.value });
  return (
    <>
      <Head crumb="설정 › 내 계정" title="내 계정" sub={`${me.name}, ${me.loginId}, ${me.roleName}`} />
      <div className="grid">
        <Card t="비밀번호 바꾸기" className="span5">
          <Field label="지금 비밀번호"><input type="password" value={pw.current} onChange={on('current')} autoComplete="current-password" /></Field>
          <Field label="새 비밀번호" hint="영문+숫자 8자 이상"><input type="password" value={pw.next} onChange={on('next')} autoComplete="new-password" /></Field>
          <Field label="새 비밀번호 한 번 더"><input type="password" value={pw.again} onChange={on('again')} autoComplete="new-password" /></Field>
          <Btn kind="primary" disabled={!pw.current || !pw.next} onClick={change}>바꾸기</Btn>
        </Card>
        <Card t="2단계 인증 (OTP)" className="span7" right={me.otp ? <span className="pill green">켜짐</span> : <span className="pill gray">꺼짐</span>}>
          {me.otp ? (
            <><p className="desc">로그인할 때 비밀번호 다음에 OTP 앱(Google Authenticator 등)의 6자리 코드를 넣어요.</p><Btn kind="danger-line" onClick={disable}>2단계 인증 끄기</Btn></>
          ) : !otp ? (
            <><p className="desc">비밀번호가 새어 나가도 휴대폰 없이는 들어올 수 없게 해요. 최고 관리자는 꼭 켜 주세요.</p><Btn kind="primary" onClick={setup}>2단계 인증 켜기</Btn></>
          ) : (
            <div className="otpset">
              <ol>
                <li>휴대폰에서 Google Authenticator 같은 OTP 앱을 열어요.</li>
                <li>'설정 키 입력'을 고르고 아래 키를 넣어요. (계정 이름: 핀구 관리자)</li>
                <li>앱에 나온 6자리 코드를 아래에 넣어요.</li>
              </ol>
              <div className="tpw"><code>{otp.secret.replace(/(.{4})/g, '$1 ').trim()}</code><Btn className="sm" onClick={() => navigator.clipboard?.writeText(otp.secret).then(() => toast('복사했어요'))}>복사</Btn></div>
              <details><summary>otpauth 주소 (QR 만들기용)</summary><code className="uri">{otp.uri}</code></details>
              <div className="row2">
                <Field label="6자리 코드"><input inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="123456" /></Field>
                <div className="bt"><Btn onClick={() => setOtp(null)}>취소</Btn><Btn kind="primary" disabled={code.length !== 6} onClick={enable}>확인하고 켜기</Btn></div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
