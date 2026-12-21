// 돈 박물관: 진짜 돈(지금 돈 · 옛날 돈) 사진을 보고 얼마짜리인지, 누가(무엇이) 그려져 있는지 맞히는 게임 + 돈 도감
// 이미지: 한국은행 견본(보기 · SPECIMEN 표시) 이미지, 위키미디어 공용. 인물만 따로 잘라 쓰지 않아요 (화폐도안 이용기준)
import { useState } from 'react';
import { useMe, won, cx, haptic, sleep } from '../lib/core';
import { sheet, closeSheet, hintBox } from '../lib/ui';
import { Img, Hdr, Screen } from '../lib/kit';
import { confetti, shake, stickerBurst, rel } from '../lib/fx';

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

/* 문장마다 줄을 나눠서 읽기 쉽게 */
const Lines = ({ t }) => t.split(/(?<=[.!?])\s+/).map((x, i) => <p key={i}>{x}</p>);

function Bill({ m, big, locked }) {
  return <div className={cx('mz-bill', m.kind, big && 'big', locked && 'lock')}><Img n={'m_' + m.id} />{locked && <b>?</b>}</div>;
}

const detail = (m) => sheet(() => (
  <div className="mz-det">
    <div className="mz-detimg"><Bill m={m} big /></div>
    <div className="mz-tags"><span className={cx('mz-era', m.era)}>{m.era === 'old' ? '옛날 돈' : '지금 돈'}</span><span>{m.year}년{m.era === 'old' ? '에 나왔어요' : '부터 써요'}</span></div>
    <div className="h2 mt8">{label(m)}</div>
    <div className="mz-who"><em>{m.wk === P ? '그려진 사람' : '그려진 그림'}</em><b>{m.who}</b></div>
    <div className="mz-story"><Lines t={m.story} /></div>
    <div className="mz-fun"><Img n="p_think" /><div><em>신기한 점</em><Lines t={m.fun} /></div></div>
  </div>
));

// 첫 오답 힌트
const valueHint = (m) => (m.kind === 'coin' ? "동전에 쓰인 한글을 읽어 봐! '십원', '오십원'처럼 적혀 있어" : m.era === 'old' ? "가운데 '○○원' 글씨나 귀퉁이 숫자를 찾아봐!" : '귀퉁이에 크게 적힌 숫자를 찾아봐! 0이 몇 개인지 세어 봐');
const WHO_HINT = {
  '세종대왕': '한글을 만든 조선의 임금님이에요', '이순신 장군': '거북선으로 바다를 지킨 장군이에요', '퇴계 이황': "호가 '퇴계'인 학자예요. 천 원에 나와요",
  '율곡 이이': '신사임당의 아들이에요. 오천 원에 나와요', '신사임당': '지폐에 처음 나온 여성이에요. 그림을 잘 그렸어요',
  '다보탑': '경주 불국사에 있는 돌탑이에요', '벼 이삭': '쌀이 열리는 식물이에요', '학': '다리와 목이 긴 하얀 새예요', '거북선': '이순신 장군이 타던 거북이 모양 배예요',
};
// 첫 문제(금액) 정답 팝업: 잠깐 보여주고 저절로 닫혀요
function quickPop(ok, title, sub) {
  const p = sheet(() => (
    <div className="center mz-pop"><Img n={ok ? 'p_jump' : 'p_think'} className="pop" /><div className={cx('h2 mt8', ok ? 'grn' : 'org')}>{title}</div><div className="sub mt4">{sub}</div><div className="mz-popn">다음은 그림 문제!</div></div>
  ), { center: true });
  const tm = setTimeout(() => closeSheet(), ok ? 1300 : 1700);
  return p.then(() => clearTimeout(tm));
}
// 두 문제 끝 → 설명 팝업
const explain = (m, ok, first, last) => sheet(({ close }) => (
  <div className="mz-det">
    <div className={cx('mz-res', ok ? 'ok' : 'no')}><Img n={ok ? 'p_jump' : 'p_think'} /><b>{ok ? (first ? '정답이야!' : '힌트 보고 맞혔어!') : '아쉬워! 정답을 알려줄게'}</b></div>
    <div className="mz-wc mt12">
      <div className="mz-wc-top"><div className="grow"><em>{m.wk === P ? '그려진 사람' : '그려진 그림'}</em><b>{m.who}</b><span>{m.year}년에 나온 {label(m)}</span></div><Bill m={m} /></div>
      <div className="mz-wc-st"><Lines t={m.story} /></div>
    </div>
    <div className="mz-fun"><Img n="p_think" /><div><em>신기한 점</em><Lines t={m.fun} /></div></div>
    <button className="btn big mt16" onClick={() => close()}>{last ? '결과 보기' : '다음 돈 보기'}</button>
  </div>
), { lock: true });

export function MoneyGame() {
  const me = useMe();
  const uid = me?.user.id;
  const [book, setBook] = useState(() => (uid ? loadBook(uid) : {}));
  const [g, setG] = useState(null); // { list, i, step: 'v'|'w', miss: [], score, fresh, perfect }
  const [busy, setBusy] = useState(false);
  const [era, setEra] = useState('now');
  if (!me) return <Screen h={<Hdr t="돈 박물관" />} />;
  const got = MONEY.filter((m) => book[m.id]).length;

  const start = () => { haptic(); setG({ list: makeGame(), i: 0, step: 'v', miss: [], score: 0, fresh: 0, perfect: true }); };
  const r = g && g.list[g.i];
  const answer = async (val, e) => {
    if (!g || busy || g.miss.includes(val)) return;
    const m = r.m, isV = g.step === 'v', ok = isV ? val === m.v : val === m.who, first = !g.miss.length, t = e.currentTarget;
    setBusy(true);
    try {
      if (!ok) {
        haptic(30); shake(t);
        // 첫 번째 오답 → 힌트 주고 다시 고르기
        if (first) { setG({ ...g, miss: [val] }); await sleep(350); await hintBox(isV ? valueHint(m) : WHO_HINT[m.who]); return; }
      } else { haptic(10); stickerBurst(rel(t), ['r_sparkle', 'o_coins', 'r_heart'], 6); }
      const gain = ok && first ? 1 : 0, perfect = g.perfect && ok && first;
      setG({ ...g, miss: ok ? g.miss : [...g.miss, val], pick: val });
      await sleep(ok ? 450 : 350);
      if (isV) {
        await quickPop(ok, ok ? (first ? '정답이야!' : '힌트 보고 맞혔어!') : '아쉬워!', `${label(m)}${ok ? '이 맞아' : '였어'}`);
        setG({ ...g, step: 'w', miss: [], pick: null, score: g.score + gain, perfect });
        return;
      }
      // 두 문제 다 끝 → 도감에 넣고 설명 팝업
      const prev = book[m.id], nb = { ...book, [m.id]: prev === 2 || perfect ? 2 : 1 };
      setBook(nb); saveBook(uid, nb);
      const ng = { ...g, score: g.score + gain, fresh: g.fresh + (prev ? 0 : 1), miss: [], pick: null };
      setG(ng);
      await explain(m, ok, first, ng.i + 1 >= ng.list.length);
      if (ng.i + 1 >= ng.list.length) { setG({ ...ng, step: 'end' }); if (ng.score >= ng.list.length * 2 - 3) confetti(80); }
      else setG({ ...ng, i: ng.i + 1, step: 'v', perfect: true });
    } finally { setBusy(false); }
  };

  /* ── 게임 중: 돈 그림은 그대로, 아래 질문만 바뀌어요 ── */
  if (g && g.step !== 'end') {
    const m = r.m, total = g.list.length, isV = g.step === 'v', opts = isV ? r.vo : r.wo, ans = isV ? m.v : m.who;
    const cls = (o) => cx('mz-opt', g.miss.includes(o) && 'no', g.pick === o && o === ans && 'ok', g.pick != null && g.pick !== o && o === ans && 'ok');
    return (
      <Screen h={<Hdr t="돈 박물관" onBack={() => setG(null)} />} bodyCls="mzbg">
        <div className="pad">
          <div className="mz-prog"><div className="mz-dots">{g.list.map((_, k) => <i key={k} className={cx(k < g.i && 'd', k === g.i && 'c')} />)}</div><span className="mz-sc"><Img n="o_star" />{g.score}</span></div>
          <div className="mz-stage mt12" key={g.i}>
            <span className={cx('mz-era', m.era)}>{m.era === 'old' ? '옛날 돈' : '지금 돈'}</span>
            <Bill m={m} big />
            <div className="mz-cap">{g.i + 1} / {total}</div>
          </div>
          <div className="mz-q mt16" key={g.step + g.i}>
            <div className="mz-steps"><i className={cx(isV && 'on')}>1</i><span /><i className={cx(!isV && 'on')}>2</i></div>
            <div className="mz-qt">{isV ? `${m.era === 'old' ? '옛날 돈이에요! ' : ''}얼마짜리 ${unit(m)}일까?` : m.wk === P ? '여기 그려진 분은 누구일까?' : `${unit(m)}에 그려진 건 뭘까?`}</div>
            <div className="mz-opts">{opts.map((o) => <button key={o} className={cls(o)} disabled={busy || g.miss.includes(o)} onClick={(e) => answer(o, e)}>{isV ? won(o) + '원' : o}</button>)}</div>
            {g.miss.length > 0 && g.pick == null && <div className="mz-hint"><span>힌트</span>{isV ? valueHint(m) : WHO_HINT[m.who]}</div>}
          </div>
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
              <span>{s ? `${m.who}, ${m.year}년` : (m.kind === 'coin' ? '동전' : '지폐')}</span>
              {s === 2 && <i className="mz-perfect">완벽</i>}
            </button>
          );
        })}</div>
        <div className="cap center mt16">돈 사진은 한국은행 견본 이미지예요 (출처: 위키미디어 공용)<br />진짜 돈이 아니라는 표시(보기, SPECIMEN)가 들어 있어요</div>
      </div>
    </Screen>
  );
}

export const moneyPages = { money: { C: MoneyGame, sub: true } };
