// 게임 공통 반응: 경험치 획득 · 레벨업
import { sleep } from './core';
import { rel, center, expPop, achieve, peek } from './fx';
import { celebrate } from './ui';

export async function gotExp(r, anchor) {
  const e = r?.exp ?? r;
  if (!e || !e.exp) return;
  const p = anchor ? rel(anchor) : center(0.4);
  expPop({ x: p.x, y: p.y - 20 }, `경험치 +${e.exp}`);
  if (e.levelUp) {
    await sleep(700);
    await celebrate({ lv: e.level, kind: 'lv', title: `레벨 업! Lv.${e.level}이 됐어요`, sub: [e.unlocked?.length ? `선물로 새 아이템을 받았어요!\n${e.unlocked.map((u) => u.name).join(', ')}\n캐릭터 꾸미기에서 입어 봐요` : '', e.cases?.length ? `새 사건이 열렸어요!\n${e.cases.map((c) => c.title).join(', ')}\n주식 탭 사건 수첩에서 풀어 봐요` : ''].filter(Boolean).join('\n\n') || '경험치를 계속 모으면 새 아이템을 받을 수 있어요!', btn: '최고야!' });
  } else if (Math.random() < 0.35) peek(['p_thumb', 'p_dance', 'p_shy'][Math.floor(Math.random() * 3)], ['잘했어!', '멋져!', '최고!'][Math.floor(Math.random() * 3)]);
}
export { achieve };
