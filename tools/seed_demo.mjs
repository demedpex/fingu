// 체험용 테스트 계정: 보호자 pingu1 / 아이 pingu2, pingu3 (비밀번호 1234), 이미 가족으로 연결된 상태 + 샘플 데이터
// 실행: node --env-file=.env.local tools/seed_demo.mjs
import { routes } from '../server/api.mjs';
import { pool } from '../server/db.mjs';

const call = async (method, path, uid, body = {}) => {
  const [p, q = ''] = path.split('?');
  for (const r of routes) {
    const m = r.m === method && p.match(r.re);
    if (m) return r.h(uid, body, new URLSearchParams(q), m[1]);
  }
  throw new Error('no route ' + path);
};
const P = (path, uid, body) => call('POST', path, uid, body);
const G = (path, uid) => call('GET', path, uid);

const exists = await pool.query(`SELECT 1 FROM users WHERE login_id IN ('pingu1','pingu2','pingu3')`);
if (exists.rowCount) { console.log('pingu1~3 계정이 이미 있어요'); process.exit(0); }

// 1. 계정 만들기
const mom = (await P('/api/demo/start', null, { role: 'parent', nickname: '핀구엄마', relation: 'mom', loginId: 'pingu1', password: '1234' })).userId;
const kid = (await P('/api/demo/start', null, { role: 'kid', nickname: '꼬마핀구', avatar: 'p_redhat', ageBand: 'elem_high', loginId: 'pingu2', password: '1234' })).userId;

// 2. 가족 연결 (코드 → 요청 → 승인)
const { code } = await P('/api/family/code', mom);
await P('/api/family/join', kid, { code });
const req = (await G('/api/family', mom)).requests[0];
await P(`/api/family/requests/${req.id}`, mom, { approve: true });

// 3. 용돈 계약 (매주 월요일 10,000원) + 아이 서명
await P('/api/contract', mom, { kidId: kid, amount: 10000, cycle: 'weekly', payDow: 1, rules: ['용돈의 30%는 먼저 저축하기', '5,000원 넘는 물건은 하루 고민하기'] });
await P('/api/contract/sign', kid);

// 4. 용돈 + 지난 며칠 소비
await P('/api/allowance', mom, { kidId: kid, amount: 20000, memo: '이번 주 용돈' });
await P('/api/buy', kid, { productId: 7, needWant: 'need' });   // 볼펜 세트
await P('/api/buy', kid, { productId: 1, needWant: 'want' });   // 떡볶이
await P('/api/time', mom, { days: 1 });
await P('/api/buy', kid, { productId: 2, needWant: 'want' });   // 아이스크림
await P('/api/buy', kid, { productId: 9, needWant: 'need' });   // 공책
const pur = await G(`/api/purchases?kid=${kid}`, mom);
const list = Array.isArray(pur) ? pur : pur.items || pur.list || [];
if (list[0]) await P(`/api/purchases/${list[0].id}/react`, mom, { emoji: '👍' });
if (list[2]) await P(`/api/purchases/${list[2].id}/react`, mom, { emoji: '❤️' });

// 5. 모으기: 포켓몬카드 세트 48,000원 (보호자 지원 10,000원)
const g = await P('/api/goals', kid, { name: '포켓몬카드 세트 사기', target: 48000, days: 30, help: 10000, productId: 16, category: '놀이', icon: 'o_card' });
await P(`/api/goals/${g.id}/approve`, mom, { help: 10000 });
await P(`/api/goals/${g.id}/deposit`, kid, { amount: 8000 });
await P(`/api/goals/${g.id}/cheer`, mom, { message: '벌써 이만큼 모았네! 끝까지 응원할게', sticker: 'p_cheer' });

// 6. 퀴즈 몇 개 맞히기
const quiz = await G('/api/quiz', kid);
const ans = await pool.query('SELECT id, answer FROM quizzes WHERE id = ANY($1)', [quiz.slice(0, 3).map((q) => q.id)]);
for (const q of ans.rows) await P(`/api/quiz/${q.id}/answer`, kid, { answer: q.answer, attempt: 1 });

// 7. 핀구탐정: 허락 요청 → 보호자가 허락하고 50,000원 → 사건 1 투자
await P('/api/stock/ask', kid, {});
await P('/api/stock/charge', mom, { kidId: kid, amount: 50000 });
await P('/api/stock/submit', kid, { caseId: 1, companyId: 1, prediction: 'up', qty: 2, reason: '급식 돈까스가 사라져서 치킨너겟이 더 많이 팔릴 것 같아', clues: ['회사', '뉴스'] });

// 8. 소비일기 + 보호자 반응
const d = await P('/api/diary', kid, { mood: 'proud', answers: { q1: '필요한 공책을 먼저 샀어', q2: '간식은 일주일에 두 번만 사볼래' } });
if (d?.id) await P(`/api/diary/${d.id}/react`, mom, { emoji: '❤️', comment: '스스로 계획 세운 게 멋져!' });

// 9. 둘째 아이 pingu3: 보호자가 아이디로 찾아 초대 → 아이가 수락
const kid2 = (await P('/api/demo/start', null, { role: 'kid', nickname: '핀구동생', avatar: 'p_flower', ageBand: 'elem_low', loginId: 'pingu3', password: '1234' })).userId;
const found = await G('/api/family/search?id=pingu3', mom);
await P('/api/family/ask', mom, { userId: found.id });
const inv = (await G('/api/family', kid2)).invites[0];
await P(`/api/family/requests/${inv.id}`, kid2, { approve: true });
await P('/api/allowance', mom, { kidId: kid2, amount: 15000, memo: '첫 용돈' });
await P('/api/buy', kid2, { productId: 13, needWant: 'want' });  // 인형뽑기
await P('/api/buy', kid2, { productId: 4, needWant: 'want' });   // 주스
await P('/api/buy', kid2, { productId: 8, needWant: 'need' });   // 다이어리
const q2 = await G('/api/quiz', kid2);
const a2 = await pool.query('SELECT id, answer FROM quizzes WHERE id = ANY($1)', [q2.slice(0, 1).map((q) => q.id)]);
for (const q of a2.rows) await P(`/api/quiz/${q.id}/answer`, kid2, { answer: q.answer, attempt: 1 });
// 보호자가 처리할 일: 모으기 승인 요청 + 주식 탐정 허락 요청
await P('/api/goals', kid2, { name: '곰인형 사기', target: 12000, days: 14, help: 3000, productId: 12, category: '놀이', icon: 'o_teddy' });
await P('/api/stock/ask', kid2, {});

// 10. 하루 넘겨서 사건 결과 확인 가능하게
await P('/api/time', mom, { days: 1 });

const s = await pool.query(`SELECT u.login_id, u.nickname, u.role, w.balance, u.mock_balance, u.stock_ok FROM users u JOIN wallets w ON w.owner_id = u.id WHERE u.login_id IN ('pingu1','pingu2','pingu3') ORDER BY u.role DESC, u.login_id`);
console.table(s.rows);
await pool.end();
