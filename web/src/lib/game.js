// 게임 공통 반응: EXP 획득 · 레벨업
import { sleep } from './core';
import { rel, center, expPop, achieve, peek } from './fx';
import { celebrate } from './ui';

export async function gotExp(r, anchor) {
  const e = r?.exp ?? r;
  if (!e || !e.exp) return;
  const p = anchor ? rel(anchor) : center(0.4);
  expPop({ x: p.x, y: p.y - 20 }, `+${e.exp} EXP`);
  if (e.levelUp) {
    await sleep(700);
    await celebrate({ lv: e.level, kind: 'lv', title: `레벨 업! Lv.${e.level}`, sub: e.unlocked?.length ? `새 아이템이 열렸어요\n${e.unlocked.map((u) => u.name).join(', ')}` : '꾸준히 성장하고 있어요!', btn: '최고야!' });
  } else if (Math.random() < 0.35) peek(['p_thumb', 'p_dance', 'p_shy'][Math.floor(Math.random() * 3)], ['잘했어!', '멋져!', '최고!'][Math.floor(Math.random() * 3)]);
}
export { achieve };
