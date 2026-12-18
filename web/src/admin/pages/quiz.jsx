// A-03 퀴즈판 목록 · A-04 퀴즈판 편집
import { useEffect, useMemo, useRef, useState } from 'react';
import { api, useData, nav, setLeaveGuard, n, p, band, BANDS, monthLabel, KIND, QIMG, IMGS, A, CITY, cx, toast, run, canDo, dt } from '../lib';
import { Card, Head, Loading, ErrorBox, Btn, Seg, Field, Status, ask } from '../ui';

const TABS = [['all', '전체'], ['review', '검수 대기'], ['draft', '작성 중'], ['published', '발행'], ['archived', '보관']];
const nextMonth = () => { const d = new Date(); d.setMonth(d.getMonth() + 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };

export function Sets({ me, qs }) {
  const tab = qs.get('tab') || 'all';
  const [list, err, reload] = useData(() => api('/sets'), []);
  const [mk, setMk] = useState(null);
  const edit = canDo(me, 'quiz.edit');
  if (err) return <ErrorBox err={err} retry={reload} />;
  const rows = (list || []).filter((s) => tab === 'all' || s.status === tab);
  const cnt = (k) => (list || []).filter((s) => k === 'all' || s.status === k).length;
  return (
    <>
      <Head crumb="콘텐츠 › 퀴즈판" title="퀴즈판" right={edit && <Btn kind="primary" onClick={() => setMk({ title: '', month: nextMonth(), ageBand: '', copyFrom: '' })}>+ 새 퀴즈판</Btn>} />
      <div className="tabs">{TABS.map(([k, t]) => <button key={k} className={cx(tab === k && 'on')} onClick={() => nav('/admin/sets' + (k === 'all' ? '' : '?tab=' + k), true)}>{t} <small>{list ? cnt(k) : ''}</small></button>)}</div>
      <Card pad={false}>
        {!list ? <Loading /> : (
          <table className="tbl">
            <thead><tr><th>퀴즈판</th><th>대상</th><th>적용 달</th><th>상태</th><th className="r">채운 칸</th><th className="r">참여한 아이</th><th className="r">평균 정답률</th><th>마지막 수정</th><th /></tr></thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id} className="click" onClick={() => nav('/admin/set/' + s.id)}>
                  <td><b>{s.title}</b>{s.status === 'draft' && s.memo && <div className="rej">반려: {s.memo}</div>}</td>
                  <td><span className={cx('pill', s.age_band ? 'violet' : 'gray')}>{band(s.age_band)}</span></td>
                  <td>{monthLabel(s.month)}</td>
                  <td><Status s={s.status} month={s.month} /></td>
                  <td className={cx('r', s.tiles < 8 && 'warn')}>{s.tiles} / 8</td>
                  <td className="r">{s.players ? n(s.players) + '명' : '-'}</td>
                  <td className="r">{p(s.rate)}</td>
                  <td className="mute">{s.updated_name || s.created_name || '시스템'} · {dt(s.updated_at)}</td>
                  <td className="r" onClick={(e) => e.stopPropagation()}>
                    {s.players > 0 && <Btn className="sm" onClick={() => nav('/admin/quiz-stats?set=' + s.id)}>성과</Btn>}
                  </td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={9} className="empty">퀴즈판이 없어요</td></tr>}
            </tbody>
          </table>
        )}
      </Card>
      <div className="note">앱의 아이는 <b>가족 날짜(앱 안의 달)까지 발행된 판 중 가장 최근 판</b>을 풀어요. 같은 달에 나이대 전용 판이 있으면 그 판이 '전체' 판보다 먼저예요. 같은 달·나이대에 새 판을 발행하면 이전 판은 자동으로 보관돼요.</div>
      {mk && <NewSet init={mk} sets={list || []} close={() => setMk(null)} />}
    </>
  );
}

function NewSet({ init, sets, close }) {
  const [f, setF] = useState(init);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const go = run(async () => {
    const r = await api('/sets', { ...f, copyFrom: f.copyFrom ? +f.copyFrom : null });
    toast('퀴즈판을 만들었어요'); nav('/admin/set/' + r.id);
  });
  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="mbox wide">
        <h3>새 퀴즈판</h3>
        <Field label="이름" hint="앱에는 보이지 않아요"><input value={f.title} onChange={set('title')} maxLength={40} placeholder="예) 2027년 1월 · 새해 저축 특집" autoFocus /></Field>
        <div className="row2">
          <Field label="적용 달"><input type="month" value={f.month} onChange={set('month')} /></Field>
          <Field label="대상 나이대"><select value={f.ageBand} onChange={set('ageBand')}><option value="">전체</option>{Object.entries(BANDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        </div>
        <Field label="문제 가져오기" hint="기존 판의 8문제를 복사해서 고쳐 쓸 수 있어요">
          <select value={f.copyFrom} onChange={set('copyFrom')}><option value="">빈 판으로 시작</option>{sets.map((s) => <option key={s.id} value={s.id}>{s.title} ({monthLabel(s.month)} · {band(s.age_band)})</option>)}</select>
        </Field>
        <div className="mact"><Btn onClick={close}>취소</Btn><Btn kind="primary" disabled={!f.title.trim() || !f.month} onClick={go}>만들기</Btn></div>
      </div>
    </div>
  );
}

/* ───────── 편집 ───────── */
export const blank = (tile) => ({ tile, category: '', kind: tile === 8 ? 'essay' : 'ox', question: '', options: ['', ''], answer: tile === 8 ? '' : 'O', explanation: '', hint: '', exp: 30, image: '' });
const fromRow = (q) => ({ tile: q.tile, category: q.category, kind: q.kind, question: q.question, options: q.options?.length ? q.options : ['', ''], answer: q.answer, explanation: q.explanation, hint: q.hint || '', exp: q.exp, image: q.image || '' });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function SetEdit({ me, id, qs }) {
  const [d, err, reload] = useData(() => api('/sets/' + id), [id]);
  const [tile, setTile] = useState(+qs.get('tile') || 1);
  const [form, setForm] = useState(null);
  const [view, setView] = useState('q');
  const [bank, setBank] = useState(false);
  const base = useRef(null);
  const qz = d?.quizzes || [];
  const row = qz.find((q) => q.tile === tile);
  useEffect(() => { if (!d) return; const f = row ? fromRow(row) : blank(tile); base.current = f; setForm(f); setView('q'); }, [d, tile]); // eslint-disable-line
  const s = d?.set;
  const dirty = form && base.current && !same(form, base.current);
  const canEdit = s && canDo(me, 'quiz.edit') && s.status !== 'archived' && (s.status !== 'published' || canDo(me, 'quiz.publish'));
  const save = run(async () => {
    const r = await api(`/sets/${id}/quiz`, form);
    toast(r.problems?.length ? `저장했어요 · 빠진 내용: ${r.problems.join(', ')}` : '저장했어요', r.problems?.length ? 'warn' : 'ok');
    base.current = form; reload();
  });
  useEffect(() => {
    const k = (e) => { if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); if (dirty && canEdit) save(); } };
    const bu = (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    setLeaveGuard(dirty ? () => ask({ title: '저장하지 않은 내용이 있어요', body: '고친 내용을 버리고 나갈까요?', ok: '버리고 나가기', danger: 1 }) : null);
    window.addEventListener('keydown', k); window.addEventListener('beforeunload', bu);
    return () => { setLeaveGuard(null); window.removeEventListener('keydown', k); window.removeEventListener('beforeunload', bu); };
  });
  if (err) return <ErrorBox err={err} retry={reload} />;
  if (!d || !form) return <Loading />;

  const pick = async (t) => {
    if (t === tile) return;
    if (dirty && !(await ask({ title: '저장하지 않은 내용이 있어요', body: '이 칸에서 고친 내용을 버리고 이동할까요?', ok: '버리고 이동', danger: 1 }))) return;
    setTile(t); history.replaceState(null, '', `/admin/set/${id}?tile=${t}`);
  };
  const move = run(async (t, dir) => {
    const to = t + dir; if (to < 1 || to > 8) return;
    await api(`/sets/${id}/swap`, { a: t, b: to }); if (tile === t) setTile(to); reload();
  });
  const status = run(async (to) => {
    const M = {
      review: { title: '검수를 요청할까요?', body: '최고 관리자가 확인한 뒤 발행해요. 그동안에도 고칠 수 있어요.', ok: '검수 요청' },
      published: { title: `${monthLabel(s.month)} · ${band(s.age_band)} 판으로 발행할까요?`, body: '같은 달·나이대에 발행된 판이 있으면 자동으로 보관돼요. 앱에 바로 반영돼요.', ok: '발행' },
      draft: s.status === 'review' ? { title: '반려할까요?', input: 1, required: 1, placeholder: '반려 사유 (편집자에게 보여요)', ok: '반려', danger: 1 }
        : { title: '발행을 취소할까요?', body: '앱에서 이 판이 빠지고 이전 판이 보여요. 작성 중 상태로 돌아가요.', ok: '발행 취소', danger: 1 },
    }[to];
    if (dirty) return toast('먼저 이 칸을 저장해 주세요', 'warn');
    const r = await ask(M); if (!r) return;
    const out = await api(`/sets/${id}/status`, { to, memo: typeof r === 'string' ? r : undefined });
    toast(to === 'published' ? `발행했어요${out.replaced ? ` · '${out.replaced.title}' 보관됨` : ''}` : to === 'review' ? '검수를 요청했어요' : '작성 중으로 돌렸어요');
    reload();
  });
  const takeBank = async (b) => {
    if ((dirty || row) && !(await ask({ title: `${tile}번 칸을 이 문제로 바꿀까요?`, body: '지금 칸의 내용을 예비 문제로 채워요. [이 칸 저장]을 눌러야 반영돼요.', ok: '채우기' }))) return;
    setForm({ ...fromRow({ ...b, tile }), bankId: b.id }); setBank(false); setView('q'); toast('예비 문제로 채웠어요 · 저장해 주세요', 'warn');
  };
  const clear = run(async () => {
    if (!(await ask({ title: `${tile}번 칸을 비울까요?`, body: '이 칸의 문제를 지워요. 되돌릴 수 없어요.', ok: '비우기', danger: 1 }))) return;
    await api(`/sets/${id}/quiz/delete`, { tile }); toast('칸을 비웠어요'); base.current = null; reload();
  });
  const archive = run(async () => { if (!(await ask({ title: '보관할까요?', body: '보관한 판은 앱에서 빠지고 더 고칠 수 없어요. 기록과 통계는 남아요.', ok: '보관', danger: 1 }))) return; await api(`/sets/${id}/archive`, {}); toast('보관했어요'); reload(); });
  const del = run(async () => { if (!(await ask({ title: '이 판을 지울까요?', body: '되돌릴 수 없어요.', ok: '지우기', danger: 1 }))) return; await api(`/sets/${id}/delete`, {}); toast('지웠어요'); nav('/admin/sets'); });
  const dup = run(async () => { const r = await api('/sets', { title: (s.title + ' (복사)').slice(0, 40), month: s.month, ageBand: s.age_band || '', copyFrom: s.id }); toast('복제했어요'); nav('/admin/set/' + r.id); });
  const meta = run(async () => {
    const t = await ask({ title: '퀴즈판 이름', input: 1, required: 1, value: s.title, ok: '저장' }); if (!t) return;
    await api('/sets/' + id, { title: t }); reload();
  });
  const pub = canDo(me, 'quiz.publish'), ed = canDo(me, 'quiz.edit');
  const acts = <>
    {ed && <Btn onClick={dup}>복제</Btn>}
    {s.status === 'draft' && ed && <Btn onClick={del}>삭제</Btn>}
    {s.status === 'draft' && ed && <Btn kind={pub ? 'line' : 'primary'} onClick={() => status('review')}>검수 요청</Btn>}
    {s.status === 'review' && pub && <Btn kind="danger-line" onClick={() => status('draft')}>반려</Btn>}
    {(s.status === 'review' || s.status === 'draft') && pub && <Btn kind="primary" onClick={() => status('published')}>발행</Btn>}
    {s.status === 'published' && pub && <><Btn onClick={() => status('draft')}>발행 취소</Btn><Btn kind="danger-line" onClick={archive}>보관</Btn></>}
  </>;
  const probs = d.problems;
  const cats = [...new Set([...Object.keys(QIMG).filter((k) => k !== 'BONUS'), ...qz.map((q) => q.category)])];
  return (
    <>
      <Head crumb={<><a href="/admin/sets" onClick={(e) => { e.preventDefault(); nav('/admin/sets'); }}>콘텐츠 › 퀴즈판</a> › 편집</>}
        title={<span className="ttl" onClick={canEdit ? meta : undefined} title={canEdit ? '이름 바꾸기' : undefined}>{s.title}</span>}
        sub={<><Status s={s.status} month={s.month} /> {monthLabel(s.month)} · {band(s.age_band)}</>} right={acts} />
      {s.status === 'draft' && s.memo && <div className="banner red">반려 사유: {s.memo}</div>}
      {s.status === 'review' && !pub && <div className="banner">검수 대기 중이에요. 최고 관리자가 발행하거나 반려해요.</div>}
      {s.status === 'published' && canEdit && <div className="banner amber">발행 중인 판이에요. 저장하면 앱에 바로 반영되고 감사 로그에 남아요.</div>}
      {s.status === 'archived' && <div className="banner">보관된 판이에요. 고치려면 [복제]로 새 판을 만들어 주세요.</div>}
      <div className="editor">
        <Card t="8개 도시" className="tlist" pad={false}>
          {Array.from({ length: 8 }, (_, i) => i + 1).map((t) => {
            const q = qz.find((x) => x.tile === t), bad = !q || probs[t]?.length;
            return (
              <div key={t} className={cx('trow', t === tile && 'on')} onClick={() => pick(t)}>
                <span className="tn">{t}</span>
                <div className="tt"><b>{CITY[t - 1]}</b><small>{q ? (q.category === 'BONUS' ? '보너스' : q.category || '주제 없음') : '비어 있어요'}</small></div>
                {canEdit && s.status !== 'published' && q && <span className="mv" onClick={(e) => e.stopPropagation()}><button disabled={t === 1} onClick={() => move(t, -1)} title="위로">↑</button><button disabled={t === 8} onClick={() => move(t, 1)} title="아래로">↓</button></span>}
                <span className={cx('st', bad ? 'bad' : 'ok')}>{bad ? '!' : '✓'}</span>
              </div>
            );
          })}
          <div className="tnote">앱 지도에서 1번 서울부터 8번 제주 순서로 여행해요. 8번은 보통 서술형 보너스 칸이에요.</div>
        </Card>
        <Card t={<>{tile}번 도시 · {CITY[tile - 1]} {row?.answers > 0 && <small className="mute">· {n(row.answers)}번 풀었어요</small>}</>} className="tform"
          right={canEdit && <><Btn className="sm" onClick={() => setBank(true)}>예비 문제 가져오기</Btn>{row && s.status !== 'published' && !(row.answers > 0) && <Btn className="sm" onClick={clear}>칸 비우기</Btn>}<Btn kind="primary" className="sm" disabled={!dirty} onClick={save}>{dirty ? '이 칸 저장' : row ? '저장됨' : '저장'}</Btn></>}>
          <QuizForm f={form} set={setForm} cats={cats} ro={!canEdit} live={s.status === 'published'} answered={row?.answers > 0} onView={setView} />
        </Card>
        <Card t="미리보기" className="tprev" right={<small className="mute">아이 화면</small>}>
          <Phone q={form} tile={tile} view={view} />
          <Seg value={view} onChange={setView} items={[['q', '문제'], ['h', '힌트'], ['a', '정답']]} />
        </Card>
      </div>
      {bank && <BankPick cur={form} close={() => setBank(false)} take={takeBank} />}
    </>
  );
}

/* 예비 문제 고르기 (사용여부 켜진 것만) */
function BankPick({ cur, close, take }) {
  const [list] = useData(() => api('/bank'), []);
  const [cat, setCat] = useState(''), [kind, setKind] = useState(cur.kind), [qq, setQ] = useState('');
  const rows = (list || []).filter((b) => b.active && (!cat || b.category === cat) && (!kind || b.kind === kind) && (!qq || b.question.includes(qq)));
  const cats = [...new Set((list || []).filter((b) => b.active).map((b) => b.category))];
  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="mbox xwide">
        <h3>예비 문제 가져오기 <small className="mute">사용으로 켜둔 문제만 보여요</small></h3>
        <div className="filters">
          <select value={cat} onChange={(e) => setCat(e.target.value)}><option value="">모든 주제</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
          <Seg value={kind} onChange={setKind} items={[['', '전체'], ...Object.entries(KIND)]} />
          <input placeholder="문제 검색" value={qq} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="bpick">
          {!list ? <Loading /> : rows.length ? rows.map((b) => (
            <button key={b.id} type="button" className="bpi" onClick={() => take(b)}>
              <img src={A(b.image || QIMG[b.category] || 'o_q')} alt="" />
              <div><small>{b.category} · {KIND[b.kind]}{b.used ? ` · ${b.used}번 씀` : ''}</small><b>{b.question}</b>{b.memo && <em>{b.memo}</em>}</div>
            </button>
          )) : <div className="cempty">조건에 맞는 예비 문제가 없어요</div>}
        </div>
        <div className="mact"><Btn onClick={close}>닫기</Btn></div>
      </div>
    </div>
  );
}

export function QuizForm({ f, set, cats, ro, live, answered, onView }) {
  const up = (k, v) => set((s) => ({ ...s, [k]: v }));
  const kind = (k) => set((s) => ({ ...s, kind: k, answer: k === 'ox' ? 'O' : k === 'choice' ? '0' : '', options: s.options?.length >= 2 ? s.options : ['', ''] }));
  const opt = (i, v) => set((s) => ({ ...s, options: s.options.map((o, j) => (j === i ? v : o)) }));
  const addOpt = () => set((s) => ({ ...s, options: [...s.options, ''] }));
  const rmOpt = (i) => set((s) => ({ ...s, options: s.options.filter((_, j) => j !== i), answer: String(+s.answer === i ? 0 : +s.answer > i ? +s.answer - 1 : +s.answer) }));
  return (
    <fieldset disabled={ro} className="qform">
      <div className="row3">
        <Field label="주제" hint="앱 지도에 도시 이름 아래로 보여요">
          <input list="cats" value={f.category} maxLength={20} onChange={(e) => up('category', e.target.value)} placeholder="예) 저축과 목표" />
          <datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist>
        </Field>
        <Field label="문제 유형"><Seg value={f.kind} onChange={live && answered ? () => toast('발행 중이고 푼 기록이 있어서 유형은 바꿀 수 없어요', 'warn') : kind} items={Object.entries(KIND)} /></Field>
        <Field label="경험치" hint="5~100"><input type="number" min={5} max={100} value={f.exp} onChange={(e) => up('exp', e.target.value === '' ? '' : +e.target.value)} onBlur={() => up('exp', Math.min(100, Math.max(5, +f.exp || 30)))} /></Field>
      </div>
      <Field label="문제" hint={`${f.question.length} / 120`}>
        <textarea rows={2} maxLength={120} value={f.question} onChange={(e) => up('question', e.target.value)} onFocus={() => onView('q')} placeholder="아이 눈높이의 쉬운 말로 써 주세요" />
      </Field>
      {f.kind === 'ox' && <Field label="정답"><Seg value={f.answer} onChange={(v) => up('answer', v)} items={[['O', 'O 맞아요'], ['X', 'X 아니에요']]} /></Field>}
      {f.kind === 'choice' && (
        <Field label="보기" hint="정답 보기를 골라 주세요 · 2~4개">
          <div className="opts">
            {f.options.map((o, i) => (
              <div key={i} className={cx('opt', String(i) === String(f.answer) && 'right')}>
                <input type="radio" name="ans" checked={String(i) === String(f.answer)} onChange={() => up('answer', String(i))} />
                <input value={o} maxLength={40} onChange={(e) => opt(i, e.target.value)} placeholder={`보기 ${i + 1}`} />
                {String(i) === String(f.answer) && <span className="pill green">정답</span>}
                {f.options.length > 2 && !ro && <button type="button" className="x" onClick={() => rmOpt(i)} title="빼기">×</button>}
              </div>
            ))}
            {f.options.length < 4 && !ro && <button type="button" className="addopt" onClick={addOpt}>+ 보기 추가</button>}
          </div>
        </Field>
      )}
      {f.kind === 'essay' && <Field label="모범 답안" hint="아이가 5글자 이상 쓰면 정답으로 쳐요"><textarea rows={2} maxLength={200} value={f.answer} onChange={(e) => up('answer', e.target.value)} onFocus={() => onView('a')} /></Field>}
      <div className="row2">
        <Field label="힌트" hint="처음 틀렸을 때 보여줘요 (선택)"><textarea rows={3} maxLength={120} value={f.hint} onChange={(e) => up('hint', e.target.value)} onFocus={() => onView('h')} placeholder="정답을 바로 말하지 말고 생각할 거리를 주세요" /></Field>
        <Field label="정답 설명"><textarea rows={3} maxLength={160} value={f.explanation} onChange={(e) => up('explanation', e.target.value)} onFocus={() => onView('a')} /></Field>
      </div>
      <Field label="그림" hint="비우면 주제별 기본 그림 · 직접 올린 그림도 쓸 수 있어요">
        <ImagePicker value={f.image} fallback={QIMG[f.category] || 'o_q'} onChange={(v) => up('image', v)} ro={ro} />
      </Field>
      {live && answered && <div className="banner amber sm">이미 아이들이 푼 문제예요. 정답을 바꾸면 예전 풀이 기록과 통계가 맞지 않을 수 있어요.</div>}
    </fieldset>
  );
}

/* 그림 고르기: 기본 그림 + 직접 올린 그림(첨부) */
const MAXPX = 600;
export function shrink(file) {
  return new Promise((ok, no) => {
    if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) return no(new Error('PNG·JPG·WEBP·GIF 그림만 올릴 수 있어요'));
    if (file.size > 15 * 1024 * 1024) return no(new Error('15MB 이하 그림만 올릴 수 있어요'));
    const url = URL.createObjectURL(file), img = new Image();
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error('그림을 읽을 수 없어요')); };
    img.onload = () => {
      URL.revokeObjectURL(url);
      const k = Math.min(1, MAXPX / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
      // 작은 GIF 는 움직임을 살리려고 그대로
      if (file.type === 'image/gif' && k === 1 && file.size < 1.2e6) { const r = new FileReader(); r.onload = () => ok({ data: r.result, w, h }); r.readAsDataURL(file); return; }
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      cv.getContext('2d').drawImage(img, 0, 0, w, h);
      let data = cv.toDataURL('image/webp', 0.86);
      if (!data.startsWith('data:image/webp')) data = cv.toDataURL('image/png');
      ok({ data, w, h });
    };
    img.src = url;
  });
}
function ImagePicker({ value, fallback, onChange, ro }) {
  const up = value?.startsWith('up_');
  const [tab, setTab] = useState(up ? 'up' : 'base');
  const [list, , reload] = useData(() => api('/media'), []);
  const [busy, setBusy] = useState(false), [over, setOver] = useState(false);
  const inp = useRef(null);
  const send = async (file) => {
    if (!file || ro) return;
    setBusy(true);
    try {
      const r = await shrink(file);
      const out = await api('/media', { ...r, name: file.name });
      onChange(out.key); setTab('up'); reload(); toast('그림을 올렸어요');
    } catch (e) { toast(e.message, 'err'); } finally { setBusy(false); }
  };
  useEffect(() => { // 붙여넣기(⌘V)로도 올리기
    if (ro) return;
    const h = (e) => { const f = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith('image/')); if (f) { e.preventDefault(); send(f); } };
    window.addEventListener('paste', h); return () => window.removeEventListener('paste', h);
  });
  const del = run(async (m) => {
    if (!(await ask({ title: '이 그림을 지울까요?', body: '문제에서 쓰지 않는 그림만 지울 수 있어요.', ok: '지우기', danger: 1 }))) return;
    await api(`/media/${m.id}/delete`, {}); if (value === m.key) onChange(''); reload(); toast('지웠어요');
  });
  return (
    <div className="ipick">
      <div className="ihead">
        <div className="icur"><img src={A(value || fallback)} alt="" /><small>{!value ? '기본 그림' : up ? '올린 그림' : '선택한 그림'}</small></div>
        <Seg value={tab} onChange={setTab} items={[['base', '기본 그림'], ['up', `올린 그림${list?.length ? ' ' + list.filter((m) => m.active).length : ''}`]]} />
      </div>
      {tab === 'base' ? (
        <div className="imgs">
          <button type="button" className={cx(!value && 'on')} onClick={() => onChange('')}><img src={A(fallback)} alt="" /><small>기본</small></button>
          {IMGS.map((k) => <button type="button" key={k} className={cx(value === k && 'on')} onClick={() => onChange(k)}><img src={A(k)} alt="" /></button>)}
        </div>
      ) : (
        <div className="imgs">
          {!ro && (
            <label className={cx('drop', over && 'over', busy && 'busy')} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
              onDrop={(e) => { e.preventDefault(); setOver(false); send(e.dataTransfer.files[0]); }}>
              <input ref={inp} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={(e) => { send(e.target.files[0]); e.target.value = ''; }} />
              {busy ? <span className="spin" /> : <b>＋</b>}<small>{busy ? '올리는 중' : '그림 첨부'}</small>
            </label>
          )}
          {(list || []).filter((m) => m.active || m.key === value).map((m) => (
            <button type="button" key={m.id} className={cx('upimg', value === m.key && 'on')} onClick={() => onChange(m.key)} title={`${m.title || m.name || '그림'}${m.active ? '' : ' (미사용)'} · ${m.w}×${m.h} · ${Math.round(m.bytes / 1024)}KB${m.used ? ` · ${m.used}개 문제에서 사용` : ''}`}>
              <img src={A(m.key)} alt="" loading="lazy" />
              {!ro && !m.used && value !== m.key && <span className="x" onClick={(e) => { e.stopPropagation(); del(m); }}>×</span>}
            </button>
          ))}
          {list && !list.length && ro && <div className="mute">올린 그림이 없어요</div>}
        </div>
      )}
      {tab === 'up' && !ro && <div className="ihint">파일을 끌어다 놓거나 붙여넣기(⌘V)해도 돼요 · 배경이 투명한 PNG를 추천해요 · 600px 이하로 줄여서 저장해요</div>}
    </div>
  );
}

const PCOL = ['#348BFF', '#FF7A5A', '#BA67EC', '#52C17F', '#FFB020', '#F25555', '#2EB8B8', '#FF6FCF'];
export function Phone({ q, tile, view }) {
  const img = q.image || QIMG[q.category] || 'o_q';
  const right = q.kind === 'ox' ? q.answer : q.kind === 'choice' ? q.options[+q.answer] : q.answer;
  return (
    <div className="phone">
      <div className="pscr">
        <div className="pq">
          <div className="ph"><div><div className="pc">{q.category === 'BONUS' ? '보너스 퀴즈' : q.category || '주제'}</div>
            <div className="pm"><span>{tile}번 칸</span><i style={{ background: PCOL[(tile - 1) % 8] }}>{{ ox: 'OX 퀴즈', choice: '골라봐!', essay: '나의 생각' }[q.kind]}</i></div></div>
            <img src={A(img)} alt="" /></div>
          <div className={cx('pt', q.kind === 'essay' && 'sm')}>{q.question || '문제를 입력하면 여기에 보여요'}</div>
          {view === 'h' && <div className="phint"><b>힌트</b>{q.hint || '힌트가 없으면 처음 틀렸을 때 바로 정답을 보여줘요'}</div>}
          {q.kind === 'ox' && <div className="pox"><span className={cx('o', view === 'a' && q.answer === 'O' && 'ok')}><b>O</b>맞아요</span><span className={cx('x', view === 'a' && q.answer === 'X' && 'ok')}><b>X</b>아니에요</span></div>}
          {q.kind === 'choice' && <div className="popts">{q.options.map((o, i) => <span key={i} className={cx(view === 'a' && String(i) === String(q.answer) && 'ok')}><i>{i + 1}</i>{o || `보기 ${i + 1}`}</span>)}</div>}
          {q.kind === 'essay' && <><div className="pess">5글자 이상 자유롭게 써봐</div><span className="pbtn">제출하기</span></>}
          {view === 'a' && <div className="pexp"><img src={A('p_jump')} alt="" /><div><b>정답!{q.kind !== 'essay' && right ? ` ${right}` : ''}</b><p>{q.explanation || '정답 설명이 여기에 보여요'}</p></div></div>}
        </div>
      </div>
    </div>
  );
}
