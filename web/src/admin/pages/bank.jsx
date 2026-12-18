// A-05 예비 문제 은행 · 그림 보관함 — 사용여부로 편집 화면 노출을 정해요
import { useState } from 'react';
import { api, useData, nav, KIND, QIMG, A, cx, toast, run, canDo, dt, n } from '../lib';
import { Card, Head, Loading, ErrorBox, Btn, Seg, Field, ask } from '../ui';
import { QuizForm, Phone, blank, shrink } from './quiz';

const Toggle = ({ on, onChange, disabled }) => (
  <button type="button" className={cx('sw', on && 'on')} disabled={disabled} onClick={(e) => { e.stopPropagation(); onChange(!on); }} title={on ? '사용 중 · 누르면 미사용' : '미사용 · 누르면 사용'}>
    <i /><span>{on ? '사용' : '미사용'}</span>
  </button>
);

export function Bank({ me, qs }) {
  const tab = qs.get('tab') || 'quiz';
  const ed = canDo(me, 'quiz.edit');
  return (
    <>
      <Head crumb="콘텐츠 › 예비 문제" title="예비 문제 · 그림" />
      <div className="tabs">
        {[['quiz', '예비 문제'], ['img', '그림 보관함']].map(([k, t]) => <button key={k} className={cx(tab === k && 'on')} onClick={() => nav('/admin/bank' + (k === 'quiz' ? '' : '?tab=' + k), true)}>{t}</button>)}
      </div>
      {tab === 'quiz' ? <Quizzes ed={ed} /> : <Images ed={ed} />}
      <div className="note"><b>사용여부</b>가 켜진 문제·그림만 퀴즈판 편집 화면의 [예비 문제 가져오기]와 그림 고르기에 보여요. 꺼도 지워지지 않고, 이미 퀴즈판에 넣은 문제에는 영향이 없어요.</div>
    </>
  );
}

/* ───────── 예비 문제 ───────── */
function Quizzes({ ed }) {
  const [list, err, reload] = useData(() => api('/bank'), []);
  const [f, setF] = useState({ use: '', kind: '', cat: '', q: '' });
  const [edit, setEdit] = useState(null);
  if (err) return <ErrorBox err={err} retry={reload} />;
  const all = list || [];
  const rows = all.filter((b) => (!f.use || String(b.active) === f.use) && (!f.kind || b.kind === f.kind) && (!f.cat || b.category === f.cat) && (!f.q || (b.question + (b.memo || '')).includes(f.q)));
  const cats = [...new Set(all.map((b) => b.category))];
  const toggle = run(async (b, on) => { await api(`/bank/${b.id}/active`, { active: on }); toast(on ? '사용으로 바꿨어요' : '미사용으로 바꿨어요'); reload(); });
  const del = run(async (b) => { if (!(await ask({ title: '이 예비 문제를 지울까요?', body: '퀴즈판에 이미 넣은 문제는 그대로 남아요.', ok: '지우기', danger: 1 }))) return; await api(`/bank/${b.id}/delete`, {}); toast('지웠어요'); reload(); });
  const on = all.filter((b) => b.active).length;
  return (
    <>
      <div className="filters">
        <Seg value={f.use} onChange={(v) => setF({ ...f, use: v })} items={[['', `전체 ${all.length}`], ['true', `사용 ${on}`], ['false', `미사용 ${all.length - on}`]]} />
        <select value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })}><option value="">모든 주제</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        <Seg value={f.kind} onChange={(v) => setF({ ...f, kind: v })} items={[['', '모든 유형'], ...Object.entries(KIND)]} />
        <input placeholder="문제·메모 검색" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />
        <span className="grow" />
        {ed && <Btn kind="primary" onClick={() => setEdit({ ...blank(1), category: '', active: true, memo: '' })}>+ 예비 문제</Btn>}
      </div>
      <Card pad={false}>
        {!list ? <Loading /> : (
          <table className="tbl">
            <thead><tr><th style={{ width: 96 }}>사용여부</th><th>주제</th><th>유형</th><th>문제</th><th>정답</th><th className="r">쓴 횟수</th><th>메모</th><th>마지막 수정</th><th /></tr></thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id} className={cx('click', !b.active && 'off')} onClick={() => setEdit({ ...b, options: b.options?.length ? b.options : ['', ''], hint: b.hint || '', image: b.image || '', memo: b.memo || '' })}>
                  <td><Toggle on={b.active} disabled={!ed} onChange={(v) => toggle(b, v)} /></td>
                  <td className="nw">{b.category}</td>
                  <td><span className="pill gray">{KIND[b.kind]}</span></td>
                  <td><div className="bq"><img src={A(b.image || QIMG[b.category] || 'o_q')} alt="" /><span>{b.question}</span></div></td>
                  <td className="mute">{b.kind === 'choice' ? b.options?.[+b.answer] : b.kind === 'essay' ? '서술형' : b.answer}</td>
                  <td className="r">{b.used ? n(b.used) + '번' : '-'}</td>
                  <td className="mute">{b.memo || ''}</td>
                  <td className="mute">{b.updated_name || '시스템'} · {dt(b.updated_at)}</td>
                  <td className="r" onClick={(e) => e.stopPropagation()}>{ed && <Btn className="sm" onClick={() => del(b)}>삭제</Btn>}</td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={9} className="empty">예비 문제가 없어요</td></tr>}
            </tbody>
          </table>
        )}
      </Card>
      {edit && <BankEdit init={edit} cats={cats} ro={!ed} close={() => setEdit(null)} done={() => { setEdit(null); reload(); }} />}
    </>
  );
}

function BankEdit({ init, cats, ro, close, done }) {
  const [form, setForm] = useState(init);
  const [view, setView] = useState('q');
  const save = run(async () => {
    await api('/bank', { ...form, id: form.id || undefined });
    toast(form.id ? '저장했어요' : '예비 문제를 만들었어요'); done();
  });
  const allCats = [...new Set([...Object.keys(QIMG).filter((k) => k !== 'BONUS'), ...cats])];
  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="mbox bedit">
        <div className="bhead">
          <h3>{form.id ? `예비 문제 #${form.id}` : '새 예비 문제'}</h3>
          <label className="bact">사용여부 <Toggle on={form.active} disabled={ro} onChange={(v) => setForm((s) => ({ ...s, active: v }))} /></label>
        </div>
        <div className="bbody">
          <div>
            <QuizForm f={form} set={setForm} cats={allCats} ro={ro} onView={setView} />
            <Field label="메모" hint="관리자만 봐요 · 추천 나이대, 출처 등"><input value={form.memo} maxLength={100} disabled={ro} onChange={(e) => setForm((s) => ({ ...s, memo: e.target.value }))} /></Field>
          </div>
          <div className="bprev"><Phone q={form} tile={1} view={view} /><Seg value={view} onChange={setView} items={[['q', '문제'], ['h', '힌트'], ['a', '정답']]} /></div>
        </div>
        <div className="mact"><Btn onClick={close}>닫기</Btn>{!ro && <Btn kind="primary" onClick={save}>저장</Btn>}</div>
      </div>
    </div>
  );
}

/* ───────── 그림 보관함 ───────── */
function Images({ ed }) {
  const [list, err, reload] = useData(() => api('/media'), []);
  const [use, setUse] = useState('');
  const [busy, setBusy] = useState(false), [over, setOver] = useState(false);
  if (err) return <ErrorBox err={err} retry={reload} />;
  const all = list || [];
  const rows = all.filter((m) => !use || String(m.active) === use);
  const send = async (files) => {
    if (!ed || !files?.length) return;
    setBusy(true);
    try {
      for (const file of files) { const r = await shrink(file); await api('/media', { ...r, name: file.name, title: file.name.replace(/\.[^.]+$/, '').slice(0, 40) }); }
      toast(`${files.length}개 그림을 올렸어요`); reload();
    } catch (e) { toast(e.message, 'err'); } finally { setBusy(false); }
  };
  const meta = run(async (m, b) => { await api('/media/' + m.id, b); reload(); });
  const rename = async (m) => { const t = await ask({ title: '그림 이름', input: 1, value: m.title || '', ok: '저장' }); if (t !== false && t != null) meta(m, { title: t }); };
  const del = run(async (m) => { if (!(await ask({ title: '이 그림을 지울까요?', body: '되돌릴 수 없어요.', ok: '지우기', danger: 1 }))) return; await api(`/media/${m.id}/delete`, {}); toast('지웠어요'); reload(); });
  const on = all.filter((m) => m.active).length;
  return (
    <>
      <div className="filters">
        <Seg value={use} onChange={setUse} items={[['', `전체 ${all.length}`], ['true', `사용 ${on}`], ['false', `미사용 ${all.length - on}`]]} />
      </div>
      {!list ? <Loading /> : (
        <div className="mgrid">
          {ed && (
            <label className={cx('mcard drop', over && 'over')} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); send([...e.dataTransfer.files]); }}>
              <input type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={(e) => { send([...e.target.files]); e.target.value = ''; }} />
              {busy ? <span className="spin" /> : <b>＋</b>}<span>{busy ? '올리는 중…' : '그림 올리기'}</span><small>여러 개 끌어다 놓아도 돼요</small>
            </label>
          )}
          {rows.map((m) => (
            <div key={m.id} className={cx('mcard', !m.active && 'off')}>
              <div className="mimg"><img src={A(m.key)} alt="" loading="lazy" /></div>
              <div className="mmeta">
                <b onClick={ed ? () => rename(m) : undefined} className={cx(ed && 'ed')} title={ed ? '이름 바꾸기' : undefined}>{m.title || m.name || `그림 #${m.id}`}</b>
                <small>{m.w}×{m.h} · {Math.round(m.bytes / 1024)}KB{m.used ? ` · ${m.used}곳에서 씀` : ''}</small>
              </div>
              <div className="mfoot">
                <Toggle on={m.active} disabled={!ed} onChange={(v) => meta(m, { active: v })} />
                {ed && !m.used && <button className="lnk" onClick={() => del(m)}>삭제</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
