const SRC = { after: ['개선후', 'after'], before: ['개선전', 'before'], merge: ['병합', 'new'], new: ['신규 보완', ''] };
const badge = k => `<span class="badge ${SRC[k][1]}">${SRC[k][0]}</span>`;

const MERGE = [
  ['홈', '레벨·용돈 위주 단순 홈', '미작성 일기 알림 · 퀴즈 카드 스택 · 일기 3종 · 친구 레벨', '개선후'],
  ['소비 내역 / 주간 리포트', '돈 기록 · 핀구 코멘트 · 주간 절약 리포트 · 소비 차트', '—', '개선전'],
  ['일기 (소비/저축/투자)', '단일 회고 화면', '튜토리얼 · 3종 탭 · 4단계 작성(도넛·일자별·추천답변·기분)', '개선후'],
  ['모으기 튜토리얼', '—', '4장 슬라이드 (아이/부모 각각)', '개선후'],
  ['모으기 홈·생성·친구방·상세·결과', '전체 플로우 (누구와→카테고리→금액→도움→기간→확인, 친구방, 초대, 현황)', '—', '개선전'],
  ['모으기 돌아보기', '텍스트 이모지 감정', 'A/B 테스트 → B안 물고기 감정 채택', '개선후'],
  ['부모 응원 카드', '—', '스티커 카드 + 100자 메시지, 아이는 카드 뒤집어 확인', '개선후'],
  ['주식', '일반 주식 체험 (회사정보·사기/팔기·투자 리포트)', '핀구탐정 세계관 · 스텝 가이드 · 사건/단서/퀴즈 · 탐정노트 · 다음날 결과', '개선후 + 개선전 회사정보·매매·리포트 보완'],
  ['퀴즈', '퀴즈판 · OX/객관식/서술형 · 복습', '게임형 톤 (헤더 컬러, 네오브루탈 선택지)', '병합'],
  ['프리미엄 레포트', '성장 지도(빙산) · 성장 키워드 · 핀구의 한마디', '핵심 인사이트 · 전문가 피드백 · 소비/퀴즈 분석 · 대화 가이드', '개선후 + 개선전 성장 지도'],
  ['용돈 계약 · 더보기 · 부모 홈', '버튼만 존재', '—', '신규 보완 (진입점 화면 설계)'],
  ['가입 · 지갑 · 마켓 · 알림 · 시간 여행', '—', '—', '신규 보완 (체험판 각색)'],
];

/* 고객 유저플로우: 'ID'=화면(클릭 시 열림) · '?질문|분기'=판단 · '!이벤트'=시스템 · '⏱..'=시간 여행 · '>역할'=역할 전환 */
const FLOWS = [
  ['F0', '체험 시작 (회원가입 대체)', '가입·인증 없이 1분 안에 홈까지', ['E-ONB-01', '?저장된 체험 데이터 있음?|예 → 바로 홈', 'E-ONB-02', 'E-ONB-03', '?아이 / 부모?|부모 → E-ONB-06', 'E-ONB-04', 'E-FAM-01', '?연결 방법?|코드 입력 / 코드 만들기 → F0-1', 'E-ONB-05', '!핀머니 100,000 지급', 'K-HOM-01', '?첫 방문?|예 → 빈 상태 K-HOM-04 · K-MOA-23 → 마켓·새 모으기 유도']],
  ['F0-1', '가족 연결 (부모 · 아이 각자 가입)', '먼저 가입한 쪽이 코드 발급 → 나중 쪽이 입력 → 보호자 승인으로 확정', ['>부모', 'E-ONB-06', 'E-FAM-01', 'E-FAM-02', '!카카오톡 · 링크로 코드 공유', '>아이', 'E-ONB-04', 'E-FAM-01', 'E-FAM-03', '?코드 유효?|아니오 → 오류 안내 · 재입력', 'E-FAM-04', '>부모', 'E-FAM-05', '?승인?|거절 → 아이에게 재요청 안내', 'E-FAM-06', '!양쪽 홈 진입 · 연결 보상', 'P-MOR-04']],
  ['F1', '선불 돈 흐름 (충전 → 용돈 → 소비)', '실제 계좌·카드 대신 가상 계좌/핀구카드/마켓으로 소비 데이터 생성', ['>부모', 'P-WAL-01', '!가상 계좌 충전', 'P-WAL-02', '>아이', 'E-SYS-03', 'K-WAL-01', 'K-WAL-02', 'K-WAL-03', '?잔액 충분?|아니오 → K-WAL-05 → 모으기 시작 (K-MOA-06)', 'K-WAL-04', 'K-HOM-02', '>부모', 'P-WAL-03']],
  ['F2', '용돈 계약', '계약 → 정기 용돈 자동 지급', ['K-HOM-03', '>부모', 'P-CON-01', '?서명?|수정 제안 → P-CON-02 → K-CON-01 → 수락 시 체결', '!정기 용돈 설정', '⏱ 일주일 넘기기', 'E-SYS-04', 'K-WAL-01']],
  ['F3', '소비일기', '쌓인 소비 데이터로 주 1회 회고', ['⏱ 일주일 넘기기', 'E-SYS-04', 'K-HOM-01', 'K-DIA-01', 'K-DIA-02', 'K-DIA-03', 'K-DIA-04', 'K-DIA-05', 'K-DIA-06', '>부모', 'P-DIA-01', '>아이', 'K-DIA-10', '!+exp', '?레벨 도달?|아니오 → 홈', 'E-SYS-02']],
  ['F4', '저축 · 투자일기', '모으기/탐정 기록을 불러와 회고', ['K-DIA-01', '?일기 종류?|투자 → K-DIA-08', 'K-DIA-07', 'K-DIA-06', 'K-DIA-09', 'K-DIA-10']],
  ['F5', '모으기 – 부모님', '요청 → 승인/반려 → 진행', ['K-MOA-05', 'K-MOA-06', 'K-MOA-07', 'K-MOA-08', 'K-MOA-09', 'K-MOA-10', 'K-MOA-11', 'K-MOA-12', '>부모', 'P-MOA-06', '?승인?|반려 → P-MOA-09 → K-MOA-22 → 수정 재요청', '!지원금 입금', '>아이', 'K-MOA-15']],
  ['F6', '모으기 – 친구', '방 만들기 / 참여하기', ['K-MOA-05', '?방 만들기 / 참여?|참여 → K-MOA-13 → K-MOA-21', 'K-MOA-06', 'K-MOA-07', 'K-MOA-08', 'K-MOA-10', 'K-MOA-11', 'K-MOA-14', '!체험용 친구 자동 입장', 'K-MOA-15']],
  ['F7', '모으기 진행 → 결과 → 돌아보기', '시간 여행으로 D-day까지 빠르게', ['K-MOA-15', 'K-MOA-19', 'K-MOA-20', '?계속 모을까?|연장 / 그만두기 → K-MOA-24', '⏱ 월말로 이동', '?목표 달성?|실패 / 건너뜀 → 결과 카드', 'K-MOA-16', 'K-MOA-25', 'K-MOA-17', '>부모', 'P-MOA-08']],
  ['F8', '응원 카드', '부모 → 아이 정서적 연결', ['>부모', 'P-MOA-05', 'P-MOA-07', '>아이', 'E-SYS-03', 'K-MOA-05', 'K-MOA-18']],
  ['F9', '핀구탐정 (주식)', '사건 → 단서 → 회사 선택 → 다음 날 결과', ['K-STK-01', 'K-STK-02', 'K-STK-03', 'K-STK-04', 'K-STK-05', '?정답?|오답 → 힌트 후 재도전', 'K-STK-06', 'K-STK-07', 'K-STK-08', 'K-STK-09', '⏱ 하루 넘기기', '?추리 성공?|실패 → K-STK-12', 'K-STK-10', 'K-DIA-08', 'K-STK-11']],
  ['F10', '퀴즈판', '보드게임처럼 한 칸씩', ['K-QIZ-01', '?문제 유형|OX / 객관식 / 서술형', 'K-QIZ-02', '?정답?|오답 → K-QIZ-07 → 복습 담기', 'K-QIZ-05', 'K-QIZ-01', 'K-QIZ-06']],
  ['F11', '프리미엄 레포트', '월말 데이터 → 부모 대화', ['⏱ 월말로 이동', '!레포트 도착 알림', '>부모', 'P-HOM-01', 'P-RPT-01', '?첫 달?|아니오 → P-RPT-08 (체험 결제)', 'P-RPT-02', 'P-RPT-03', 'P-RPT-04', 'P-RPT-05', 'P-RPT-06', 'P-RPT-07']],
  ['F12', '성장 루프', '모든 미션 → exp → 레벨 → 보상', ['!일기·퀴즈·탐정·모으기 완료', '!+exp', '?레벨 도달?|아니오 → 다음 미션', 'E-SYS-02', 'K-MOR-02', '!홈 레벨 카드 · 친구 레벨에 반영']],
  ['F14', '친구', '레벨만 공개 · 돈은 비공개', ['K-HOM-01', 'K-FRD-01', 'K-FRD-02', '!보호자에게 친구 추가 알림', 'K-FRD-01', 'K-MOA-14']],
  ['F15', '매일 루프 (오늘의 미션)', '매일 들어올 이유 만들기', ['⏱ 하루 넘기기', 'K-HOM-05', '?미션 3개 완료?|아니오 → 하러 가기', '!+exp · 출석 도장', '?7일 출석?|예 → 주간 보상']],
  ['F16', '체험 가이드 투어', '체험판의 처음과 끝', ['E-ONB-05', 'E-SYS-08', '!미션마다 해당 화면으로 이동', '>부모', '!부모 미션 수행', '?10개 완료?|아니오 → 체험 미션 계속', 'E-SYS-09', '?다시?|예 → E-SYS-06']],
  ['F13', '체험 관리', '역할 전환 · 초기화 · 부모 관리', ['E-SYS-07', '?무엇을?|초기화 → E-SYS-06 → E-ONB-01', 'E-SYS-05', '>부모', 'P-MOR-01', 'P-MOR-02', 'P-MOR-03']],
];

const COVER = [
  ['회원가입 / 로그인', '없음', 'gap', '체험판: 역할 선택 + 프로필(닉네임·캐릭터)로 대체', 'E-ONB-01~05'],
  ['가족 연결 (각자 가입 후)', '없음', 'gap', '부모 프로필 · 가족 코드/QR 발급 · 코드 입력 · 보호자 승인 · 완료 · 가족 관리 (체험용 자동 연결은 옵션으로 유지)', 'E-ONB-06, E-FAM-01~06, P-MOR-04'],
  ['계좌 · 선불 충전', '없음', 'gap', '부모 가상 계좌 충전', 'P-WAL-01'],
  ['용돈 보내기', '진입 버튼만 존재', 'part', '금액 · 메시지 · 정기 지급', 'P-WAL-02'],
  ['아이 지갑 / 결제', '소비 내역만 존재', 'part', '핀구카드 + 핀구 마켓(소비 데이터 생성)', 'K-WAL-01~04'],
  ['용돈 계약 서명', '아이 작성만 존재', 'part', '부모 서명 / 수정 제안', 'P-CON-01'],
  ['부모의 아이 소비 열람', '없음', 'gap', '필요/갖고싶어 태그 + 리액션', 'P-WAL-03'],
  ['저축 · 투자일기', '탭만 존재', 'part', '작성 화면', 'K-DIA-07, K-DIA-08'],
  ['모으기 돈 넣기 / 기록', '버튼·탭만 존재', 'part', '돈 넣기 시트 · 기록 타임라인', 'K-MOA-19, K-MOA-20'],
  ['친구방 참여 / 반려 흐름', '없음', 'gap', '참여 확인 · 반려 사유 · 재요청', 'K-MOA-21, K-MOA-22, P-MOA-09'],
  ['실패 상태 (주식 하락 · 퀴즈 오답)', '성공 화면만 존재', 'part', '실패도 학습 포인트로', 'K-STK-12, K-QIZ-07'],
  ['알림 · 레벨업 · 꾸미기', '없음', 'gap', '알림함 · 레벨업 팝업 · 보상 아이템 장착', 'E-SYS-02, E-SYS-03, K-MOR-02'],
  ['빈 상태 (첫 체험 직후)', '없음', 'gap', '소비 내역 · 모으기 빈 화면 + 첫 행동 유도', 'K-HOM-04, K-MOA-23'],
  ['잔액 부족', '없음', 'gap', '결제 불가 → 모으기로 연결', 'K-WAL-05'],
  ['지난 일기 다시 보기', '없음', 'gap', '일기장 목록 · 읽기 전용 상세 · 부모 리액션', 'K-DIA-09, K-DIA-10'],
  ['계약 수정 제안', '버튼만 존재', 'part', '변경 항목 하이라이트 + 이유', 'P-CON-02'],
  ['자녀 관리 · 구독 관리', 'IA 메뉴만 존재', 'part', '자녀 요약 · 가상 결제 구독 관리', 'P-MOR-02, P-MOR-03'],
  ['시간 경과 (일주일 · 다음 날 · 월말)', '실서비스는 실제 시간 대기', 'gap', '⏱ 시간 여행 컨트롤 + 결과 요약', 'E-SYS-01, E-SYS-04'],
  ['역할 바꾸기 · 체험 초기화', '없음', 'gap', '확인 팝업 (초기화는 빨간 CTA)', 'E-SYS-05, E-SYS-06'],
  ['친구 목록 · 친구 추가', '초대만 존재 (친구가 어디서 오는지 없음)', 'gap', '레벨 랭킹(금액 비공개) · 친구 코드', 'K-FRD-01, K-FRD-02'],
  ['부모가 아이 일기에 반응', '아이 화면에 리액션만 존재', 'gap', '일기 열람 · 리액션 · 대화 가이드 연결', 'P-DIA-01'],
  ['계약 수정 제안 받기 (아이)', '없음', 'gap', '변경 비교 · 수락/재협의', 'K-CON-01'],
  ['모으기 연장 · 포기', '없음', 'gap', '포기 시 돈 반환 규칙 · 돌아보기 연결', 'K-MOA-24'],
  ['모은 돈으로 실제 사기', '없음 (모으기가 결과에서 끝남)', 'gap', '성공 → 마켓 구매로 루프 완성', 'K-MOA-25'],
  ['매일 접속 동기', '없음', 'gap', '오늘의 미션 · 출석 도장', 'K-HOM-05'],
  ['설정', '없음', 'gap', '알림 · 효과음 · 튜토리얼 다시 보기', 'E-SYS-07'],
  ['체험판 안내 · 종료', '없음', 'gap', '체험 미션 체크리스트 · 수료증', 'E-SYS-08, E-SYS-09'],
  ['일기 · 모으기 · 탐정 · 퀴즈 · 레포트 핵심 플로우', '개선전/개선후 화면', 'ok', '그대로 사용', '—'],
];

const FEAT = [
  ['체험 시작 · 프로필', '역할 선택, 아이/보호자 프로필(닉네임·캐릭터·나이대/관계), 이어하기', 'E-ONB-01~06', 'user(role, nickname, avatar, ageBand/relation)'],
  ['가족 연결', '가족 코드·QR 발급(24h), 코드 입력, 보호자 승인, 체험 가족 자동 연결, 보호자 초대·해제', 'E-FAM-01~06, P-MOR-04', 'family, familyMember, inviteCode(expiresAt), linkRequest(status)'],
  ['돈 흐름 (가상)', '부모 가상계좌 충전, 용돈 보내기·정기 지급, 아이 핀구카드 잔액, 거래 내역', 'P-WAL-01~03, K-WAL-01', 'wallet(owner, balance), transaction(type, amount, from, to, memo)'],
  ['핀구 마켓', '상품 목록·카테고리, 필요/갖고싶어 태그, 결제, 잔액 부족 처리', 'K-WAL-02~05', 'product, purchase(needWant, category)'],
  ['용돈 계약', '아이 작성 → 부모 서명 / 수정 제안 → 아이 수락, 정기 용돈 자동화', 'K-HOM-03, K-CON-01, P-CON-01~02', 'contract(amount, cycle, rules[], status, version)'],
  ['일기', '소비·저축·투자 일기 4단계 작성, 일기장, 부모 리액션', 'K-DIA-01~10, P-DIA-01', 'diary(type, week, answers, mood), reaction'],
  ['모으기', '부모/친구 모으기 생성, 승인·반려·재요청, 돈 넣기, 연장·포기, 결과, 목표 구매, 돌아보기, 응원 카드', 'K-MOA-*, P-MOA-*', 'goal(type, target, help, period, status), goalDeposit, goalRoom, cheerCard, reflection'],
  ['핀구탐정 (주식)', '사건·단서 카드·퀴즈·보너스, 회사 선택·매매, 탐정노트, D+1 결과, 투자 리포트', 'K-STK-01~12', 'case, clue, stockHolding, trade, detectiveNote'],
  ['퀴즈', '월간 퀴즈판, OX/객관식/서술형, 정답/오답, 복습', 'K-QIZ-01~07', 'quiz, quizBoard, quizAnswer(correct), reviewList'],
  ['프리미엄 레포트', '월말 생성, 인사이트·전문가 피드백·분석·대화 가이드·성장 지도, 구독(가상 결제)', 'P-RPT-01~08, P-MOR-03', 'report(month, sections), subscription(status, nextBillAt)'],
  ['성장 · 동기', 'exp·레벨, 칭호·꾸미기, 오늘의 미션·출석, 친구 랭킹', 'E-SYS-02, K-MOR-02, K-HOM-05, K-FRD-01~02', 'level/exp, item, title, dailyMission, attendance, friend'],
  ['시스템 · 체험', '알림함, ⏱ 시간 여행(가상 날짜), 역할 전환, 초기화, 설정, 체험 미션·수료증', 'E-SYS-01~09', 'notification, gameClock(currentDate), settings, demoMission'],
];

const COLORS = [
  ['Sky Blue', '#348BFF', 'Primary · CTA'], ['Dark Sky', '#06194D', '탐정 테마 · 강조'], ['Yellow', '#FFF061', '보상 · 성공'], ['Pink', '#FFA6FF', 'BONUS · 저축'],
  ['Orange', '#FF7A5A', '소비 · 경고'], ['Purple', '#BA67EC', '퀴즈 카테고리'], ['Green', '#52C17F', '정답 · 성장'], ['Red', '#F25555', '상승 · 오답'],
  ['Gray 900', '#131525', '본문'], ['Gray 700', '#414652', '보조 본문'], ['Gray 500', '#7C8497', '캡션'], ['Gray 300', '#C1C7CF', '비활성'],
  ['Gray 200', '#EEF0F4', '구분선'], ['Gray 100', '#F5F6F8', '칩 배경'], ['Gray 50', '#F7F9FB', '앱 배경'], ['White', '#FFFFFF', '카드'],
];

const CHARS = [
  ['p_main', '기본 핀구', '#E6F0FF', '홈 · 가이드'], ['p_det_mag', '핀구탐정', '#06194D', '주식 전용'], ['p_redhat', '빨간모자', '#FFE8E0', '레벨 카드'], ['p_sun', '선글라스', '#FFF3D6', '모으기 홈'],
  ['p_flower', '꽃 핀구', '#FFEAFE', '부모 레포트'], ['p_family', '핀구 가족', '#FFF3D6', '부모 기능'], ['p_party', '축하', '#E5F7EC', '완료·성공'], ['p_sad', '아쉬움', '#EEF0F4', '실패·오답'],
];

const sIdx = id => SCREENS.findIndex(s => s.id === id);
function node(n) {
  if (n[0] === '?') { const [q, b] = n.slice(1).split('|'); return `<span class="fn d">◇ ${q}${b ? `<small>${b.replace(/([A-Z]-[A-Z]{3}-\d\d)/g, '<u>$1</u>')}</small>` : ''}</span>`; }
  if (n[0] === '!') return `<span class="fn e">${n.slice(1)}</span>`;
  if (n[0] === '⏱') return `<span class="fn t">${n}</span>`;
  if (n[0] === '>') return `<span class="fn a">${n.slice(1) === '부모' ? '👩' : '👦'} ${n.slice(1)}</span>`;
  const i = sIdx(n); if (i < 0) return `<span class="fn s">${n}</span>`;
  return `<span class="fn s ${SCREENS[i].src === 'new' ? 'nw' : ''}" onclick="openV(${i})"><code>${n}</code>${SCREENS[i].t}</span>`;
}

function renderSpec() {
  const ORD = [G.E, G.F, G.K1, G.K8, G.K7, G.K2, G.K3, G.K4, G.K5, G.K6, G.P1, G.P3, G.P2];
  const groups = [...new Set([...ORD, ...SCREENS.map(s => s.g)])].filter(g => SCREENS.some(s => s.g === g));
  const cnt = k => SCREENS.filter(s => s.src === k).length;
  document.getElementById('logo').src = A('o_logo');
  document.getElementById('spec').innerHTML = `
  <section id="ov"><div class="hero"><div><div class="eyebrow">Z세대 미성년 금융 교육 서비스 · UI/UX 화면설계</div><h1 class="mt8">핀구 앱<br>화면설계서 v1.1</h1>
    <p class="mt16">「핀구 개선후」를 기준으로, 개선후에 없는 기능은 「핀구 개선전」에서 가져와 하나의 서비스로 통합했습니다. 아이 앱 5탭과 부모 앱 4탭, 총 <b>${SCREENS.length}개 화면</b>을 설계했습니다.</p>
    <div class="legend mt16">${badge('after')} ${cnt('after')}화면 ${badge('before')} ${cnt('before')}화면 ${badge('merge')} ${cnt('merge')}화면 ${badge('new')} ${cnt('new')}화면</div></div>
    <div class="hero pg" style="display:flex">${I('p_main')}${I('p_det_mag')}${I('p_family')}</div></div>
    <h3>서비스 핵심 가치</h3>
    <div class="kpis">${[['기록하며 돌아보기', '소비 · 저축 · 투자 일기로 내 돈의 흐름을 스스로 회고'], ['함께 모으기', '부모님 · 친구와 목표를 세우고 응원하며 저축'], ['놀이처럼 배우기', '핀구탐정 사건 해결, 보드게임형 퀴즈판'], ['부모와 연결', '전문가 레포트 · 대화 가이드로 가정 내 금융 대화 유도']].map(([b, s]) => `<div class="kpi"><b>${b}</b><span>${s}</span></div>`).join('')}</div>
    <h3>대상 사용자</h3><p>· <b>아이(초등 고학년~중학생)</b>: 용돈을 직접 관리하기 시작한 Z세대 · <b>부모</b>: 금융 교육의 필요성은 알지만 대화를 어떻게 시작할지 막막한 보호자</p>
  </section>

  <section id="demo"><div class="eyebrow">Experience Edition</div><h2>체험판 원칙</h2><p>실서비스는 본인인증 · 계좌 연결 · 선불 충전이 필요하지만, 이번 버전은 <b>모든 게 이미 준비됐다고 가정한 체험판</b>입니다. 플래시 게임처럼 바로 시작해서 바로 결과를 봅니다.</p>
    <div class="kpis">${[['가입 · 인증 없음', '실명 · 생년월일 · 휴대폰 수집 없이 닉네임 + 캐릭터만으로 시작'], ['가상 머니 「핀머니」', '시작 보상 100,000원. 부모 가상 계좌 → 용돈 → 핀구카드 순서로 흐름'], ['⏱ 시간 여행', '하루 · 일주일 · 월말을 버튼으로 넘겨 일기 · 주식 · 모으기 결과를 바로 확인'], ['역할 바꾸기', '아이 ↔ 부모 화면을 언제든 바꿔 양쪽 흐름을 모두 체험']].map(([b, t]) => `<div class="kpi"><b>${b}</b><span>${t}</span></div>`).join('')}</div></section>

  <section id="cover"><div class="eyebrow">Coverage Check</div><h2>기존 UI/UX로 앱을 다 만들 수 있을까?</h2><p><b>아니요.</b> 개선전·개선후 화면은 핵심 학습 콘텐츠(일기 · 모으기 · 탐정 · 퀴즈 · 레포트)는 충분하지만, <b>앱의 시작(가입) · 돈이 들어오고 나가는 흐름 · 실패/예외 상태 · 시간 경과</b>가 비어 있습니다. 아래 ${COVER.filter(r => r[2] !== 'ok').length}개 항목을 체험판 맥락에 맞게 각색해 <b>${SCREENS.length - X2}개 화면</b>을 추가했습니다.</p>
    <div style="overflow-x:auto" class="mt16"><table><tr><th>필요 기능</th><th>기존 화면</th><th>상태</th><th>보완 내용</th><th>추가 화면</th></tr>${COVER.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td><b style="color:${{ gap: 'var(--red)', part: 'var(--orange)', ok: 'var(--green)' }[r[2]]}">${{ gap: '없음', part: '일부', ok: '충분' }[r[2]]}</b></td><td>${r[3]}</td><td><code>${r[4]}</code></td></tr>`).join('')}</table></div></section>

  <section id="merge"><div class="eyebrow">Merge Rule</div><h2>개선전 · 개선후 병합 기준</h2><p>규칙: ① 두 파일에 모두 있는 기능 → <b>개선후</b> 채택 ② 개선후에 없는 기능 → <b>개선전</b>에서 가져옴 ③ 진입점만 있거나 두 파일 모두 없는 기능 → 체험판 맥락으로 각색한 <b>신규 보완</b></p>
    <div style="overflow-x:auto" class="mt16"><table><tr><th>기능</th><th>개선전</th><th>개선후</th><th>채택</th></tr>${MERGE.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td><b class="${r[3].startsWith('개선후') ? 'blue' : r[3].startsWith('개선전') ? 'org' : 'pur'}">${r[3]}</b></td></tr>`).join('')}</table></div></section>

  <section id="ia"><div class="eyebrow">Information Architecture</div><h2>메뉴 구조</h2><div class="ia">
    <div class="tree"><b>👦 아이 앱</b>${[['체험 시작', ['스플래시 → 체험 안내 → 역할 선택 → 내 핀구 만들기', '가족 연결: 코드 입력 → 보호자 승인 대기 / 체험용 가족']], ['홈', ['미작성 일기 알림 · 알림함', '오늘의 미션 · 출석', '레벨 카드 → 레벨업 보상', '친구 레벨 → 친구 목록 · 친구 추가', '내 지갑(핀구카드) → 핀구 마켓 → 결제', '용돈 → 소비 내역 / 용돈 계약', '오늘의 퀴즈 카드', '일기 → 소비 · 저축 · 투자일기 작성 / 일기장', '친구 레벨']], ['모으기', ['튜토리얼(최초 1회)', '목표 목록 · 응원 카드', '새 모으기 (부모님/친구)', '친구 방 둘러보기 · 초대', '상세(현황/기록) → 결과 → 돌아보기']], ['주식 (핀구탐정)', ['온보딩', '스텝 가이드 메인', '미션1: 사건 · 단서 카드 · 퀴즈 · 보너스', '미션2: 회사 선택 · 정보 · 사기/팔기 · 탐정노트', 'D+1 결과 · 투자 리포트']], ['퀴즈', ['월간 퀴즈판', 'OX / 객관식 / 서술형', '결과 · 해설', '퀴즈 복습']], ['더보기', ['프로필', '일기장 · 계약서 · 리포트', '핀구 꾸미기', '설정 · 체험 미션', '⏱ 시간 여행 · 역할 바꾸기 · 체험 초기화']]].map(([k, v]) => `<div class="mt8"><b>${k}</b><div class="l1">${v.map(x => `<div>${x}</div>`).join('')}</div></div>`).join('')}</div>
    <div class="tree"><b>👩 부모 앱</b>${[['시작', ['보호자 프로필 → 가족 코드 발급(QR) → 연결 요청 승인']], ['홈', ['아이 일기 보기 · 리액션', '자녀 요약', '확인 필요(승인 · 돌아보기 · 계약 서명)', '레포트 도착 배너']], ['가족 지갑', ['가상 계좌 충전', '용돈 보내기(정기 지급)', '아이 소비 내역 · 리액션']], ['모으기', ['튜토리얼(최초 1회)', '승인 대기 / 진행중 / 완료', '요청 승인 · 지원금 조정 / 반려 사유', '기간 연장 승인', '응원 카드 보내기', '아이 감정 돌아보기']], ['레포트 (Premium)', ['표지 · 결제 안내', '핵심 인사이트', '전문가 피드백(소비/퀴즈/주식/모으기)', '소비 분석 · 퀴즈 분석', '대화 가이드', '성장 지도', '구독(월 9,900원)']], ['더보기', ['가족 관리 (보호자 초대 · 자녀 추가 · 연결 해제)', '자녀 관리', '용돈 계약 · 용돈 보내기', '구독 관리', '아이 모드 전환']]].map(([k, v]) => `<div class="mt8"><b>${k}</b><div class="l1">${v.map(x => `<div>${x}</div>`).join('')}</div></div>`).join('')}</div></div></section>

  <section id="flow"><div class="eyebrow">Customer User Flow</div><h2>고객 유저플로우 (F0 – F16)</h2><p>파란 노드는 화면이며 누르면 해당 화면이 열립니다.</p>
    <div class="fl-lg"><span class="fn s">화면</span><span class="fn d">◇ 판단 · 분기</span><span class="fn e">시스템 이벤트</span><span class="fn t">⏱ 시간 여행</span><span class="fn a">역할 전환</span></div>
    ${FLOWS.map(([k, t, d, st]) => `<div class="fl"><div class="fl-h"><code>${k}</code><b>${t}</b><span class="cap">${d}</span></div><div class="fl-b">${st.map(node).join('<i>›</i>')}</div></div>`).join('')}</section>

  <section id="feat"><div class="eyebrow">Feature Spec</div><h2>기능 명세 (앱 · DB 설계용)</h2><p>다음 단계(앱 제작 · DB 설정)에서 바로 쓸 수 있게 모듈별 기능, 화면, 필요한 데이터를 정리했습니다. 모든 시간 기반 기능은 실제 시간이 아닌 <b>gameClock(가상 날짜)</b>을 기준으로 동작합니다.</p>
    <div style="overflow-x:auto" class="mt16"><table><tr><th>모듈</th><th>기능</th><th>화면</th><th>필요 데이터</th></tr>${FEAT.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td><code>${r[2]}</code></td><td style="font-family:monospace;font-size:12px">${r[3]}</td></tr>`).join('')}</table></div></section>

  <section id="ds"><div class="eyebrow">Design System</div><h2>디자인 시스템 (핀구 가이드 기준)</h2>
    <h3>Color</h3><div class="sw">${COLORS.map(([n, c, u]) => `<div class="${['#FFF061', '#FFA6FF', '#EEF0F4', '#F5F6F8', '#F7F9FB', '#FFFFFF', '#C1C7CF'].includes(c) ? 'lt' : ''}" style="background:${c}">${n}<br>${c}<br><span style="opacity:.75;font-weight:500">${u}</span></div>`).join('')}</div>
    <h3>Typography — LINE Seed Sans KR / Pretendard</h3><div class="type">${[['Display 26 / 800', 'h1', '저번 주에 쓴 돈, 기억나?'], ['Title 21 / 800', 'h2', '누구와 함께 모아볼까?'], ['Subtitle 17 / 800', 'h3', '오늘은 어떤 퀴즈를 풀어볼까?'], ['Body 14 / 400', 'sub', '갖고 싶은 목표를 정하고 매일 조금씩 모아봐'], ['Caption 12 / 400', 'cap', '다음 레벨까지 1,420exp']].map(([k, c, t]) => `<div><span>${k}</span><b class="${c}">${t}</b></div>`).join('')}</div>
    <h3>Components</h3><div class="comp" style="max-width:640px"><button class="btn" style="width:180px">Primary</button><button class="btn gray" style="width:140px">Secondary</button><button class="btn dark sm" style="width:120px">Dark</button><span class="chip dk">전체 5</span><span class="chip bl">진행중</span><span class="chip ye">성공</span><span class="chip ol">승인 대기</span><span class="chip sel">선택됨</span><div style="width:200px">${bar(65)}</div><div class="seg" style="width:260px"><button class="on">현황</button><button>기록</button></div></div>
    <div class="pr mt16">${[['라운드', '카드 22 · 버튼 14 · 칩 99 (pill)'], ['간격', '좌우 20px 거터, 8px 단위 수직 리듬'], ['터치 영역', 'CTA 높이 54px, 최소 터치 44px'], ['테마', '기본: 라이트 / 핀구탐정: 다크 네이비 + 숲 일러스트']].map(([b, s]) => `<div><b>${b}</b><span class="cap">${s}</span></div>`).join('')}</div>
    <h3>Character 사용 규칙</h3><div class="chars">${CHARS.map(([p, n, bg, u]) => `<figure><div style="background:${bg}">${I(p)}</div><b style="color:var(--g900)">${n}</b><br>${u}</figure>`).join('')}</div>
  </section>

  <section id="screens"><div class="eyebrow">Screen Design</div><h2>화면 설계 (${SCREENS.length})</h2><p>화면을 누르면 실제 크기(390×844)로 크게 보고 주석을 확인할 수 있습니다.</p>
    ${groups.map(g => `<div class="grp mt32"><h3>${g}</h3><div class="scs">${SCREENS.map((s, i) => s.g === g ? `<div class="sc" onclick="openV(${i})"><div class="mini"><div class="scr">${s.r()}</div></div><div class="meta"><code>${s.id}</code> ${badge(s.src)}<b>${s.t}</b><ol>${s.notes.map(n => `<li>${n}</li>`).join('')}</ol></div></div>` : '').join('')}</div></div>`).join('')}
  </section>`;
}

let vi = 0;
function openV(i) {
  vi = (i + SCREENS.length) % SCREENS.length; const s = SCREENS[vi];
  document.getElementById('vscr').innerHTML = s.r();
  document.getElementById('vside').innerHTML = `<code>${s.id}</code> ${badge(s.src)}<div class="cap mt4">${s.g}</div><h3>${s.t}</h3><ol>${s.notes.map(n => `<li>${n}</li>`).join('')}</ol><div class="nv"><button class="btn gray sm" onclick="openV(vi-1)">← 이전</button><button class="btn sm" onclick="openV(vi+1)">다음 →</button></div><div class="cap mt12 center">키보드 ← → / Esc</div>`;
  document.getElementById('viewer').classList.add('on');
}
function closeV() { document.getElementById('viewer').classList.remove('on'); }
document.addEventListener('keydown', e => {
  if (!document.getElementById('viewer').classList.contains('on')) return;
  if (e.key === 'Escape') closeV(); if (e.key === 'ArrowRight') openV(vi + 1); if (e.key === 'ArrowLeft') openV(vi - 1);
});
renderSpec();
