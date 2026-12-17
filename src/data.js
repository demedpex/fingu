/* ───────── Assets ───────── */
const ASSETS = window.__ASSETS__ || {};
const A = n => ASSETS[n] || ('../assets/' + n + (n.startsWith('bg_') ? '.jpg' : '.webp'));
const I = (n, cls = '', st = '') => `<img src="${A(n)}" class="${cls}" style="${st}" alt="">`;
const won = n => (n < 0 ? '-' : '') + Math.abs(n).toLocaleString('ko-KR');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ───────── Static data ───────── */
const KID = { name: '민준', lv: 12, title: '꾸준한 저축왕' };

const FRIENDS = [
  { n: '김태현', lv: 8, p: 'p_sun', bg: '#FFE8E0' },
  { n: '이건후', lv: 15, p: 'p_redhat', bg: '#E6F0FF' },
  { n: '김유진', lv: 11, p: 'p_flower', bg: '#FFEAFE' },
  { n: '장지유', lv: 3, p: 'p_plain', bg: '#FFF8C8' },
];

const TX = [
  { d: '5월 16일 (금)', items: [
    { n: 'CU 은평점', t: '12:50', a: -1400, c: '편의점', i: 'o_cu' },
    { n: '마라하오 가산점', t: '17:20', a: -18000, c: '간식', i: 'o_mala' } ] },
  { d: '5월 14일 (수)', items: [
    { n: '아트박스 신도림점', t: '15:10', a: -8000, c: '문구점', i: 'o_pencil' } ] },
  { d: '5월 12일 (월)', items: [
    { n: '엄마 용돈', t: '09:00', a: 40000, c: '용돈', i: 'o_money' } ] },
];

/* 소비일기 – 5월 셋째 주 */
const WEEK = [
  { d: '월', items: [{ n: '코인노래방', a: 4000, c: '놀이' }] },
  { d: '화', items: [{ n: '떡볶이', a: 4500, c: '간식' }] },
  { d: '수', items: [{ n: '모나미 볼펜', a: 2000, c: '문구점' }] },
  { d: '목', items: [] },
  { d: '금', items: [{ n: 'CU 삼각김밥', a: 2400, c: '편의점' }, { n: '마라탕', a: 6300, c: '간식' }] },
  { d: '토', items: [] },
  { d: '일', items: [] },
];
const CATC = { 놀이: '#BA67EC', 간식: '#FF7A5A', 문구점: '#348BFF', 편의점: '#52C17F' };

const GOALS0 = [
  { id: 1, who: 'parent', cat: '게임', i: 'o_gamepad', bg: '#E6F0FF', name: '닌텐도 구매', st: 'ing', cur: 300000, goal: 360000, help: 100000, from: '6/1', to: '6/30', dday: 12, msg: '용돈 받으면 꼭 넣자! 거의 다 왔어!' },
  { id: 2, who: 'parent', cat: '반려동물', i: 'o_paw', bg: '#FFF3D6', name: '순돌이 옷이랑 간식', st: 'ing', cur: 22000, goal: 30000, help: 0, from: '5/20', to: '6/20', dday: 5, msg: '순돌이가 기다리고 있어!' },
  { id: 3, who: 'friend', cat: '음식', i: 'o_mala', bg: '#FFE8E0', name: '마라탕+꿔바로우', st: 'ready', cur: 0, goal: 20000, help: 0, from: '6/10', to: '6/24', dday: 0, msg: '친구들이 모두 들어오면 시작돼요' },
  { id: 4, who: 'parent', cat: '여행', i: 'o_plane', bg: '#E5F7EC', name: '제주도 여행', st: 'ok', cur: 400000, goal: 400000, help: 200000, from: '3/1', to: '4/30' },
  { id: 5, who: 'friend', cat: '여행', i: 'o_globe', bg: '#F3E8FC', name: '롯데월드 가기', st: 'fail', cur: 31000, goal: 50000, help: 0, from: '4/1', to: '4/30' },
];
const ST = { ing: ['진행중', 'bl'], ready: ['시작 전', ''], ok: ['성공', 'ye'], fail: ['실패', ''], wait: ['승인 대기', 'ol'] };

const CATS = [
  ['게임', 'o_gamepad'], ['여행', 'o_plane'], ['음식', 'o_burger'], ['운동', 'o_cone'],
  ['반려동물', 'o_paw'], ['패션', 'o_shirt'], ['문구', 'o_pencil'], ['기타', 'o_box'],
];

const ROOMS = [
  { n: '닌텐도 구매', i: 'o_gamepad', amt: 360000, mem: 2, max: 10, per: '30일', host: '김지아' },
  { n: '포켓몬카드 세트', i: 'o_card', amt: 48000, mem: 4, max: 6, per: '14일', host: '이수호' },
  { n: '엽떡 세트', i: 'o_hot', amt: 24000, mem: 3, max: 4, per: '7일', host: '박선영' },
];

const MEMBERS = [
  { n: '나', p: 'p_main', bg: '#E6F0FF', pct: 83 },
  { n: '김지아', p: 'p_flower', bg: '#FFEAFE', pct: 47 },
  { n: '이수호', p: 'p_redhat', bg: '#FFE8E0', pct: 50 },
  { n: '박선영', p: 'p_sun', bg: '#FFF8C8', pct: 90 },
  { n: '최한결', p: 'p_plain', bg: '#E5F7EC', pct: 24 },
];

const FISH = [
  { k: '기뻤어', i: 'f_happy' }, { k: '걱정됐어', i: 'f_worried' },
  { k: '뿌듯했어', i: 'f_proud' }, { k: '그냥 그랬어', i: 'f_meh' },
];
const REFLECT_Q = [
  '모으기를 하는 동안\n기분이 어땠어?',
  '돈을 모으면서\n가장 힘들었던 순간은?',
  '다음 모으기는\n어떻게 하고 싶어?',
];
const REFLECT_OPTS = [
  null,
  ['사고 싶은 게 생겼을 때', '친구들이 놀자고 할 때', '용돈이 늦게 들어왔을 때', '힘든 순간은 없었어'],
  ['목표 금액을 조금 낮출래', '기간을 더 길게 할래', '친구랑 같이 할래', '지금처럼 할래'],
];

const STICKERS = [
  { t: '천천히 해도\n괜찮아', c: '#348BFF', p: 'p_hug' },
  { t: '멋지다\n우리 아이!', c: '#FF7A5A', p: 'p_cheer' },
  { t: '조금만 더\n힘내자!', c: '#52C17F', p: 'p_coin_run' },
  { t: '항상\n응원해', c: '#BA67EC', p: 'p_heart' },
];

/* 퀴즈판 */
const QZ = [
  { cat: '저축과 목표', i: 'o_piggy', c: '#52C17F', ty: 'ox', q: '저축은 쓰고 남은 돈으로만\n하는 거다', a: 'X', ex: '먼저 저축할 돈을 떼어두고 남은 돈으로 쓰는 게 훨씬 잘 모여!' },
  { cat: '돈의 역사', i: 'o_coin', c: '#FFB21A', ty: 'mc', q: '돈이 생기기 전,\n사람들은 어떻게 물건을 바꿨을까?', o: ['물물교환', '카드 결제'], a: 0, ex: '쌀과 소금처럼 물건끼리 바꾸는 걸 물물교환이라고 해!' },
  { cat: '소비와 지출', i: 'o_bag', c: '#FF7A5A', ty: 'mc', q: '꼭 필요해서 사는 것은\n무엇일까?', o: ['필요(Needs)', '욕구(Wants)'], a: 0, ex: '없으면 곤란한 건 "필요", 있으면 좋은 건 "욕구"야.' },
  { cat: '투자와 주식', i: 'o_chart', c: '#348BFF', ty: 'ox', q: '리스크가 높은 투자는\n수익도 클 수 있다', a: 'O', ex: '위험이 큰 만큼 수익도 클 수 있지만, 잃을 수도 있어!' },
  { cat: '금융 사기', i: 'o_siren', c: '#F25555', ty: 'ox', q: '모르는 사람이 보낸 링크로\n용돈을 보내도 괜찮다', a: 'X', ex: '모르는 링크는 절대 누르지 말고 부모님께 먼저 알려줘!' },
  { cat: '광고의 비밀', i: 'o_teddy', c: '#BA67EC', ty: 'mc', q: '"오늘만 50% 할인!"\n광고가 노리는 건?', o: ['급하게 사게 만들기', '정확한 정보 알려주기'], a: 0, ex: '"오늘만"이라는 말은 서두르게 만드는 광고 전략이야.' },
  { cat: '신용과 빚', i: 'o_card', c: '#06194D', ty: 'ox', q: '신용카드로 산 물건은\n공짜다', a: 'X', ex: '신용카드는 나중에 갚아야 하는 돈이야. 공짜가 아니야!' },
  { cat: 'BONUS', i: 'o_star', c: '#FFA6FF', ty: 'text', q: '용돈 10,000원이 생기면\n어떻게 나눠 쓸지 적어봐!', ex: '정답은 없어! 나만의 계획을 세운 것 자체가 멋져.' },
];
const HOMEQ = [
  { c: '#52C17F', exp: 30, t: '물건의 가치', d: '같은 물건이라도 사람마다\n가치가 다르게 느껴질 수 있어.\n어떤 기준으로 고를까?', i: 'o_basket', q: 2 },
  { c: '#BA67EC', exp: 50, t: '광고의 비밀', d: '광고 속 숨은 전략을\n찾아낼 수 있을까?', i: 'o_star', q: 5 },
  { c: '#FF7A5A', exp: 80, t: '돈의 역사', d: '돈은 언제부터\n지금 모습이 됐을까?', i: 'o_coins', q: 1 },
];

/* 주식 – 핀구탐정 */
const CLUES = [
  { lv: 1, t: '회사', i: 'o_factory', d: '물건이나 서비스를 만들어 팔고 돈을 버는 곳이야.' },
  { lv: 2, t: '대체재', i: 'o_subst', d: '서로 바꿔 쓸 수 있는 물건이야. 돈까스가 없으면 치킨너겟을 고르는 것처럼!' },
  { lv: 3, t: '인플레이션', i: 'o_coinup', d: '물건 값이 전체적으로 계속 오르는 현상이야.' },
  { lv: 4, t: '이윤', i: 'o_moneybag', d: '번 돈에서 쓴 돈을 빼고 남은 돈이야.' },
];
const CO = {
  mom: { n: '맘푸드', i: 'o_momfood', sec: '식품', price: 12000, fin: 'A', grow: '높음', avg: '11,200', d: '치킨너겟을 만드는 급식 회사예요. 요즘 주문이 크게 늘고 있어요.', up: 20 },
  juice: { n: '건강주스', i: 'o_juice', sec: '음료', price: 8000, fin: 'B', grow: '보통', avg: '8,300', d: '과일 주스를 만드는 회사예요. 판매량이 꾸준해요.', up: -3 },
};
const STQ = [
  { ty: 'cho', q: '주식은 회사의 OO을\n나눈 거래예요', hint: 'ㅈㄱ', a: '자격', alt: ['지갑', '자격', '주권'] },
  { ty: 'ox', q: '리스크가 높은 투자는\n수익도 클 수 있다', a: 'O' },
  { ty: 'mc', q: '아이스크림이 5개 남았는데\n사고 싶은 친구가 10명이면\n가격은 어떻게 될까?', o: ['오른다', '내린다', '그대로다', '모른다'], a: 0 },
];

/* 리포트 */
const EXPERT = {
  소비: { x: 'x_kim', who: '심리학 박사 김지연', h: '흥미 있는 곳엔\n아낌없이 써요!', s: '게임 콘텐츠 소비 상위 10%', tags: ['#내재동기형 소비', '#흥미러'],
    b: '이번 달 민준이는 게임/콘텐츠 영역에 소비가 집중되었습니다. 이는 개인의 몰입 관심사에 따라 자원을 배분하는 내재동기형 소비의 전형적 패턴입니다.\n\n흥미 기반 소비는 자율성과 연결되며 자기 결정력을 키우는 기회가 될 수 있으나, 가치 판단 기준이 약할 경우 소비 과잉으로 이어질 수 있어 ‘왜 이걸 선택했는지’ 되묻는 대화가 필요합니다.' },
  퀴즈: { x: 'x_lee', who: '데이터 분석가 이다연', h: '기초 개념에\n강한 똑똑한 개념러!', s: '정확한 개념 파악과 꾸준한 학습', tags: ['#정답률 92%', '#핵심 키워드 완전 정복'],
    b: '이번 달 민준이는 개념을 정확히 구조화해 이해하고, 반복 학습을 통해 안정적인 기억을 형성하는 개념이 탄탄한 학습자입니다.\n\n정답률 90% 이상 유지, 오답 복습률 높음 등은 성취 동기와 완벽 지향 성향을 보여줍니다. 스스로 학습 진도를 조절할 수 있어 심화 주제 학습에도 잘 적응할 수 있을 것으로 보입니다.' },
  주식: { x: 'x_jung', who: '경제 전문가 정재민', h: '새 기회를 놓치지\n않는 민감형 투자자!', s: '빠른 판단력과 과감한 도전 정신', tags: ['+12% 수익', '#고위험 고수익 투자'],
    b: '이번 달 민준이는 짧은 시간 안에 판단하고 행동하는 능력이 뛰어났습니다. 뉴스나 주변 자극에 빠르게 반응해 기회를 포착하는 성향이 있으며, 이런 성향은 고위험 고수익 투자에 매력을 느끼는 유형입니다.\n\n다만, 충동적 결정 가능성도 있으므로 의사결정 전 기준점을 만드는 훈련이 필요한 것으로 보입니다.' },
  모으기: { x: 'x_kim', who: '심리학 박사 김지연', h: '목표를 지키는\n꾸준한 저축가!', s: '불필요한 지출 없이 차곡차곡 모았어요.', tags: ['#목표 저축액 3,000원 달성!'],
    b: '목표 금액 설정 후 이를 꾸준히 지키는 모습은 민준이가 지연 만족에 대한 인내력을 갖고 있다는 것을 보여줍니다.\n\n이는 소비 자극을 견디는 자기조절력과 연결되며, 장기 저축 습관 형성의 기반이 됩니다. 또래보다 저축 유지 기간이 길고, 목표 금액을 분할 달성하는 점도 인상적입니다.' },
};
const GUIDE = [
  { k: '칭찬 포인트', c: '#348BFF', t: '"빠른 판단력이 정말 대단하구나! 투자에서 타이밍이 중요한데 잘했어!"' },
  { k: '대화 확장', c: '#52C17F', t: '우리 아이가 선택한 회사가 왜 올랐는지 같이 이야기해볼까요?' },
  { k: '투자 대화', c: '#FF7A5A', t: '“수익보다 중요한 게 뭘까?” 같이 이야기 나눠보세요.' },
  { k: '가치관 대화', c: '#BA67EC', t: '트렌드 반응이 빠르지만, 분석형 사고를 더 길러도 좋아요. 다음엔 투자 이유를 말로 설명해보는 미션도 도전해보세요!' },
];

/* ───────── State ───────── */

const DEF = () => ({
  mode: 'kid',
  exp: 580, expMax: 2000,
  allowance: 100000,
  diaries: { spend: 2, save: 2, invest: 3 },
  diaryTut: false, diaryDone: [],
  moaTut: false, pmoaTut: false,
  goals: JSON.parse(JSON.stringify(GOALS0)),
  reqs: [{ gid: 1, n: '닌텐도 구매', amt: 360000, help: 100000, from: '6/1', to: '6/30', st: 'wait' }],
  cheer: null, cheerRead: false,
  reflect: null,
  quizDone: [], quizLog: [],
  contract: { amt: 20000, cycle: '매주', day: '월요일', rules: ['용돈의 30%는 먼저 저축하기', '5,000원 넘는 물건은 하루 고민하기'], signed: false },
  st: { onb: false, day: 0, clues: [], qz: [], m1: false, pick: null, qty: 1, m2: false, note: '', why: '', mood: null, seen: false, asset: 100010, bonus: false },
  paid: false,
});
/* 화면설계 단계: 목업 데이터만 사용 (DB/저장은 개발 단계에서 연결) */
const S = DEF();
const lvInfo = () => ({ lv: KID.lv + Math.floor(S.exp / S.expMax), exp: S.exp % S.expMax });
