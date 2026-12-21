// 돈 박물관: 진짜 돈(지금 돈 · 옛날 돈) 사진을 보고 얼마짜리인지, 누가(무엇이) 그려져 있는지 맞히는 게임 + 돈 도감
// 이미지: 한국은행 견본(보기 · SPECIMEN 표시) 이미지, 위키미디어 공용. 인물만 따로 잘라 쓰지 않아요 (화폐도안 이용기준)
import { useState } from 'react';
import { useMe, won, cx, haptic, sleep } from '../lib/core';
import { sheet } from '../lib/ui';
import { Img, Hdr, Screen } from '../lib/kit';
import { confetti, stamp, shake, stickerBurst, rel } from '../lib/fx';

const P = '사람', T = '그림';
export const MONEY = [
  { id: 'n1000', era: 'now', kind: 'note', v: 1000, year: 2007, who: '퇴계 이황', wk: P, story: '조선 시대 학자예요. 평생 책을 읽고 공부했고, 서원(옛날 학교)을 세워 많은 제자를 가르쳤어요.', fun: '뒷면에는 이황 선생님이 공부하던 곳을 그린 옛 그림이 있어요.' },
  { id: 'n5000', era: 'now', kind: 'note', v: 5000, year: 2006, who: '율곡 이이', wk: P, story: '조선 시대 학자예요. 어릴 때부터 공부를 아주 잘해서 과거 시험에서 아홉 번이나 1등을 했대요.', fun: '5만 원에 나오는 신사임당의 아들이에요. 엄마와 아들이 둘 다 돈에 나와요!' },
  { id: 'n10000', era: 'now', kind: 'note', v: 10000, year: 2007, who: '세종대왕', wk: P, story: '조선의 네 번째 임금님이에요. 누구나 글을 쉽게 읽고 쓸 수 있도록 한글(훈민정음)을 만들었어요.', fun: '뒷면에는 하늘의 해와 별을 살펴보던 기구 "혼천의"가 그려져 있어요.' },
  { id: 'n50000', era: 'now', kind: 'note', v: 50000, year: 2009, who: '신사임당', wk: P, story: '조선 시대 화가이자 시인이에요. 풀과 벌레를 살아 있는 것처럼 생생하게 그린 것으로 유명해요.', fun: '우리나라 지폐에 처음 나온 여성이에요. 지금 쓰는 지폐 중 가장 큰 돈이에요.' },
  { id: 'c10', era: 'now', kind: 'coin', v: 10, year: 2006, who: '다보탑', wk: T, story: '경주 불국사에 있는 돌탑이에요. 1,200년도 더 전에 만들어진 아주 오래된 탑이에요.', fun: '2006년에 크기가 확 작아졌어요. 그 전 10원은 훨씬 크고 노란빛이었어요.' },
  { id: 'c50', era: 'now', kind: 'coin', v: 50, year: 1972, who: '벼 이삭', wk: T, story: '벼는 쌀이 열리는 식물이에요. 우리가 매일 먹는 밥이 바로 여기서 나와요.', fun: '곡식을 소중히 여기고 먹을 것이 넉넉하길 바라는 마음이 담겨 있어요.' },
  { id: 'c100', era: 'now', kind: 'coin', v: 100, year: 1970, who: '이순신 장군', wk: P, story: '조선 시대 장군이에요. 거북선을 앞세워 바다에서 나라를 지켰어요.', fun: '동전 옆을 만져 보면 톱니처럼 오돌토돌해요. 다른 동전과 헷갈리지 않게 만든 거예요.' },
  { id: 'c500', era: 'now', kind: 'coin', v: 500, year: 1982, who: '학', wk: T, story: '학은 다리와 목이 긴 하얀 새예요. 옛날부터 오래오래 건강하게 살기를 바라는 뜻이 담긴 새예요.', fun: '지금 쓰는 동전 중에 가장 큰 돈이에요.' },
  { id: 'o100', era: 'old', kind: 'note', v: 100, year: 1965, who: '세종대왕', wk: P, story: '한글을 만든 조선의 임금님이에요. 지금 만 원에도 나오는 분이에요.', fun: '옛날엔 100원도 종이돈이었어요! 지금은 동전으로만 있죠.' },
  { id: 'o500', era: 'old', kind: 'note', v: 500, year: 1973, who: '이순신 장군', wk: P, story: '거북선으로 바다를 지킨 조선의 장군이에요. 지금 100원 동전에도 나와요.', fun: '500원도 원래 종이돈이었어요. 1982년에 500원 동전이 나오면서 사라졌어요.' },
  { id: 'o1000', era: 'old', kind: 'note', v: 1000, year: 1983, who: '퇴계 이황', wk: P, story: '제자를 많이 가르친 조선의 학자예요. 지금 천 원에도 같은 분이 나와요.', fun: '지금 천 원은 파란색인데, 옛날 천 원은 보라색이었어요.' },
  { id: 'o5000', era: 'old', kind: 'note', v: 5000, year: 1983, who: '율곡 이이', wk: P, story: '공부를 아주 잘했던 조선의 학자예요. 지금 오천 원에도 같은 분이 나와요.', fun: '같은 분이지만 지금 오천 원과 얼굴 그림이 조금 달라요. 비교해 봐!' },
  { id: 'o5000a', era: 'old', kind: 'note', v: 5000, year: 1972, who: '율곡 이이', wk: P, story: '우리나라에 처음 나온 오천 원이에요. 여기에도 율곡 이이가 그려져 있어요.', fun: '외국에서 만들어서 율곡 이이가 서양 사람처럼 그려졌다는 이야기가 있어요.' },
  { id: 'o10000', era: 'old', kind: 'note', v: 10000, year: 1983, who: '세종대왕', wk: P, story: '한글을 만든 임금님이에요. 만 원에는 옛날부터 쭉 세종대왕이 나왔어요.', fun: '이 만 원은 지금 만 원보다 크기가 더 컸어요.' },
  { id: 'o10000a', era: 'old', kind: 'note', v: 10000, year: 1973, who: '세종대왕', wk: P, story: '우리나라에 처음 나온 만 원이에요. 처음부터 세종대왕이 그려졌어요.', fun: '그때 만 원은 지금보다 훨씬 큰 돈이었어요. 물건값이 지금보다 쌌거든요.' },
  { id: 'oc10', era: 'old', kind: 'coin', v: 10, year: 1983, who: '다보탑', wk: T, story: '경주 불국사의 돌탑이에요. 10원에는 옛날부터 다보탑이 나왔어요.', fun: '옛날 10원은 지금보다 훨씬 크고 노란빛이었어요.' },
  { id: 'oc5', era: 'old', kind: 'coin', v: 5, year: 1970, who: '거북선', wk: T, story: '이순신 장군이 바다에서 싸울 때 쓴 배예요. 등에 뾰족한 쇠못이 박혀 있어 적이 올라탈 수 없었어요.', fun: '5원짜리 동전도 있었어요! 지금은 거의 볼 수 없어요.' },
];
const PEOPLE = ['세종대왕', '이순신 장군', '퇴계 이황', '율곡 이이', '신사임당'];
const THINGS = ['다보탑', '벼 이삭', '학', '거북선', '무궁화', '첨성대'];
const VALUES = [5, 10, 50, 100, 500, 1000, 5000, 10000, 50000];
const ROUNDS = 8;
const unit = (m) => (m.kind === 'coin' ? '동전' : '지폐');
const label = (m) => `${won(m.v)}원 ${unit(m)}`;

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const pick3 = (pool, ans, n) => shuffle([ans, ...shuffle(pool.filter((x) => x !== ans)).slice(0, n - 1)]);
// 금액 보기는 정답 근처 금액으로 헷갈리게
function valueOpts(v) {
  const i = VALUES.indexOf(v), near = VALUES.filter((x) => x !== v).sort((a, b) => Math.abs(VALUES.indexOf(a) - i) - Math.abs(VALUES.indexOf(b) - i));
  return shuffle([v, ...near.slice(0, 3)]);
}
function makeGame() {
  // 옛날 돈을 3개 이상 섞어요
  const old = shuffle(MONEY.filter((m) => m.era === 'old')).slice(0, 4), now = shuffle(MONEY.filter((m) => m.era === 'now')).slice(0, ROUNDS - 4);
  return shuffle([...old, ...now]).map((m) => ({ m, vo: valueOpts(m.v), wo: pick3(m.wk === P ? PEOPLE : THINGS, m.who, 4) }));
}

const KEY = (uid) => 'fg_money_' + uid;
const loadBook = (uid) => { try { return JSON.parse(localStorage.getItem(KEY(uid))) || {}; } catch { return {}; } };
const saveBook = (uid, b) => localStorage.setItem(KEY(uid), JSON.stringify(b));

function Bill({ m, big, locked }) {
  return <div className={cx('mz-bill', m.kind, big && 'big', locked && 'lock')}><Img n={'m_' + m.id} />{locked && <b>?</b>}</div>;
}

const detail = (m) => sheet(() => (
  <div className="mz-det">
    <div className="mz-detimg"><Bill m={m} big /></div>
    <div className="mz-tags"><span className={cx('mz-era', m.era)}>{m.era === 'old' ? '옛날 돈' : '지금 돈'}</span><span>{m.year}년{m.era === 'old' ? '에 나왔어요' : '부터 써요'}</span></div>
    <div className="h2 mt8">{label(m)}</div>
    <div className="mz-who"><em>{m.wk === P ? '그려진 사람' : '그려진 그림'}</em><b>{m.who}</b></div>
    <p className="mz-story">{m.story}</p>
    <div className="mz-fun"><Img n="p_think" /><div><em>신기한 점</em><p>{m.fun}</p></div></div>
  </div>
));

export function MoneyGame() {
  const me = useMe();
  const uid = me?.user.id;
  const [book, setBook] = useState(() => (uid ? loadBook(uid) : {}));
  const [g, setG] = useState(null); // { list, i, step: 'v'|'w'|'r', pv, pw, score, fresh }
  const [era, setEra] = useState('now');
  if (!me) return <Screen h={<Hdr t="돈 박물관" />} />;
  const got = MONEY.filter((m) => book[m.id]).length;

  const start = () => { haptic(); setG({ list: makeGame(), i: 0, step: 'v', pv: null, pw: null, score: 0, fresh: 0 }); };
  const r = g && g.list[g.i];
  const answer = async (kind, val, e) => {
    if (!g || (kind === 'v' ? g.pv !== null : g.pw !== null)) return;
    const t = e.currentTarget, ok = kind === 'v' ? val === r.m.v : val === r.m.who;
    stamp(ok, 700);
    if (ok) { haptic(10); stickerBurst(rel(t), ['r_sparkle', 'o_coins', 'r_heart'], 6); } else { haptic(30); shake(t); }
    const next = { ...g, score: g.score + (ok ? 1 : 0), [kind === 'v' ? 'pv' : 'pw']: val };
    setG(next);
    await sleep(750);
    if (kind === 'v') { setG({ ...next, step: 'w' }); return; }
    // 다 풀면 도감에 넣어요
    const prev = book[r.m.id], perfect = next.pv === r.m.v && val === r.m.who;
    const nb = { ...book, [r.m.id]: prev === 2 || perfect ? 2 : 1 };
    setBook(nb); saveBook(uid, nb);
    setG({ ...next, step: 'r', fresh: next.fresh + (prev ? 0 : 1) });
  };
  const nextRound = () => {
    haptic();
    if (g.i + 1 >= g.list.length) { setG({ ...g, step: 'end' }); if (g.score >= g.list.length * 2 - 3) confetti(80); return; }
    setG({ ...g, i: g.i + 1, step: 'v', pv: null, pw: null });
    document.querySelector('.pg:not(.hid) .body')?.scrollTo({ top: 0 });
  };

  /* ── 게임 중 ── */
  if (g && g.step !== 'end') {
    const m = r.m, total = g.list.length;
    const vCls = (v) => cx('mz-opt', g.pv !== null && v === m.v && 'ok', g.pv === v && v !== m.v && 'no');
    const wCls = (w) => cx('mz-opt', g.pw !== null && w === m.who && 'ok', g.pw === w && w !== m.who && 'no');
    return (
      <Screen h={<Hdr t="돈 박물관" onBack={() => setG(null)} />} bodyCls="mzbg">
        <div className="pad">
          <div className="mz-prog"><div className="mz-dots">{g.list.map((_, k) => <i key={k} className={cx(k < g.i && 'd', k === g.i && 'c')} />)}</div><span className="mz-sc"><Img n="o_star" />{g.score}</span></div>
          <div className="mz-stage mt12" key={g.i}>
            <span className={cx('mz-era', m.era)}>{m.era === 'old' ? '옛날 돈' : '지금 돈'}</span>
            <Bill m={m} big />
            <div className="mz-cap">{g.i + 1} / {total}</div>
          </div>
          {g.step === 'v' || g.pv !== null ? <div className="mz-q mt16" key={'v' + g.i}>
            <div className="mz-qt">{m.era === 'old' ? '옛날 돈이에요! ' : ''}얼마짜리 {unit(m)}일까?</div>
            <div className="mz-opts">{r.vo.map((v) => <button key={v} className={vCls(v)} disabled={g.pv !== null} onClick={(e) => answer('v', v, e)}>{won(v)}원</button>)}</div>
          </div> : null}
          {(g.step === 'w' || g.step === 'r') && <div className="mz-q mt16" key={'w' + g.i}>
            <div className="mz-qt">{m.wk === P ? '여기 그려진 분은 누구일까?' : `${unit(m)}에 그려진 건 뭘까?`}</div>
            <div className="mz-opts">{r.wo.map((w) => <button key={w} className={wCls(w)} disabled={g.pw !== null} onClick={(e) => answer('w', w, e)}>{w}</button>)}</div>
          </div>}
          {g.step === 'r' && <div className="mz-res mt16">
            <div className="mz-rt"><b>{label(m)}</b><span>{m.year}년</span></div>
            <div className="mz-who"><em>{m.wk === P ? '그려진 사람' : '그려진 그림'}</em><b>{m.who}</b></div>
            <p className="mz-story">{m.story}</p>
            <div className="mz-fun"><Img n="p_think" /><div><em>신기한 점</em><p>{m.fun}</p></div></div>
            <button className="btn big mt16" onClick={nextRound}>{g.i + 1 >= total ? '결과 보기' : '다음 돈 보기'}</button>
          </div>}
        </div>
      </Screen>
    );
  }

  /* ── 결과 ── */
  if (g?.step === 'end') {
    const max = g.list.length * 2, rate = g.score / max;
    const [img, t] = rate >= 0.85 ? ['p_trophy', '돈 박사님이 나타났다!'] : rate >= 0.6 ? ['p_jump', '돈을 꽤 잘 아는걸?'] : ['p_think', '돈 공부를 조금만 더 해 볼까?'];
    return (
      <Screen h={<Hdr t="돈 박물관" onBack={() => setG(null)} />} bodyCls="mzbg">
        <div className="pad">
          <div className="mz-end">
            <Img n={img} className="bob" />
            <div className="h2 mt8">{t}</div>
            <div className="mz-big"><b>{g.score}</b><span>/ {max}개 맞혔어요</span></div>
            {g.fresh > 0 && <div className="mz-new">돈 도감에 새 카드 <b>{g.fresh}장</b>이 생겼어요</div>}
            <div className="mz-row mt16">{g.list.map(({ m }) => <button key={m.id} className="tap" onClick={() => detail(m)}><Bill m={m} /></button>)}</div>
            <div className="cap mt8">카드를 누르면 다시 볼 수 있어요</div>
          </div>
          <div className="btns mt16"><button className="btn gray" onClick={() => setG(null)}>도감 보기</button><button className="btn" onClick={start}>한 번 더!</button></div>
        </div>
      </Screen>
    );
  }

  /* ── 첫 화면: 시작 + 돈 도감 ── */
  const list = MONEY.filter((m) => m.era === era);
  return (
    <Screen h={<Hdr t="돈 박물관" />} bodyCls="mzbg">
      <div className="pad stg">
        <div className="mz-hero">
          <span className="mz-tag">돈 박물관 게임</span>
          <div className="mz-ht">진짜 돈 사진을 보고<br />알아맞혀 봐!</div>
          <div className="mz-hs">얼마짜리일까? 누가 그려져 있을까?<br />옛날 돈도 나와요</div>
          <div className="mz-pile"><Img n="m_o10000a" className="a" /><Img n="m_n50000" className="b" /><Img n="m_c500" className="c" /><Img n="m_oc10" className="d" /></div>
          <button className="btn big mz-go" onClick={start}>게임 시작 <small>{ROUNDS}문제</small></button>
        </div>
        <div className="between mt24"><b className="h3">돈 도감</b><span className="mz-cnt"><b>{got}</b> / {MONEY.length}장</span></div>
        <div className="seg mt8"><button className={cx(era === 'now' && 'on')} onClick={() => setEra('now')}>지금 돈</button><button className={cx(era === 'old' && 'on')} onClick={() => setEra('old')}>옛날 돈</button></div>
        <div className="mz-grid mt12">{list.map((m) => {
          const s = book[m.id];
          return (
            <button key={m.id} className={cx('mz-card tap', !s && 'off')} onClick={() => (s ? detail(m) : sheet(({ close }) => <div className="center"><Img n="p_think" style={{ width: 90 }} /><div className="h3 mt8">아직 모르는 돈이에요</div><div className="cap mt4">게임에서 이 돈을 만나면 도감에 들어와요</div><button className="btn mt16" onClick={() => { close(); start(); }}>게임 하러 가기</button></div>))}>
              <Bill m={m} locked={!s} />
              <b>{s ? label(m) : '???'}</b>
              <span>{s ? `${m.who} · ${m.year}년` : (m.kind === 'coin' ? '동전' : '지폐')}</span>
              {s === 2 && <i className="mz-perfect">완벽</i>}
            </button>
          );
        })}</div>
        <div className="cap center mt16">돈 사진은 한국은행 견본 이미지예요 (출처: 위키미디어 공용)<br />진짜 돈이 아니라는 표시(보기 · SPECIMEN)가 들어 있어요</div>
      </div>
    </Screen>
  );
}

export const moneyPages = { money: { C: MoneyGame, sub: true } };
