// 용돈기입장: 아이가 직접 적는 장부 (앱에서 실제 돈은 오가지 않아요)
// 적기 마법사 · 기입장 보기(아이/보호자 공용) · 용돈 부탁 카드 · 용돈 줬어요 기록
import { useEffect, useRef, useState } from 'react';
import { api, useMe, ME, isKid, curKid, won, pp, md, dw, haptic, cx, refresh, useData, run } from '../lib/core';
import { go, back } from '../lib/nav';
import { sheet, toast, celebrate, confirmBox, numpadSheet, pickSheet } from '../lib/ui';
import { Img, Ico, Hdr, TopBar, Say, Empty, Chev, Count, Skel, Screen, Donut } from '../lib/kit';
import { sparks, rel, stickerBurst, hearts } from '../lib/fx';
import { gotExp } from '../lib/game';
import { MoaBody } from './kid';

/* ── 제시어 (그림 카드) ── */
export const LCATS = [
  ['간식', 'o_icecream', [['떡볶이', 'm_tteok'], ['아이스크림', 'm_icecream'], ['마라탕', 'm_mala'], ['햄버거', 'm_burger'], ['삼각김밥', 'm_kimbap'], ['음료수', 'm_juice'], ['과자, 사탕', 'c_candy'], ['빵', 'c_bread'], ['피자', 'c_pizza'], ['물', 'c_water']]],
  ['문구', 'o_pencil', [['볼펜', 'm_pen'], ['공책', 'm_notebook'], ['다이어리', 'm_diary'], ['책', 'c_book'], ['가방', 'c_backpack'], ['슬라임', 'c_slime']]],
  ['놀이', 'o_gamepad', [['코인노래방', 'm_karaoke'], ['인형뽑기', 'm_claw'], ['게임 아이템', 'm_gamecard'], ['카드 모으기', 'm_pokecard'], ['게임팩', 'c_gamecart'], ['응원봉', 'c_lightstick'], ['스케이트보드', 'c_skate']]],
  ['옷과 꾸미기', 'o_shirt', [['티셔츠', 'm_tshirt'], ['패딩', 'm_padding'], ['겉옷', 'o_jacket']]],
  ['선물', 'r_gift', [['친구 선물', 'r_gift'], ['가족 선물', 'r_heart'], ['인형', 'm_teddy']]],
  ['교통', 'o_card', [['버스, 지하철', 'o_card']]],
  ['반려동물', 'o_paw', [['반려동물 간식', 'm_petset']]],
  ['기타', 'o_box', []],
];
const CAT_IMG = Object.fromEntries([...LCATS.map(([k, im]) => [k, im]), ['용돈', 'o_coins'], ['저금', 'o_piggycoin']]);
export const INCOME = [['용돈', 'o_coins'], ['엄마', 'o_money'], ['아빠', 'o_money'], ['할머니, 할아버지', 'r_heart'], ['세뱃돈', 'o_moneybag'], ['심부름', 'o_clap'], ['기타', 'o_coin']];
export const LMOODS = [['happy', '기뻐', 'f_happy'], ['proud', '뿌듯해', 'f_proud'], ['love', '설레', 'e_love'], ['wow', '놀라워', 'e_wow'], ['meh', '그냥 그래', 'f_meh'], ['worried', '걱정돼', 'f_worried'], ['sad', '아까워', 'e_sad']];
export const moodImg = (k) => (LMOODS.find((m) => m[0] === k) || [])[2];
const WHY = {
  spend: ['배고파서', '친구랑', '광고 보고', '세일해서', '꼭 필요해서', '선물하려고', '그냥 갖고 싶어서'],
  income: ['심부름 했어요', '칭찬받았어요', '생일이라서', '명절이라서', '약속 용돈'],
  save: ['갖고 싶은 게 있어서', '조금씩 모으려고', '남은 돈이라서'],
};
const TAPS = [[10, 'o_coin'], [50, 'o_coin'], [100, 'o_coin'], [500, 'o_coin'], [1000, 'o_money'], [5000, 'o_money'], [10000, 'o_money'], [50000, 'o_money']];
const KIND = { spend: ['썼어요', 'o_basket', '-'], income: ['받았어요', 'o_coinup', '+'], save: ['모았어요', 'o_piggycoin', ''] };
const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);

/* ── 사진: 브라우저에서 줄이고 다시 그려서 위치 등 EXIF 정보를 지워요 ── */
async function shrink(file) {
  if (!/^image\//.test(file.type)) throw new Error('사진 파일만 올릴 수 있어요');
  let src;
  try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch {
    src = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('사진을 열 수 없어요')); im.src = URL.createObjectURL(file); });
  }
  const k = Math.min(1, 900 / Math.max(src.width, src.height));
  const cv = document.createElement('canvas'); cv.width = Math.round(src.width * k); cv.height = Math.round(src.height * k);
  cv.getContext('2d').drawImage(src, 0, 0, cv.width, cv.height);
  let q = 0.82, url = cv.toDataURL('image/jpeg', q);
  while (url.length * 0.75 > 600 * 1024 && q > 0.35) { q -= 0.15; url = cv.toDataURL('image/jpeg', q); }
  return url;
}
const PHOTO_RULES = [
  ['ok', '물건만 찍어요', '산 물건이 잘 보이게 가까이서'],
  ['no', '얼굴이나 사람은 안 돼요', '나, 친구, 가족 모두 찍지 않아요'],
  ['no', '영수증, 카드 번호는 안 돼요', '카드, 통장, 영수증은 찍지 않아요'],
  ['no', '주소, 이름표는 안 돼요', '집 주소, 학교, 이름이 보이면 안 돼요'],
];
export function PhotoGuide({ small }) {
  return (
    <div className={cx('phg', small && 'sm')}>
      {PHOTO_RULES.map(([t, b, s]) => <div key={b} className={t}><i>{t === 'ok' ? <Ico n="check" size={14} /> : <Ico n="x" size={14} />}</i><div><b>{b}</b>{!small && <span>{s}</span>}</div></div>)}
    </div>
  );
}
function PhotoView({ id }) {
  const [src, setSrc] = useState(null);
  useEffect(() => { let on = true; api('/ledger/photo/' + id).then((r) => on && setSrc(r.src)).catch(() => on && setSrc('')); return () => { on = false; }; }, [id]);
  return <div className="lg-photo">{src ? <img src={src} alt="" /> : src === '' ? <span className="cap">사진을 불러올 수 없어요</span> : <span className="cap">불러오는 중…</span>}</div>;
}

/* ── 적기 시작: 무엇을 적을까? ── */
export const newEntry = (o = {}) => {
  if (o.kind) return go('ledger_new', o);
  return sheet(({ close }) => (
    <><div className="h3">무엇을 적을까?</div>
      <div className="lg-kinds mt16">{[['spend', '돈을 썼어요', '산 것, 먹은 것'], ['income', '돈을 받았어요', '용돈, 세뱃돈, 심부름'], ['save', '돈을 모았어요', '저금통, 모으기']].map(([k, t, s]) => (
        <button key={k} className={cx('tap', k)} onClick={() => { close(); go('ledger_new', { kind: k }); }}><Img n={KIND[k][1]} /><b>{t}</b><span>{s}</span></button>))}</div></>));
};

/* ── 적기 마법사 (한 화면에 질문 하나) ── */
const LF = {};
function LedgerNew({ p }) {
  const me = useMe();
  const kind = ['spend', 'income', 'save'].includes(p.kind) ? p.kind : 'spend', gd = me?.family.gameDate;
  const [goals] = useData(() => (kind === 'save' ? api('/goals') : Promise.resolve([])), [kind]);
  const init = () => ({ key: JSON.stringify(p), step: 0, dir: 1, cat: kind === 'income' ? '용돈' : kind === 'save' ? '저금' : null, item: p.give?.source || '', icon: kind === 'income' ? 'o_coins' : kind === 'save' ? 'o_piggycoin' : null, amount: p.give?.amount || 0, nw: null, mood: null, tags: [], memo: '', photo: null, ok: false, date: gd, source: p.give?.from_name || null, giveId: p.give?.id || null, goalId: null, custom: false });
  const [f, setF] = useState(() => (LF.key === JSON.stringify(p) ? { ...LF } : init()));
  const [busy, setBusy] = useState(false);
  const fileCam = useRef(), fileAlb = useRef();
  useEffect(() => { Object.assign(LF, f); }, [f]);
  if (!me || !goals) return <Screen h={<Hdr t="기입장 적기" />}><Skel /></Screen>;
  const set = (o) => setF((x) => ({ ...x, ...o }));
  const steps = kind === 'spend' ? ['cat', 'item', 'amt', 'nw', 'mood', 'photo'] : kind === 'income' ? (p.give ? ['amt', 'mood'] : ['src', 'amt', 'mood']) : ['goal', 'amt', 'mood'];
  const N = steps.length - 1, step = Math.min(f.step, N), cur = steps[step];
  const to = (n) => { haptic(); set({ step: n, dir: n > step ? 1 : -1 }); };
  const nextAfter = (o) => { haptic(); set({ ...o, step: step + 1, dir: 1 }); };
  const act = goals.filter((g) => g.status === 'active');
  const goal = act.find((g) => g.id === f.goalId);
  const maxAmt = goal ? goal.target - goal.saved - goal.help_amount : 1000000;
  const key = (k) => { haptic(5); setF((x) => { const c = String(x.amount || ''); const v = +(k === '←' ? c.slice(0, -1) : c === '0' ? k : c + k) || 0; return { ...x, amount: Math.min(1000000, v) }; }); };
  const pickFile = async (e) => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    try { const url = await shrink(file); set({ photo: url, ok: false }); } catch (err) { toast(err.message, 'e_sweat'); }
  };
  const save = run(async () => {
    if (cur === 'photo' && f.photo && !f.ok) return toast('사진 약속을 확인해 줘!', 'p_think');
    setBusy(true);
    try {
      const photoId = f.photo ? (await api('/ledger/photo', { data: f.photo })).id : null;
      const r = await api('/ledger', { kind, amount: f.amount, date: f.date, item: f.item, category: f.cat, icon: f.icon, tags: f.tags, mood: f.mood, memo: f.memo.trim(), photoId, goalId: f.goalId, giveId: f.giveId, source: f.source, needWant: f.nw });
      Object.keys(LF).forEach((k) => delete LF[k]);
      if (r.success) await celebrate({ img: 'p_rich', vid: 'v_party', badge: 'r_trophy', kind: 'money', title: '모으기 성공!', sub: '목표 금액을 다 모았어요!\n이제 살 수 있어요', btn: '야호!' });
      else await celebrate({ img: kind === 'save' ? 'p_coinpig' : 'p_book', kind: 'love', confettiN: 40, title: '기입장에 적었어요!', sub: r.streak > 1 ? `${r.streak}일 연속으로 적고 있어요\n꾸준함이 최고의 습관이에요` : '내일도 적어 볼까?\n하루에 한 번이면 충분해요', btn: '좋아요' });
      gotExp(r.exp);
      refresh(); back();
    } finally { setBusy(false); }
  });
  const Q = ({ t, s }) => <><div className="wz-q">{t}</div>{s && <div className="wz-s">{s}</div>}</>;
  const days = [[gd, '오늘'], [addDays(gd, -1), '어제'], [addDays(gd, -2), '그저께']];
  const screens = {
    cat: <><Q t={<>무엇에<br />돈을 썼어?</>} s="그림을 골라줘" />
      <div className="wz-grid">{LCATS.map(([k, im]) => <button key={k} className={cx('tap', f.cat === k && 'sel')} onClick={() => nextAfter({ cat: k, item: '', icon: im, custom: k === '기타' })}><Img n={im} /><span>{k}</span></button>)}</div></>,
    item: (() => { const items = (LCATS.find((c) => c[0] === f.cat) || [0, 0, []])[2]; return <><Q t={<>어떤 걸<br />샀어?</>} s={items.length ? '비슷한 그림을 고르거나 직접 써도 돼요' : '무엇을 샀는지 짧게 써줘'} />
      {items.length > 0 && <div className="wz-grid">{items.map(([n, im]) => <button key={n} className={cx('tap', f.item === n && !f.custom && 'sel')} onClick={() => nextAfter({ item: n, icon: im, custom: false })}><Img n={im} /><span>{n}</span></button>)}
        <button className={cx('tap', f.custom && 'sel')} onClick={() => set({ custom: true, item: '' })}><Img n="o_pencil" /><span>직접 쓰기</span></button></div>}
      {(f.custom || !items.length) && <div className="wz-center" style={{ margin: '18px 0 0' }}><input className="wz-inp" autoFocus maxLength={20} value={f.item} placeholder="예: 지우개" onChange={(e) => set({ item: e.target.value })} /><div className="cap center mt8">{f.item.length}/20</div></div>}</>; })(),
    src: <><Q t={<>누구한테<br />받았어?</>} s="받은 곳을 골라줘" />
      <div className="wz-grid">{INCOME.map(([k, im]) => <button key={k} className={cx('tap', f.source === k && 'sel')} onClick={() => nextAfter({ source: k, item: k === '기타' ? '받은 돈' : k === '용돈' || k === '세뱃돈' || k === '심부름' ? k : `${k}${pp(k, '이', '가')} 준 용돈`, icon: im })}><Img n={im} /><span>{k}</span></button>)}</div></>,
    goal: <><Q t={<>어디에<br />모았어?</>} s="모으기 목표가 있으면 저금통이 채워져요" />
      <div className="opts mt20">{act.map((g) => <button key={g.id} className={cx('opt', f.goalId === g.id && 'sel')} onClick={() => nextAfter({ goalId: g.id, item: g.name, icon: g.icon || 'o_piggy' })}><Img n={g.icon || 'o_piggy'} /><div className="grow">{g.name}<div className="cap">{won(g.saved + g.help_amount)} / {won(g.target)}원</div></div></button>)}
        <button className={cx('opt', !f.goalId && f.item === '저금통' && 'sel')} onClick={() => nextAfter({ goalId: null, item: '저금통', icon: 'o_piggycoin' })}><Img n="o_piggycoin" /><div className="grow">그냥 저금통에 모았어요</div></button></div></>,
    amt: <><Q t={kind === 'spend' ? <>얼마를<br />썼어?</> : kind === 'income' ? <>얼마를<br />받았어?</> : <>얼마를<br />모았어?</>} s={p.give ? `${p.give.from_name}${pp(p.give.from_name, '이', '가')} ${won(p.give.amount)}원 줬대. 진짜 받은 만큼 적어 줘` : goal ? `목표까지 ${won(maxAmt)}원 남았어요` : '동전과 지폐를 눌러서 더해도 돼요'} />
      <div className="wz-amt"><b className={cx(!f.amount && 'ph')}>{won(f.amount)}</b>원</div>
      <div className="lg-taps">{TAPS.map(([v, im]) => <button key={v} className="tap" onClick={() => { haptic(5); set({ amount: Math.min(1000000, (f.amount || 0) + v) }); }}><Img n={im} />+{won(v)}</button>)}</div>
      <div className="numpad wz-pad">{[1, 2, 3, 4, 5, 6, 7, 8, 9, '00', 0, '←'].map((k) => <button key={k} onClick={() => key(String(k))}>{k === '←' ? <Ico n="bksp" size={24} /> : k}</button>)}</div></>,
    nw: <><Q t={<>{f.item}{pp(f.item, '은', '는')}<br />나에게…</>} s="정답은 없어요. 솔직하게 골라줘" />
      <div className="lg-nw">{[['need', '꼭 필요했어', 'o_notes', '없으면 곤란해요'], ['want', '갖고 싶었어', 'r_heart', '있으면 좋아요']].map(([k, t, im, s]) => <button key={k} className={cx('tap', k, f.nw === k && 'sel')} onClick={() => nextAfter({ nw: k })}><Img n={im} /><b>{t}</b><span>{s}</span></button>)}</div></>,
    mood: <><Q t={<>기분은<br />어땠어?</>} s="한 줄 일기도 남겨 봐 (안 써도 돼요)" />
      <div className="lg-moods">{LMOODS.map(([k, l, im]) => <button key={k} className={cx('tap', f.mood === k && 'sel')} onClick={(e) => { haptic(6); set({ mood: f.mood === k ? null : k }); const pt = rel(e.currentTarget); sparks(pt.x, pt.y, 6); }}><Img n={im} /><span>{l}</span></button>)}</div>
      <div className="chips mt16">{WHY[kind].map((t) => { const on = f.tags.includes(t); return <button key={t} className={cx('chip', on && 'sel')} onClick={() => { haptic(4); set({ tags: on ? f.tags.filter((x) => x !== t) : [...f.tags, t].slice(0, 5) }); }}>{t}</button>; })}</div>
      <input className="inp mt12" maxLength={60} value={f.memo} placeholder="한 줄 일기 (예: 친구랑 나눠 먹어서 좋았어)" onChange={(e) => set({ memo: e.target.value })} />
      {step === N && <DateRow days={days} f={f} set={set} />}</>,
    photo: <><Q t={<>사진도<br />남길까?</>} s="안 찍어도 괜찮아요. 가족만 볼 수 있어요" />
      {f.photo ? <div className="lg-prev mt16"><img src={f.photo} alt="" /><button className="rm" onClick={() => set({ photo: null, ok: false })} aria-label="사진 지우기"><Ico n="x" size={16} /></button></div>
        : <><div className="mt16"><PhotoGuide /></div>
          <div className="btns mt16"><button className="btn gray" onClick={() => fileAlb.current.click()}>앨범에서 고르기</button><button className="btn" onClick={() => fileCam.current.click()}>사진 찍기</button></div></>}
      {f.photo && <><PhotoGuide small /><label className={cx('lg-ok mt12', f.ok && 'on')}><input type="checkbox" checked={f.ok} onChange={(e) => set({ ok: e.target.checked })} /><i><Ico n="check" size={13} /></i>물건만 나왔고, 얼굴, 이름, 주소, 카드 번호는 안 보여요</label></>}
      <input ref={fileCam} type="file" accept="image/*" capture="environment" hidden onChange={pickFile} />
      <input ref={fileAlb} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={pickFile} />
      <DateRow days={days} f={f} set={set} /></>,
  };
  const ok = { item: f.item.trim().length > 0, amt: f.amount > 0 && f.amount <= maxAmt, cat: !!f.cat, nw: !!f.nw, src: !!f.source, goal: !!f.item }[cur] ?? true;
  const showNext = ['item', 'amt'].includes(cur) || (cur === 'mood' && step < N);
  const foot = step === N ? <button className="btn big shine" disabled={busy || (cur === 'amt' && !ok)} onClick={save}>{busy ? '적는 중…' : cur === 'photo' && !f.photo ? '사진 없이 적기' : '기입장에 적기'}</button>
    : showNext ? <button className="btn big" disabled={!ok} onClick={() => to(step + 1)}>{cur === 'amt' && f.amount > maxAmt ? `${won(maxAmt)}원까지 적을 수 있어요` : '다음'}</button> : null;
  return (
    <Screen h={<Hdr t={`${KIND[kind][0].replace('어요', '')} 돈 적기`} onBack={step ? () => to(step - 1) : undefined} />} foot={foot} bodyCls="wz">
      <div className="wz-prog"><i style={{ width: (step + 1) / (N + 1) * 100 + '%' }} /></div>
      <div className="pad wz-step lg-wz" key={step} style={{ '--dir': f.dir || 1 }}>{screens[cur]}</div>
    </Screen>
  );
}
function DateRow({ days, f, set }) {
  return <div className="lg-date mt16"><span>언제?</span>{days.map(([d, l]) => <button key={d} className={cx('chip', f.date === d && 'sel')} onClick={() => set({ date: d })}>{l}</button>)}</div>;
}

/* ── 기록 한 줄 · 자세히 ── */
const signOf = (e) => (e.kind === 'income' ? '+' : e.kind === 'spend' ? '-' : '');
export function EntryRow({ e, onTap, date }) {
  return (
    <div className="lg-it tap" onClick={onTap}>
      <div className={cx('ico', e.kind)}><Img n={e.icon || CAT_IMG[e.category] || KIND[e.kind][1]} /></div>
      <div className="grow" style={{ minWidth: 0 }}><b>{e.item}</b>
        <div className="cap">{date && <>{md(e.date)}<i className="sep" /></>}{e.kind === 'spend' ? (e.from_goal ? '모은 돈으로 샀어요' : e.need_want === 'need' ? '필요했어' : '갖고 싶었어') : e.kind === 'income' ? (e.source || '받았어요') : '모았어요'}{e.memo && <><i className="sep" />{e.memo}</>}</div></div>
      {e.photo_id && <span className="lg-pic"><Ico n="camera" size={18} /></span>}
      {e.mood && <Img n={moodImg(e.mood)} className="lg-md" />}
      <div className={cx('amt', e.kind)}>{signOf(e)}{won(e.amount)}{e.emoji && <em>{e.emoji}</em>}</div>
    </div>
  );
}
const RE_EMO = ['👍', '❤️', '👏', '🤔', '😮'];
export const entrySheet = (e, kidMe) => sheet(({ close }) => {
  const [emo, setEmo] = useState(e.emoji);
  const del = run(async () => { if (!(await confirmBox('이 기록을 지울까요?', e.goal_id && e.kind === 'save' ? '모으기 저금통에서도 빠져요' : '지운 기록은 되돌릴 수 없어요', '지우기', 'p_think'))) return; await api(`/ledger/${e.id}/delete`, {}); close(); toast('지웠어요', 'o_notes'); refresh(); });
  const react = (x, ev) => run(async () => { const pt = rel(ev.currentTarget); await api(`/ledger/${e.id}/react`, { emoji: x }); setEmo(x); x === '❤️' ? hearts(pt, 5) : sparks(pt.x, pt.y, 8); setTimeout(refresh, 400); })();
  return (
    <>
      <div className="lg-det">
        <div className={cx('ico', e.kind)}><Img n={e.icon || CAT_IMG[e.category] || KIND[e.kind][1]} /></div>
        <div className="cap mt8">{md(e.date)} ({dw(e.date)}) {e.category}</div>
        <div className="h2 mt4">{e.item}</div>
        <div className={cx('big', e.kind)}>{signOf(e)}{won(e.amount)}원</div>
        <div className="chips mt8" style={{ justifyContent: 'center' }}>
          {e.kind === 'spend' && <span className={cx('chip', e.need_want === 'need' ? 'bl' : 'ye')}>{e.from_goal ? '모은 돈으로 샀어요' : e.need_want === 'need' ? '꼭 필요했어' : '갖고 싶었어'}</span>}
          {e.mood && <span className="chip"><Img n={moodImg(e.mood)} className="ici" />{(LMOODS.find((m) => m[0] === e.mood) || [])[1]}</span>}
          {(e.tags || []).map((t) => <span key={t} className="chip">#{t}</span>)}
        </div>
        {e.memo && <div className="lg-memo mt12">“{e.memo}”</div>}
      </div>
      {e.photo_id && <PhotoView id={e.photo_id} />}
      {kidMe ? <>{emo && <div className="cap center mt12">보호자가 {emo} 반응을 남겼어요</div>}<button className="btn gray mt16" onClick={del}>기록 지우기</button></>
        : <><div className="cap center mt16">반응을 남겨 주세요</div><div className="lg-emo mt8">{RE_EMO.map((x) => <button key={x} className={emo === x ? 'sel' : ''} onClick={(ev) => react(x, ev)}>{x}</button>)}</div></>}
    </>
  );
});

/* ── 받았어? 기입장에 적기 카드 ── */
export function GiveCards({ gives }) {
  if (!gives?.length) return null;
  const nope = (g) => run(async () => { if (!(await confirmBox('아직 안 받았어?', `${g.from_name}에게 아직 못 받았다고 알려줄게요`, '알려주기', 'p_think'))) return; await api(`/gives/${g.id}/dismiss`, {}); toast('보호자에게 알렸어요', 'o_mail'); refresh(); })();
  return gives.map((g) => (
    <div key={g.id} className="gv mt12">
      <i className="gv-o o1" /><i className="gv-o o2" /><Img n="r_sparkle" className="gv-sp" />
      <div className="gv-head"><div className="grow"><div className="gv-top"><span className="gv-tag">{g.source}</span><span className="gv-from">{g.from_name}{pp(g.from_name, '이', '가')} 줬어요</span></div>
        <div className="gv-amt"><b>{won(g.amount)}</b>원</div></div><Img n="o_moneybag" className="gv-img bob" /></div>
      {g.memo && <div className="gv-memo"><em>{g.from_name}의 한마디</em><p>{g.memo}</p></div>}
      <div className="gv-btns"><button className="btn shine" onClick={() => go('ledger_new', { kind: 'income', give: g })}>받았어! 적기</button><button className="btn white" onClick={() => nope(g)}>아직이야</button></div>
    </div>));
}

/* ── 돈 흐름: 받은 돈 중에 쓴 돈 · 모은 돈 · 남은 돈 막대 ── */
export function MoneyFlow({ s, left, home }) {
  const out = s.spend + s.goal_spend, tot = Math.max(s.income, s.spend + s.save, 1);
  const seg = [['out', s.spend], ['sv', s.save], ['lf', Math.max(0, left)]].filter(([, v]) => v > 0);
  const tiles = [['in', '받은 돈', 'o_coinup', '+', s.income], ['out', '쓴 돈', 'o_basket', '-', out], ['sv', '모은 돈', 'o_piggycoin', '', s.save]]; // 남은 돈은 기록이 빠지면 틀리기 쉬워 막대에만 보여줘요
  return (
    <div className="mf">
      <div className="mf-tiles">{tiles.map(([k, l, im, sg, v]) => <div key={k} className={cx('mf-t', k)}><Img n={im} /><span>{l}</span><b>{v ? sg : ''}{won(v)}</b></div>)}</div>
      <div className="mf-bar">{seg.length ? seg.map(([k, v]) => <i key={k} className={k} style={{ width: v / tot * 100 + '%' }} />) : <em>받은 돈을 적으면 막대가 채워져요</em>}</div>
      {seg.length > 0 && <div className="mf-leg"><span><i className="out" />쓴 돈</span><span><i className="sv" />모은 돈</span><span><i className="lf" />남은 돈</span></div>}
    </div>
  );
}

/* ── 기입장 보기 (아이/보호자 공용) ── */
const LV = { range: 'week', date: null, kind: 'all', sort: '최신순' };
const LFLT = [['all', '전체'], ['spend', '쓴 돈'], ['income', '받은 돈'], ['save', '모은 돈']];
const LS = ['최신순', '오래된순', '금액 큰 순'];
const CC = ['#348BFF', '#FF7A5A', '#BA67EC', '#52C17F', '#FFC21A', '#FFA6FF', '#2EB8B8', '#9AA5B1'];
export function LedgerBody({ kidId, quick }) {
  const me = useMe(), kidMe = isKid(me);
  const [range, setRange] = useState(LV.range);
  const [date, setDate] = useState(LV.date);
  const [kind, setKind] = useState(LV.kind);
  const [sort, setSort] = useState(LV.sort);
  useEffect(() => { Object.assign(LV, { range, date, kind, sort }); }, [range, date, kind, sort]);
  const [d] = useData(() => api(`/ledger?range=${range}${date ? '&date=' + date : ''}${kidMe ? '' : '&kid=' + kidId}`), [range, date, kidId]);
  if (!d || !me) return <Skel />;
  const gd = d.gameDate, s = d.sum;
  const move = (n) => { haptic(5); setDate(range === 'week' ? addDays(d.from, n * 7) : n < 0 ? addDays(d.from, -1).slice(0, 8) + '01' : addDays(d.to, 1)); };
  const label = range === 'week' ? `${md(d.from)} ~ ${md(d.to)}` : `${+d.from.slice(5, 7)}월`;
  const pickRange = async () => { const v = await pickSheet('어떻게 모아 볼까?', ['주간 (일주일씩)', '월간 (한 달씩)']); if (v) { setRange(v.startsWith('주') ? 'week' : 'month'); setDate(null); } };
  const cats = d.cats.map((c, i) => ({ ...c, c: CC[i % CC.length] })), spend = s.spend;
  const byDay = [], cnt = (k) => (k === 'all' ? d.entries.length : d.entries.filter((e) => e.kind === k).length);
  let list = kind === 'all' ? d.entries : d.entries.filter((e) => e.kind === kind);
  if (sort === '오래된순') list = [...list].reverse();
  const flat = sort === '금액 큰 순' ? [...list].sort((a, b) => b.amount - a.amount) : null;
  list.forEach((e) => { const last = byDay[byDay.length - 1]; if (last && last.d === e.date) last.items.push(e); else byDay.push({ d: e.date, items: [e] }); });
  const sp = d.entries.filter((e) => e.kind === 'spend'), nSpend = sp.length, spent = s.spend + s.goal_spend;
  const need = sp.filter((e) => !e.from_goal && e.need_want === 'need').reduce((t, e) => t + e.amount, 0);
  const want = sp.filter((e) => !e.from_goal && e.need_want !== 'need').reduce((t, e) => t + e.amount, 0);
  const when = range === 'week' ? '이번 주' : '이번 달';
  /* 분석(돈 흐름 · 필요/원함 · 어디에 썼는지)은 시트로 숨겨요 */
  const detail = () => sheet(() => (
    <><div className="h3">{when} 돈 돌아보기</div><div className="cap mt4">{label}</div>
      <div className="mt16"><MoneyFlow s={s} left={d.left} /></div>
      {kidMe && d.left < 0 && <div className="mt12"><Say img="p_think">쓴 돈이 받은 돈보다 많아요. 받은 용돈을 빠뜨리지 않았는지 지갑을 세어 봐!</Say></div>}
      {need + want > 0 && <div className="lg-nw mt16"><div><span>꼭 필요해서</span><b>{won(need)}원</b></div><div><span>갖고 싶어서</span><b>{won(want)}원</b></div></div>}
      {spend > 0 && <><b className="h3 mt24" style={{ display: 'block' }}>어디에 썼을까?</b>
        <div className="lg-donut mt12"><Donut parts={cats.map((c) => ({ v: c.amount, c: c.c }))} size={124} sw={20}><div><div className="cap">가장 많이</div><b>{cats[0]?.category}</b></div></Donut>
          <div className="lg-leg">{cats.slice(0, 6).map((c) => <div key={c.category}><i style={{ background: c.c }} /><span>{c.category}</span><b>{Math.round(c.amount / spend * 100)}%</b></div>)}</div></div></>}
    </>));
  return (
    <>
      {kidMe && <GiveCards gives={d.gives} />}
      <div className="lg-nav mt12"><button onClick={() => move(-1)} aria-label="이전"><Ico n="back" size={20} /></button>
        <button className="lg-rng" onClick={pickRange}><b>{label}</b><span>{range === 'week' ? '주간' : '월간'} ▾</span></button>
        <button disabled={d.to >= gd} onClick={() => move(1)} aria-label="다음"><Ico n="chev" size={20} /></button></div>
      <div className="lg-hero mt8">
        <i className="gv-o o1" /><i className="gv-o o2" />
        <div className="lg-hero-top"><div><em>{when}{kidMe ? '에 내가' : ` ${d.kid.nickname}${pp(d.kid.nickname, '이', '가')}`} 쓴 돈</em><b><Count n={spent} id={'lgspent' + range} />원</b>
          <small>받은 돈 +{won(s.income)}원, 모은 돈 {won(s.save)}원</small></div><Img n="o_basket" className="bob" /></div>
        <div className="lg-hero-ft">{d.streak > 0 ? <span className="lg-fire"><Img n="r_fire" className="burn" />{d.streak}일 연속으로 기입장을 적었어요</span> : <span className="lg-fire off">{nSpend ? `${nSpend}번 썼어요` : '아직 쓴 돈이 없어요'}</span>}
          <button onClick={detail}>쓴 곳 보기 ›</button></div>
      </div>
      {quick}
      <div className="between mt24"><b className="h3">기록 {list.length}개</b><button className="lg-sort" aria-label="정렬" onClick={async () => { const v = await pickSheet('어떻게 볼까?', LS); if (v) setSort(v); }}><Ico n="sort" size={14} />{sort}</button></div>
      <div className="lg-flt mt12">{LFLT.map(([k, l]) => <button key={k} className={cx(kind === k && 'on')} onClick={() => { haptic(5); setKind(k); }}>{l}<em>{cnt(k)}</em></button>)}</div>
      {flat ? (flat.length ? <div className="card mt12" style={{ padding: '2px 14px' }}>{flat.map((e) => <EntryRow key={e.id} e={e} date onTap={() => entrySheet(e, kidMe)} />)}</div> : null)
      : byDay.length ? byDay.map((g) => (
        <div key={g.d}><div className="lg-day"><b>{md(g.d)} {dw(g.d)}요일</b>{g.d === gd && <span className="chip bl">오늘</span>}<em>{g.items.length}개</em></div>
          <div className="card" style={{ padding: '2px 14px' }}>{g.items.map((e) => <EntryRow key={e.id} e={e} onTap={() => entrySheet(e, kidMe)} />)}</div></div>))
        : null}
      {!list.length && <div className="mt12"><Empty img="p_book">{d.entries.length ? '이 종류의 기록이 없어요' : kidMe ? <>아직 적은 게 없어요<br />오늘 쓴 돈부터 적어 볼까?</> : '이 기간에는 기록이 없어요'}</Empty></div>}
      {!kidMe && <div className="cap center mt16">기록을 누르면 반응을 남길 수 있어요</div>}
    </>
  );
}

/* ── 아이: 기입장 탭 (기입장 · 모으기) ── */
let K_SUB = 'ledger';
function KLedger({ p }) {
  const [sub, setSub] = useState(p.sub || K_SUB);
  useEffect(() => { K_SUB = sub; }, [sub]);
  return (
    <Screen h={<TopBar title="기입장" />} foot={sub === 'ledger' ? <button className="btn big shine" onClick={() => newEntry()}><Ico n="plus" size={18} /> 기입장 적기</button> : null}>
      <div className="pad"><div className="tabs2 lg-sub">{[['ledger', '용돈기입장'], ['moa', '모으기']].map(([k, l]) => <button key={k} className={sub === k ? 'on' : ''} onClick={() => { haptic(5); setSub(k); }}>{l}</button>)}</div></div>
      {sub === 'ledger' ? <div className="pad stg" key="l">
        <LedgerBody quick={<div className="lg-mini mt12"><button className="tap" onClick={() => go('requests')}><Img n="o_mail" />용돈 부탁하기</button><button className="tap" onClick={() => go('diary')}><Img n="o_diary" />주간 일기</button></div>} />
      </div> : <MoaBody key="m" />}
    </Screen>
  );
}

/* ── 용돈 부탁 카드 ── */
const REQ_ST = { pending: ['답 기다리는 중', 'ye'], approved: ['준대요!', 'bl'], adjusted: ['조금 준대요', 'bl'], rejected: ['이번엔 안 된대요', ''], received: ['받았어요', 'bl'], canceled: ['취소했어요', ''] };
const REQ_WHY = ['준비물', '친구 생일 선물', '간식', '책과 공부', '교통비', '모으기에 보태기', '기타'];
const REQ_NO = ['받은 용돈으로 사 보자', '지금 꼭 필요한 건 아닌 것 같아', '같이 모아서 사 보자', '비슷한 게 이미 있어', '조금 더 생각해 보고 다시 얘기하자'];
const REQ_IMG = { 준비물: 'o_pencil', '친구 생일 선물': 'o_box', 간식: 'o_icecream', '책과 공부': 'o_notes', 교통비: 'o_card', '모으기에 보태기': 'o_piggycoin' };
const REQ_EX = { 준비물: '미술 시간에 쓸 물감을 사야 해', '친구 생일 선물': '토요일이 친구 생일이라 선물을 사고 싶어', 간식: '학원 끝나고 먹을 간식이 필요해', '책과 공부': '학교에서 읽으라고 한 책을 사야 해', 교통비: '주말에 도서관 갈 버스비가 필요해', '모으기에 보태기': '자전거 모으기에 조금만 보태 줘' };
const newRequest = run(async () => {
  const me = ME();
  if (!me.members.some((m) => m.role === 'parent')) return confirmBox('먼저 보호자와 연결해요', '가족이 연결되면\n보호자에게 용돈을 부탁할 수 있어요', '가족 연결하러 가기', 'p_family').then((ok) => ok && go('family'));
  const amount = await numpadSheet({ title: '얼마가 필요해?', sub: '보호자에게 부탁할 금액이에요\n돈은 보호자가 직접 줘요', max: 500000, quick: [1000, 3000, 5000], ok: '다음', img: 'o_mail' });
  if (!amount) return;
  if (amount < 100) return toast('100원 이상 적어줘', 'e_sweat');
  const reason = await pickSheet('어디에 쓸 돈이야?', REQ_WHY);
  if (!reason) return;
  const gd = me.family.gameDate;
  const extra = await sheet(({ close }) => {
    const [memo, setMemo] = useState('');
    const [by, setBy] = useState(null);
    return (<><div className="h3">조금 더 알려줄래?</div><div className="cap mt4">안 써도 보낼 수 있어요</div>
      <textarea className="inp mt12" rows={2} maxLength={100} value={memo} placeholder={`예: ${REQ_EX[reason] || '어디에 쓸지 짧게 적어 줘'}`} onChange={(e) => setMemo(e.target.value)} />
      <div className="lg-date mt12"><span>언제까지?</span>{[[gd, '오늘'], [addDays(gd, 1), '내일'], [addDays(gd, 7), '일주일 안에'], [null, '상관없어요']].map(([d, l]) => <button key={l} className={cx('chip', by === d && 'sel')} onClick={() => setBy(d)}>{l}</button>)}</div>
      <div className="lg-card mt16"><span className="tg">용돈 부탁 카드</span><b>{won(amount)}원</b><div>{reason}</div>{memo && <p>{memo}</p>}</div>
      <button className="btn big mt16" onClick={() => close({ memo, by })}>보호자에게 보내기</button></>);
  });
  if (!extra) return;
  const r = await api('/requests', { amount, reason, memo: extra.memo, needBy: extra.by });
  if (r.auto) await celebrate({ img: 'p_heart', kind: 'love', title: `${r.from}${pp(r.from, '이', '가')} 들어줬어요!`, sub: '돈을 받으면\n기입장에 꼭 적어 줘요', btn: '좋아요' });
  else toast('부탁 카드를 보냈어요\n답이 오면 알려줄게요', 'o_mail');
  refresh();
});
export function RequestsBody({ kidId }) {
  const me = useMe(), kidMe = isKid(me);
  const [rs] = useData(() => api('/requests' + (kidMe || !kidId ? '' : '?kid=' + kidId)), [kidId]);
  if (!rs || !me) return <Skel />;
  const cancel = (r) => run(async () => { if (!(await confirmBox('부탁을 취소할까?', '보호자에게 보낸 카드가 사라져요', '취소하기', 'p_think'))) return; await api(`/requests/${r.id}/cancel`, {}); toast('취소했어요', 'o_mail'); refresh(); })();
  const pend = rs.filter((r) => r.status === 'pending'), done = rs.filter((r) => r.status !== 'pending');
  const card = (r) => { const [l, c] = REQ_ST[r.status], amt = r.answer_amount || r.amount; return (
    <div key={r.id} className={cx('rq mt12', r.status)}>
      <div className="rq-top"><Img n={REQ_IMG[r.reason] || 'o_mail'} className="rq-ic" /><div className="grow"><b className="rq-rs">{r.reason}</b><span className="rq-dt">{!kidMe && <>{r.kid_name}, </>}{md(r.date)}에 보냄{r.need_by ? `, ${md(r.need_by)}까지 필요해요` : ''}</span></div><span className={cx('rq-st', c)}>{l}</span></div>
      <div className="rq-amt"><b>{won(amt)}<small>원</small></b>{r.answer_amount && r.answer_amount !== r.amount && <s>{won(r.amount)}원</s>}</div>
      {r.memo && <p className="rq-memo">{r.memo}</p>}
      {(r.status === 'rejected' || (['approved', 'adjusted', 'received'].includes(r.status) && r.reply)) && <div className={cx('rq-ans', r.status === 'rejected' && 'no')}><Img n={r.status === 'rejected' ? 'p_hug' : 'p_heart'} /><div><em>{r.decided_name}의 답</em>{r.status === 'rejected' && <b>{r.reject_reason}</b>}{r.reply && <div>{r.reply}</div>}</div></div>}
      {kidMe && r.status === 'pending' && <button className="rq-x" onClick={() => cancel(r)}>부탁 취소하기</button>}
      {!kidMe && r.status === 'pending' && <button className="btn shine mt12" style={{ width: '100%' }} onClick={() => decide(r)}>답하기</button>}
    </div>); };
  return (
    <>
      {kidMe ? <div className="rq-hero mt12"><i className="gv-o o1" /><i className="gv-o o2" />
        <div className="rq-hero-top"><div><em>용돈 부탁</em><b>용돈이 더<br />필요해?</b></div><Img n="o_mail" className="bob" /></div>
        <div className="rq-steps"><span><i>1</i>얼마</span><span><i>2</i>어디에 쓸지</span><span><i>3</i>보내기</span></div>
        <button className="btn big rq-go" onClick={newRequest}>용돈 부탁하기</button>
        <small>보호자가 읽고 답해 줘요. 돈은 보호자가 직접 줘요</small></div>
        : <div className="mt12"><Say img="p_hug" t="아이가 보낸 용돈 부탁이에요">들어주면 아이 화면에 '받았어? 기입장에 적기' 카드가 떠요. 돈은 직접 건네 주세요.</Say></div>}
      {pend.length > 0 && <><div className="rq-h mt24"><b>답을 기다리는 부탁</b><span>{pend.length}</span></div>{pend.map(card)}</>}
      {done.length > 0 && <><div className="rq-h mt24"><b>지난 부탁</b><span>{done.length}</span></div>{done.map(card)}</>}
      {!rs.length && <div className="mt16"><Empty img="p_letter">{kidMe ? '아직 보낸 부탁이 없어요' : '아직 받은 부탁이 없어요'}</Empty></div>}
    </>
  );
}
const decide = (r) => sheet(({ close }) => {
  const [reply, setReply] = useState('');
  const send = run(async (action, extra = {}) => {
    await api(`/requests/${r.id}/decide`, { action, reply: reply.trim(), ...extra });
    close(); refresh();
    toast(action === 'reject' ? '안 되는 이유를 알려줬어요' : '답했어요. 돈은 직접 건네 주세요\n아이 화면에 기입장 카드가 떠요', action === 'reject' ? 'o_mail' : 'p_heart');
  });
  const adjust = async () => { const v = await numpadSheet({ title: '얼마를 줄까요?', sub: `요청 ${won(r.amount)}원`, max: r.amount, quick: [500, 1000, 3000], initial: Math.floor(r.amount / 2 / 100) * 100 || 100, ok: '이만큼 줄게', img: 'o_money' }); if (v) send('adjust', { amount: v }); };
  const reject = async () => { const reason = await pickSheet('왜 안 되는지 알려 주세요', REQ_NO); if (reason) send('reject', { reason }); };
  return (
    <><div className="lg-card"><span className="tg">{r.kid_name}의 용돈 부탁</span><b>{won(r.amount)}원</b><div>{r.reason}{r.need_by ? `, ${md(r.need_by)}까지 필요해요` : ''}</div>{r.memo && <p>{r.memo}</p>}</div>
      <div className="qbox mt12"><div className="q">아이에게 한마디 (선택)</div><textarea rows={2} maxLength={200} placeholder="이유를 다정하게 알려 주세요" value={reply} onChange={(e) => setReply(e.target.value)} /></div>
      <div className="lg-dec mt12"><button className="btn shine" onClick={() => send('approve')}>들어줄게</button><button className="btn white" onClick={adjust}>조금만</button><button className="btn gray" onClick={reject}>이번엔 안 돼</button></div></>
  );
});
function Requests() {
  const me = useMe();
  const k = me && !isKid(me) ? curKid(me) : null;
  return <Screen h={<Hdr t="용돈 부탁" />}><div className="pad stg"><RequestsBody kidId={k?.id} /></div></Screen>;
}

/* ── 보호자: 용돈 줬어요 기록 ── */
export const giveSheet = run(async () => {
  const k = curKid();
  if (!k) return;
  const v = await numpadSheet({ title: `${k.nickname}에게 준 용돈`, sub: '실제로 건넨 돈을 기록해요\n아이가 기입장에 적을 수 있게 알려줘요', max: 1000000, quick: [1000, 5000, 10000], ok: '다음', img: 'o_money' });
  if (!v) return;
  if (v < 100) return toast('100원 이상 적어 주세요', 'e_sweat');
  const source = await pickSheet('어떤 돈인가요?', ['용돈', '약속 용돈', '심부름 값', '세뱃돈', '선물']);
  if (!source) return;
  await api('/gives', { kidId: k.id, amount: v, source });
  stickerBurst({ x: innerWidth / 2, y: innerHeight / 2 }, ['o_money', 'r_heart', 'r_sparkle'], 7);
  toast(`기록했어요\n${k.nickname}에게 "기입장에 적기" 카드가 떠요`, 'p_heart');
  refresh();
});

export const ledgerPages = {
  k_ledger: { C: KLedger, tab: 'k_ledger' },
  ledger_new: { C: LedgerNew },
  requests: { C: Requests, sub: true },
};
