// 응원 카드: 정해진 디자인 카드 6종 + 직접 쓰는 카드 1종
// DB(cheer_cards.sticker)에는 'c:<키>' 로 저장해요. 예전 카드(p_cheer 등 그림 이름)도 그대로 보여줘요.
import { Img } from './kit';

export const CARDS = [
  { k: 'fire', t: '힘내!\n할 수 있어', m: '포기하지 않고 모으는 모습이 정말 멋져. 끝까지 응원할게!', img: 'p_cheer', bg: 'linear-gradient(160deg,#FFA07A 0%,#FF6A5B 100%)', deco: 'r_fire' },
  { k: 'wow', t: '벌써\n이만큼이나!', m: '조금씩 모은 돈이 벌써 이만큼이야. 우리 아이 정말 대단해!', img: 'p_coinpig', bg: 'linear-gradient(160deg,#6CB6FF 0%,#2F6BFF 100%)', deco: 'o_coin' },
  { k: 'proud', t: '자랑스러운\n우리 아이', m: '꾹 참고 모으는 너를 보면 엄마 아빠는 늘 뿌듯해. 사랑해!', img: 'p_hug', bg: 'linear-gradient(160deg,#FFC2E2 0%,#FF7DB8 100%)', deco: 'r_heart' },
  { k: 'almost', t: '거의\n다 왔어!', m: '조금만 더 힘내면 목표 달성이야. 마지막까지 같이 가자!', img: 'p_flower', bg: 'linear-gradient(160deg,#8FE3B0 0%,#2EB872 100%)', deco: 'o_sprout' },
  { k: 'best', t: '최고야!\n엄지 척', m: '스스로 계획하고 지키는 모습, 진짜 최고야!', img: 'p_thumb', bg: 'linear-gradient(160deg,#CDA8FF 0%,#8B5CF6 100%)', deco: 'r_sparkle' },
  { k: 'party', t: '오늘도\n잘했어', m: '오늘도 약속을 지켰네! 같이 신나게 춤추자!', img: 'p_dance', bg: 'linear-gradient(160deg,#FFE58A 0%,#FFB020 100%)', deco: 'r_medal', dark: 1 },
];
export const CUSTOM = { k: 'custom', t: '직접 쓰기', m: '', img: 'i_letter' };
const LEGACY = { p_cheer: 'fire', p_coinpig: 'wow', p_heart: 'proud', p_flower: 'almost', p_thumb: 'best', p_dance: 'party' };
export const cardKey = (sticker) => { const s = String(sticker || ''); return s.startsWith('c:') ? s.slice(2) : LEGACY[s] || 'fire'; };
export const cardOf = (sticker) => { const k = cardKey(sticker); return k === 'custom' ? CUSTOM : CARDS.find((c) => c.k === k) || CARDS[0]; };

/* 글자 수에 따라 크기 조절: 짧으면 크게, 길면 작게 */
const fit = (t, steps) => { const n = String(t || '').length; for (const [max, px] of steps) if (n <= max) return px; return steps[steps.length - 1][1]; };
const FS_CUSTOM = [[12, 32], [24, 28], [40, 25], [60, 22], [80, 20], [100, 18]];
const FS_MSG = [[12, 26], [24, 23], [40, 21], [60, 19], [100, 17]];

/* 카드 앞면 (작은 크기는 mini) */
export function CardCover({ c, from, mini, msg }) {
  if (c.k === 'custom') return (
    <div className={'chcv custom' + (mini ? ' mini' : '')}>
      <Img n="i_letter" className="cl" />
      <div className="cm" style={mini ? undefined : { fontSize: fit(msg, FS_CUSTOM) }}>{mini ? (msg || '직접\n쓰기') : (msg || '아이에게 하고 싶은 말을\n적어 보세요')}</div>
      {!mini && from && <div className="cf">from. {from}</div>}
    </div>);
  return (
    <div className={'chcv' + (mini ? ' mini' : '') + (c.dark ? ' dark' : '')} style={{ background: c.bg }}>
      <i className="o1" /><i className="o2" /><i className="cdots" />
      {!mini && <Img n={c.deco} className="dc" />}
      {!mini && from && <div className="cf">from. {from}</div>}
      <div className="ct">{c.t}</div>
      <Img n={c.img} className="ci" />
    </div>);
}

/* 카드 전체 (앞면 + 메시지) */
export function CheerCard({ sticker, from, msg }) {
  const c = cardOf(sticker);
  if (c.k === 'custom') return <div className="chcard"><CardCover c={c} from={from} msg={msg} /></div>;
  return (
    <div className="chcard">
      <CardCover c={c} from={from} />
      <div className="chmsg" style={{ fontSize: fit(msg || c.m, FS_MSG) }}>{msg || c.m}</div>
    </div>);
}
