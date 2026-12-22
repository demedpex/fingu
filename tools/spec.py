# -*- coding: utf-8 -*-
# 핀구 화면설계서 생성기 — 현재 앱 스크린샷(tools/spec_shots/*.webp)을 넣어 단일 HTML로 만들어요
import base64, os, html, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from erd import ERD_HTML, META_HTML, ERD_CSS, ERD_JS, ERD_STATS
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SH = os.path.join(R, 'tools', 'spec_shots')
OUT = os.path.join(R, '핀구_화면설계서.html')

def img(n):
    p = os.path.join(SH, n + '.webp')
    if not os.path.exists(p): return ''
    return 'data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
def asset(n):
    for e, m in (('.webp', 'image/webp'), ('.jpg', 'image/jpeg')):
        p = os.path.join(R, 'assets', n + e)
        if os.path.exists(p): return f'data:{m};base64,' + base64.b64encode(open(p, 'rb').read()).decode()
    return ''
E = html.escape

# ── 화면 정의: (ID, 화면 이름, 라우트, 진입, [기능], [(스크린샷, 캡션)]) ──
GROUPS = [
 ('start', '시작', '처음 들어와서 계정을 만들기까지', [
  ('E-01', '스플래시', 'splash', '앱 실행', ['앱을 열자마자 펭귄 그림, 로고, 문구가 담긴 부팅 스플래시를 보여줘요. 앱 코드가 뜨기 전부터 보여서 빈 화면이 나오지 않아요', '로고와 캐릭터가 나타난 뒤 자동으로 넘어가요. 화면을 누르면 바로 넘어가요', '부팅 스플래시는 손 흔드는 펭귄 영상, 내리는 눈, 로고가 튀어나오는 애니메이션으로 움직여요 (동작 줄이기 설정이면 멈춰요)', '저장된 계정이 있으면 움직이는 펭귄을 1.6초쯤 보여준 뒤 홈으로 가요'], [('splash', '')]),
  ('E-02', '서비스 소개', 'intro', '스플래시', ['세 장의 카드로 핵심 기능을 소개해요', '옆으로 밀거나 버튼으로 넘겨요', '이미 계정이 있으면 로그인으로 가요'], [('intro0', '첫 장'), ('intro2', '마지막 장')]),
  ('E-03', '역할 선택', 'role', '서비스 소개', ['아이와 보호자 중 하나를 골라요', '보호자는 엄마, 아빠, 보호자 중에서 관계를 골라요'], [('role_kid', '')]),
  ('E-04', '계정 만들기', 'profile', '역할 선택', ['아이디와 비밀번호를 정해요 (개인정보는 받지 않아요)', '아이디와 닉네임은 바로 중복을 확인해요', '아이는 캐릭터와 나이대를 골라요', '가입하면 환영 팝업과 함께 홈으로 가요', '샘플 데이터 없이 빈 계정으로 시작해요. 용돈기입장과 퀴즈는 바로 쓸 수 있고, 가족을 연결하면 용돈 부탁 카드 · 모으기 · 주식 탐정이 열려요'], [('acct_ok', '아이디 확인'), ('profile_filled', '캐릭터와 닉네임'), ('welcome_cele', '가입 완료')]),
  ('E-05', '로그인', 'login', '서비스 소개, 로그아웃', ['아이디와 비밀번호로 들어가요', '틀리면 입력칸 아래에 이유를 알려줘요'], [('login', ''), ('login_fail', '비밀번호 오류')]),
 ]),
 ('kid', '아이', '하단 탭: 홈, 기입장, 퀴즈, 주식, 더보기', [
  ('K-01', '홈', 'k_home', '하단 탭', ['맨 위에서 핀구가 시간대별 인사와 함께 남은 퀴즈, 모으는 목표, 돈 쓰기 팁을 5초마다 바꿔 보여주고, 누르면 핀구가 폴짝 뛰어요', "보호자가 '용돈 줬어요'를 기록하면 맨 위에 '받았어? 기입장에 적기' 카드가 떠요. 노란 배너 왼쪽에 어떤 돈인지(태그), 누가 줬는지, 금액을 크게, 오른쪽에 돈주머니 그림을 두고, 보호자 메모는 아래 \'○○의 한마디\' 말풍선으로 보여줘요. [받았어! 적기]를 누르면 금액이 채워진 받은 돈 적기로 가고, [아직이야]를 누르면 보호자에게 알려줘요", "이번 주 일기를 아직 안 썼으면 목~일요일에 보라색 '일기 쓸 시간이야!' 배너가, 지난주 일기를 빠뜨렸으면 '지난주 일기를 아직 안 썼어!' 배너가 떠요(+40 경험치). 기록이 하나도 없는 주는 띄우지 않아요", "'○○의 용돈기입장' 카드에 오늘 적은 개수, 연속 기록 일수를 보여줘요. [오늘 적은 ○개 펼쳐 보기]를 누르면 오늘 기록이 펼쳐지고, 기록을 누르면 자세히 보기가 열려요. 카드 아래쪽에 이번 주 받은 돈 · 쓴 돈 · 모은 돈을 그림 타일 3개와 색 막대(쓴 돈 · 모은 돈 · 남은 돈 비율)로 보여주고 [용돈 부탁]과 [기입장 적기]로 가요", "레벨 카드는 '경험치 ○○만 더 모으면 Lv.○!'와 진행률, 다음에 받을 아이템을 보여줘요", '이번 주 랭킹, 오늘의 퀴즈, 진행 중인 모으기, 체험 미션, 주간 일기, 나의 배지로 이어져요', '응원 카드나 승인 소식이 오면 맨 위에 띄워요'], [('k_home', '받았어? 카드 · 기입장 카드'), ('k_home_mid', '퀴즈 · 모으기'), ('k_home_rank', '랭킹 카드')]),
  ('K-02', '용돈기입장', 'k_ledger', '하단 탭 (기입장 > 용돈기입장)', ['핀구에서는 돈이 오가지 않아요. 아이가 받은 돈, 쓴 돈, 모은 돈을 직접 적는 연습장이에요', '위쪽 탭으로 용돈기입장과 모으기를 오가요', '한 화면에서 "얼마 썼는지"와 "적은 기록"만 바로 보이게 단순하게 만들었어요', '맨 위 날짜(예: 5월 18일 ~ 5월 24일)를 화살표로 넘기고, 날짜를 누르면 주간 · 월간을 골라요', '남색 요약 카드 하나에 이 기간에 쓴 돈을 크게, 그 아래 한 줄로 받은 돈 · 모은 돈을 보여줘요. 연속 기록은 "3일 연속으로 기입장을 적었어요"처럼 문장으로 보여줘요', '[쓴 곳 보기]를 누르면 돌아보기 시트가 열려요: 받은 돈 · 쓴 돈 · 모은 돈 타일과 색 막대, 꼭 필요 · 갖고 싶어 금액, 카테고리 도넛 그래프. 쓴 돈이 더 많으면 지갑을 세어 보자고 알려줘요', '요약 카드 아래에 [용돈 부탁하기] · [주간 일기] 작은 버튼을 한 줄로 둬요', '기록 목록 위에 필터 칩(전체 · 쓴 돈 · 받은 돈 · 모은 돈, 개수 표시)과 정렬 버튼(최신순 · 오래된순 · 금액 큰 순)을 둬요. 고른 값은 다른 화면에 다녀와도 유지돼요', '기록은 날짜별로 묶어 보여주고(금액 큰 순에서는 묶지 않고 줄마다 날짜 표시) 사진 · 기분 · 보호자 반응을 아이콘으로 표시해요', '기록을 누르면 자세히 보기가 열리고 지울 수 있어요'], [('k_ledger', '첫 화면'), ('k_ledger_sheet', '쓴 곳 보기'), ('k_ledger_list', '기록 목록'), ('k_entry', '기록 자세히')]),
  ('K-03', '기입장 적기', 'ledger_new', '기입장 적기 버튼 (+)', ['먼저 돈을 썼어요 / 받았어요 / 모았어요 중에서 골라요', '한 화면에 질문 하나씩 물어봐요', '쓴 돈: 카테고리 그림(간식, 문구, 놀이, 옷과 꾸미기, 선물, 교통, 반려동물, 기타) → 제시어 그림 카드 또는 직접 쓰기 → 금액 → 필요해 / 갖고 싶어 → 기분과 한 줄 일기 → 사진(선택)', '받은 돈: 누구에게 받았는지(엄마, 아빠, 할머니, 세뱃돈, 심부름 등) → 금액 → 기분', '모은 돈: 모으기 목표 또는 저금통 → 금액 → 기분. 목표에 적으면 저금통이 채워져요', '금액은 숫자 패드로 누르거나 동전 · 지폐 그림을 눌러 더해요', '기분 7가지와 이유 칩(배고파서, 친구랑, 광고 보고, 세일해서 등)을 고르고 한 줄 일기를 써요', '마지막 화면에서 오늘 / 어제 / 그저께를 고를 수 있어요', '적으면 축하 화면과 경험치를 받고(오늘 첫 기록 10, 그다음 3, 하루 25까지. 지난 날짜 기록은 3), 보호자에게 알림이 가요'], [('lg_kinds', '무엇을 적을까?'), ('lg_cat', '카테고리'), ('lg_item', '제시어'), ('lg_amt', '금액'), ('lg_nw', '필요해 / 갖고 싶어'), ('lg_mood', '기분 · 한 줄 일기'), ('lg_give_amt', '받았어? 카드로 적기')]),
  ('K-03-1', '사진 남기기 (선택)', 'ledger_new', '기입장 적기 > 마지막 단계', ['사진은 안 찍어도 돼요. 아이 본인과 보호자만 볼 수 있어요 (형제자매끼리는 못 봐요)', '사진 약속을 크게 보여줘요: 물건만 찍어요 / 얼굴이나 사람은 안 돼요 / 영수증 · 카드 번호는 안 돼요 / 주소 · 이름표는 안 돼요', '앨범에서 고르거나 바로 찍어요', "사진을 고르면 '물건만 나왔고 얼굴 · 이름 · 주소 · 카드 번호는 안 보여요'에 체크해야 적을 수 있어요", '사진은 기기에서 작게 줄이고 다시 그려서 위치 같은 촬영 정보(EXIF)를 지워요'], [('lg_photo', '사진 약속'), ('lg_photo_ok', '사진 고른 뒤')]),
  ('K-04', '용돈 부탁 카드', 'requests', '기입장 · 홈', ['맨 위 주황색 카드에 \'얼마 → 어디에 쓸지 → 보내기\' 3단계와 [용돈 부탁하기] 버튼을 둬요', '필요한 돈이 있으면 금액, 이유, 한마디, 언제까지를 적어 보호자에게 카드로 부탁해요. 한마디 예시는 고른 이유에 맞춰 바뀌어요', '카드마다 이유 그림, 금액, 아이가 쓴 말, 상태(답 기다리는 중 / 준대요! / 조금 준대요 / 이번엔 안 된대요)와 보호자의 답을 보여줘요', '돈은 앱이 아니라 보호자가 직접 줘요', '답을 기다리는 카드는 취소할 수 있어요', '보호자가 들어주면 홈에 받았어? 카드가 뜨고, 거절하면 이유와 한마디를 보여줘요', '보호자와 연결되지 않았으면 "먼저 보호자와 연결해요" 팝업이 떠요'], [('k_req', '카드 목록'), ('k_req_reason', '이유 고르기')]),
  ('K-05', '모으기', 'k_ledger (모으기)', '기입장 > 모으기', ['진행 중인 모으기와 지난 모으기를 보여줘요', '지금 모은 돈 합계와 진행 중인 목표 수를 보여줘요', '모으기는 최대 3개까지 동시에 할 수 있어요', "아래에 '이렇게 모아 봐요' 4단계 안내를 보여줘요", '보호자와 연결되지 않았으면 새 모으기를 누를 때 "먼저 보호자와 연결해요" 팝업이 떠요'], [('k_moa_list', ''), ('k_noparent', '보호자 연결 전')]),
  ('K-06', '새 모으기', 'goal_new', '모으기 > 새 모으기', ['한 화면에 한 가지씩 물어봐요', '무엇을 모을지, 얼마인지, 며칠 동안 모을지 정해요', '보호자에게 보태 달라고 부탁할 수 있어요 (목표의 절반까지)', '마지막에 내용을 확인하고 승인을 요청해요'], [('goal_new', '목표 고르기'), ('goal_amount2', '금액'), ('goal_help', '보태줘 부탁'), ('goal_sum', '확인')]),
  ('K-07', '모으기 상세', 'goal', '모으기 > 카드', ['저금통에 돈이 차오르는 모습으로 진행률을 보여줘요', "실제 저금통에 넣은 만큼 '모았어요 적기'로 기록하면 저금통이 차올라요", '그만두면 기록은 남고 돌려주는 돈은 없어요 (실제 돈은 아이 저금통에 그대로 있어요)', '보호자가 보낸 응원 카드를 모아 보여주고, 안 읽은 카드에는 NEW 표시를 해요. 누르면 카드가 크게 열려요', "목표를 채우면 '모은 돈으로 샀어요'를 눌러 기입장에 쓴 돈으로 남기고 돌아보기를 써요"], [('goal_page', ''), ('goal_deposited', '모았어요 적은 뒤')]),
  ('K-08', '핀구탐정', 'k_stock', '하단 탭', ['보호자와 연결되고 허락을 받아야 열려요', '모의투자금 잔액과 보유 주식 가치를 보여줘요', "보유 주식 가치 아래에 '어제보다 ▲/▼ 금액(±%)'를 보여줘요. 오르면 빨강, 내리면 파랑이에요", "잔액 아래 한 줄로 '모의투자금은 진짜 돈이 아닌 가상 돈이에요'를 알려줘요", '내 주식과 사건 수첩을 탭으로 나눠요. 내 주식 탭은 종목마다 평가금액과 손익(금액, %)을 보여주고 바로 팔 수 있어요', '1만 원 아래로 떨어지면 투자 일기를 쓰고 다시 채워달라고 해요', '사건 수첩 탭은 해결 진행률, 지금 풀 사건(최대 2개), 다음에 열릴 사건(필요 레벨, 난이도)을 보여줘요. 해결한 사건은 결과가 나온 사건만 세요', '허락 전이면 \'아직 사건이 잠겨 있어요\'를, 열린 사건을 모두 풀었으면 \'레벨을 올리면 새 사건이 열려요\'를 보여줘요', "사건은 10개예요. 기본 2개, 나머지 8개는 Lv.2~9에 하나씩 열려요", "아래 '사건 더 해결하러 가기'를 누르면 사건 수첩 전체 화면으로 가요", '허락 전에는 큰 안내 배너로 지금 단계(가족 연결 → 허락 요청 → 투자금 받기 → 수사 시작)를 보여줘요', '허락을 기다리는 중이면 보호자에게 다시 알리기를 하루 한 번 보낼 수 있어요'], [('k_stock_lock', '허락 전'), ('k_stock_own', '내 주식 탭'), ('k_stock_cases', '사건 수첩 탭'), ('k_stock_mock', ''), ('mock_diary', '투자 일기'), ('k_stock_diary', '내 투자 일기')]),
  ('K-08-1', '사건 수첩 전체', 'k_cases', "핀구탐정 > 사건 더 해결하러 가기", ['지금 레벨과 해결한 사건 수를 보여줘요', '사건을 난이도별로 묶어요: 쉬움(Lv.1~3, 단서 2개), 보통(Lv.4~6, 단서 3개), 어려움(Lv.7~9, 신호가 섞여 있어요)', "잠긴 사건에는 필요한 레벨을 표시하고, 누르면 'Lv.○이 되면 열려요'라고 알려줘요", '단서 도감: 해결한 사건의 단서 카드를 모아 두고, 누르면 다시 읽을 수 있어요', '레벨이 올라 새 사건이 열리면 레벨업 팝업과 알림으로 알려줘요'], [('k_cases', ''), ('k_cases_lock', '잠긴 사건'), ('k_cases_dex', '단서 도감')]),
  ('K-09', '사건 수사', 'case', '핀구탐정 > 사건', ['사건 읽기, 단서 모으기, 회사 고르기, 주가 예측 4단계로 진행해요', '단서 카드를 뒤집고 퀴즈를 맞히면 단서를 얻어요', '틀리면 힌트를 보여주고 다시 고르게 해요', '보기 순서는 단서마다 달라요', '사건마다 관련 회사가 4곳이에요. 결과가 나오기 전까지 다른 회사도 추리해서 살 수 있어요 (이미 추리한 회사에는 추리함 표시)', '레벨이 모자라면 사건 대신 열리는 레벨을 안내해요', '회사 정보와 3개월 평균 가격을 비교해 봐요'], [('case0', '사건 읽기'), ('clue_quiz', '단서 퀴즈'), ('clue_hint', '힌트'), ('case2_pick', '회사 고르기'), ('case_more', '결과 대기 · 다른 회사도 추리하기'), ('case_more_pick', '추가 추리')]),
  ('K-09-1', '주가 예측', 'case', '사건 수사 4단계', ['예측, 수량, 이유, 확인을 한 화면씩 물어봐요', '수량을 고르면 내야 할 돈과 남는 모의투자금을 바로 보여줘요', '모은 단서를 눌러 이유를 쉽게 쓸 수 있어요', '제출하면 결과는 다음 날 나와요'], [('case3_pred', '오를까 내릴까'), ('case4_qty3', '몇 주 살까'), ('case5_filled', '이유 쓰기'), ('case6_confirm', '최종 확인')]),
  ('K-10', '사건 결과', 'case', '시간 여행 후 사건 카드', ['추리한 회사마다 맞았는지와 주가 변화를 그래프로 보여줘요', '여러 곳을 추리했으면 몇 곳 중 몇 곳 성공했는지 알려줘요', '결과가 나오면 그 사건은 닫혀요 (더 추리할 수 없어요)', '내가 쓴 이유를 다시 보여줘요', "탐정 노트에서 '왜 이렇게 됐을까?'를 사건마다 설명해요"], [('case_multi_result', '회사별 결과'), ('case_lesson', '탐정 노트')]),
  ('K-11', '퀴즈 지도', 'k_quiz', '하단 탭', ['퀴즈 지도와 퀴즈 목록 두 탭으로 나뉘어요', '대한민국 8개 도시(서울→강릉→대전→대구→부산→전주→광주→제주)를 여행하듯 풀어요', '도시마다 퀴즈 주제를 보여주고, 푼 곳은 초록 체크, 지금 풀 곳은 파랗게 빛나요', '정답을 맞히면 내 캐릭터가 다음 도시로 이동하고 지나온 길이 주황색으로 칠해져요', '한 화면에 지도 전체와 풀기 버튼이 들어가서 스크롤하지 않아도 돼요', '정답마다 경험치 +30을 받아요 (돈은 주지 않아요). 틀려도 힌트를 보고 다시 도전할 수 있어요', "맨 위 노란 배너 '돈 박물관'을 누르면 돈 박물관 게임으로 가요. 배너에 '부모님과 같이 풀어 보면 더 재밌어요' 문구를 함께 보여줘요"], [('k_quiz', '퀴즈 지도'), ('k_quiz_list', '퀴즈 목록')]),
  ('K-12', '퀴즈 풀기', 'quiz', '퀴즈 지도 > 도시', ['OX, 객관식, 서술형 문제를 풀어요', '처음 틀리면 힌트를 보여주고 다시 고르게 해요', '두 번째에도 틀리면 정답과 설명을 보여줘요'], [('quiz1', '문제'), ('quiz1_hint', '힌트'), ('quiz1_retry', '정답 공개')]),
  ('K-12-1', '돈 박물관 게임', 'money', '퀴즈 탭 배너 · 더보기', ['진짜 돈 사진(지금 돈 8장, 옛날 돈 9장)을 보고 맞히는 게임이에요. 퀴즈판과 따로 있어요', '한 판에 8문제, 옛날 돈이 4장 섞여 나와요', '문제마다 두 가지를 차례로 물어요: 얼마짜리 돈인지 → 그려진 사람이나 그림이 누구·무엇인지 (4지선다)', '돈 그림은 그대로 두고 아래 질문만 바뀌어서 스크롤이 길어지지 않아요', '처음 틀리면 힌트 팝업을 보여주고 다시 고르게 해요. 두 번 틀리면 정답을 알려줘요. 처음에 맞혀야 별 +1', '금액을 맞히면 짧은 정답 팝업, 그림 문제까지 끝나면 맞혔는지는 한 줄 띠로 작게, 인물(그림) 이름은 크게 보여주고 설명은 문장마다 줄을 나눠 아이 눈높이 설명과 신기한 점(예: 옛날엔 500원도 종이돈이었어요) 팝업을 보여줘요', '결과 화면에서 16개 중 몇 개 맞혔는지와 새로 모은 카드 수를 보여줘요', '돈 도감: 게임에서 만난 돈이 지금 돈 · 옛날 돈 탭에 카드로 모여요. 두 문제 다 맞히면 완벽 표시가 붙어요. 아직 못 만난 돈은 흐리게 가려져요', '도감 기록은 기기 안(브라우저)에만 저장하고 서버로 보내지 않아요. 경험치는 주지 않아요', '이미지는 한국은행 견본 이미지(보기 · SPECIMEN 표시)이고, 한국은행 화폐도안 이용기준에 따라 인물만 따로 잘라 쓰지 않아요'], [('money', '첫 화면'), ('money_play', '문제 풀기'), ('money_res', '정답 설명'), ('money_end', '결과'), ('money_book', '돈 도감'), ('money_det', '카드 상세')]),
  ('K-13', '더보기', 'k_more', '하단 탭 · 상단 메뉴(≡)', ['레벨 카드와 메뉴 모음이에요', '레벨 카드에 다음 레벨까지 남은 경험치를 보여줘요 (예: Lv.3까지 경험치 103 남았어요!)', '주간 일기, 용돈 계약서, 돈 박물관 게임, 캐릭터 꾸미기, 랭킹, 나의 배지, 가족 연결, 알림으로 가요', '맨 아래에 "핀구에서는 실제 돈이 오가지 않아요"를 보여줘요', '체험 모드에서 시간 여행, 핀구 소개 영상(앱 안 재생), 핀구 소개 · 사용 가이드(/guide 새 창), 로그아웃을 해요'], [('k_more', '')]),
  ('K-14', '캐릭터 꾸미기', 'items', '더보기', ['경험치를 모아 레벨이 오르면 모자, 안경 같은 아이템을 받아 꾸며요', '위쪽에 다음 레벨까지 남은 경험치와 다음에 받을 아이템을 보여줘요', "잠긴 아이템은 필요한 레벨을 보여주고, 누르면 'Lv.○이 되면 받을 수 있어요'라고 알려줘요", '레벨이 오르면 축하 화면에서 받은 아이템을 알려줘요'], [('items_equip', '')]),
  ('K-15', '나의 배지', 'badges', '더보기', ['기능을 처음 해볼 때마다 배지를 모아요', '받은 배지를 누르면 스티커가 터지고, 못 받은 배지는 받는 방법을 알려줘요', '미션과 배지는 아이마다 따로 쌓여요. 형제가 한 활동은 내 배지에 들어오지 않고, 시간 여행만 가족 공통이에요'], [('badges', '')]),
  ('K-16', '이번 주 랭킹', 'rank', '홈 랭킹 카드 · 더보기', ['매주 월요일 0시(한국 시간)에 새로 시작하는 주간 랭킹이에요. 레벨이 아니라 이번 주 활동 점수로 겨뤄서, 누구나 매주 1등에 도전할 수 있어요', '맨 위 배너: 기간과 남은 날, 큰 내 순위와 지난주보다 몇 계단 올랐는지, 시상대 위 내 캐릭터(1~3등은 왕관, 배너 색도 금·은·동), 아래 패널에 이번 주 점수·트로피·지난주 순위와 다음 순위까지 남은 점수 막대를 보여줘요', '배너 모션: 캐릭터 뒤 빛줄기가 천천히 돌고, 반짝이·빛 스침·막대 채우기·숫자 카운트업이 있어요 (동작 줄이기 설정이면 멈춰요)', '배너 아래 말풍선은 오늘 아직 점수를 받을 수 있는 활동 중 가장 점수가 큰 것을 추천해요', '전체, 같은 나이, 우리 가족 세 가지로 볼 수 있어요', '1~3등은 시상대에 올라 금, 은, 동 왕관을 써요. 그 아래 4~10등은 점수와 함께 목록으로 보여주고, 내가 10등 밖이면 맨 아래에 내 줄을 따로 보여줘요', '점수 모으는 법: 출석 5, 퀴즈 처음 맞히기 20(하루 100), 맞힌 퀴즈 다시 3(하루 15), 틀려도 도전 2(하루 10), 주간 일기 30, 기입장 적기 5(하루 15), 모으기 성공 30, 사건 추리 15, 추리 성공 20. 활동마다 오늘 모은 점수를 진행바로 보여줘요', '점수 모으는 법은 접힌 채로 오늘 모은 점수와 지금 하면 좋은 활동 3개(아직 점수가 남은 것 중 점수가 큰 순서)만 보여주고, [활동 모두 보기]로 펼쳐요', '모은 돈이나 쓴 돈은 점수에 넣지 않아요', '다른 친구에게는 닉네임, 캐릭터, 레벨만 보여요', '지난주 1~3등은 트로피와 경험치(150, 100, 70)를 받고, 아이와 보호자에게 알림이 가요', '보호자가 랭킹을 끄거나 운영에서 숨기면 순위 대신 안내를 보여주고, 점수 모으는 법만 남겨요', '랭킹은 아이만 참여해요. 보호자 계정으로 열면 "랭킹은 아이만 참여해요" 안내를 보여주고, 불러오지 못하면 계속 로딩하지 않고 다시 열어 달라고 알려줘요'], [('k_rank', '내 순위 · 시상대'), ('k_rank_pod', '1~3등 왕관 · 4~10등'), ('k_rank_rules', '점수 모으는 법 (접힘)'), ('k_rank_rules_open', '펼친 모습'), ('k_rank_off', '보호자가 끈 경우')]),
 ]),
 ('parent', '보호자', '하단 탭: 홈, 기입장, 레포트, 더보기', [
  ('P-01', '홈', 'p_home', '하단 탭', ['아이가 여러 명이면 위쪽에서 아이를 골라 한 명씩 봐요', '아이 카드에 이번 주 받은 돈 · 쓴 돈 · 모은 돈을 그림 타일과 색 막대로 보여줘요', "[용돈 줬어요]로 직접 건넨 용돈을 기록하면 아이 화면에 '받았어? 기입장에 적기' 카드가 떠요. 앱에서 돈이 오가지는 않아요", '답을 기다리는 용돈 부탁 카드가 있으면 알림 줄을 보여줘요', '주식 탐정을 허락하고 모의투자금(연습용 가짜 돈)을 채워줘요', '아이의 최근 기입장 기록에 반응(👍 ❤️ 👏 🤔)을 남겨요', '용돈 약속, 주간 일기, 체험 미션으로 이어져요'], [('p_home', '아이 카드'), ('p_home_recent', '최근 기입장 반응'), ('give_np', '용돈 줬어요'), ('give_src', '어떤 돈인가요'), ('p_home_kid2', '둘째 아이, 허락 요청'), ('p_mock_np', '투자금 주기')]),
  ('P-02', '기입장 (아이)', 'p_ledger', '하단 탭', ['아이 기입장 · 모으기 · 용돈 부탁 카드 세 탭으로 나눠요', '기입장 탭은 아이 화면과 같은 요약 카드(쓴 곳 보기 시트 포함)와 기록 목록을 보여주고, 기록을 누르면 사진과 함께 자세히 보고 반응을 남겨요', '아래 [용돈 줬어요 기록하기]로 준 용돈을 남겨요', '용돈 부탁 카드 탭에서 답을 기다리는 카드에 답해요: 들어줄게 / 조금만(금액 정하기) / 이번엔 안 돼(이유 고르기 + 한마디). 이유: 받은 용돈으로 사 보자 / 지금 꼭 필요한 건 아닌 것 같아 / 같이 모아서 사 보자 / 비슷한 게 이미 있어 / 조금 더 생각해 보고 다시 얘기하자', '들어주면 아이 화면에 받았어? 카드가 뜨고, 거절하면 이유와 한마디가 아이에게 가요', '모으기 탭에서 아이가 요청한 모으기를 승인하거나 거절해요. 승인할 때 보태줄 돈을 약속해요 (목표의 절반까지)', '모으기를 거절할 때는 이유와 한마디를 남겨요'], [('p_ledger', '아이 기입장'), ('p_req', '용돈 부탁 카드'), ('p_decide', '답하기'), ('p_reject', '거절 이유'), ('p_moa', '모으기'), ('approve_np', '보태줄 돈'), ('reject_sheet', '모으기 거절 이유')]),
  ('P-03', '모으기 상세', 'p_goal', '모으기 > 카드', ['아이가 모은 돈과 보태주기로 한 돈을 나눠 보여줘요', '응원 카드 6종(힘내, 벌써 이만큼, 자랑스러운 우리 아이, 거의 다 왔어, 최고야, 오늘도 잘했어)과 직접 쓰기 카드 중에서 골라 보내요', '고른 카드는 미리보기로 보여주고 메시지를 고칠 수 있어요. 글자 수에 따라 글자 크기가 자동으로 맞춰져요', '보낸 응원 목록에서 아이가 읽었는지 보여줘요'], [('p_goal', ''), ('cheer_pick', '응원 카드')]),
  ('P-04', '레포트', 'p_report', '하단 탭', ['아이 기입장 기록을 바탕으로 한 달 동안의 소비, 퀴즈, 모으기, 투자를 정리해요', '소비 분석에 기록 꾸준함(최근 4주 기록한 날, 연속 기록, 기분 · 한 줄 일기 수)을 보여줘요', '코치 한마디와 대화 가이드를 탭으로 나눠 보여줘요. 코치는 앱 속 가상 캐릭터이고 학위나 자격을 내세우지 않아요', '아이의 성장 키워드와 성향을 알려줘요', '영역 점수는 모두 \'점\' 단위예요. 모으기 금액은 아이가 모은 돈과 보호자가 보태주기로 한 돈을 합쳐요. 투자 도전은 결과가 나온 사건 수 기준이에요 (한 사건에서 여러 회사를 추리해도 1건)'], [('p_report', '요약'), ('p_rp_spend', '소비'), ('p_rp_guide', '대화 가이드')]),
  ('P-05', '더보기', 'p_more', '하단 탭 · 상단 메뉴(≡)', ['보호자 프로필(아이디)을 보여줘요', '아이 주간 일기, 용돈 계약서, 가족 연결로 가요', '아이 랭킹 설정: 아이마다 랭킹 참여를 켜고 끌 수 있어요. 끄면 다른 친구에게 순위가 보이지 않고, 아이에게 알림이 가요', '체험 모드에서 시간 여행, 핀구 소개 영상(앱 안 재생), 핀구 소개 · 사용 가이드(/guide 새 창), 로그아웃을 해요'], [('p_more', ''), ('p_rank', '아이 랭킹 설정')]),
 ]),
 ('common', '공통', '아이와 보호자가 함께 쓰는 화면', [
  ('C-01', '용돈 계약서', 'contract', '더보기, 홈', ['용돈 금액과 주기, 약속을 정해요', '보호자가 보내면 아이가 서명하거나 수정을 제안해요', '서명이 끝나면 약속한 용돈날마다 알려주고, 아이 화면에 받았어? 카드가 떠요 (돈은 보호자가 직접 줘요)', '보호자와 연결되지 않은 아이는 계약서 대신 "가족 연결하러 가기" 안내가 나와요'], [('contract_new', '아이 화면'), ('p_contract', '보호자 화면'), ('contract_signed', '서명 완료'), ('k_contract_np', '보호자 연결 전')]),
  ('C-02', '주간 일기', 'diary', '기입장, 더보기, 홈 알림', ['일주일 동안 기입장에 적은 쓴 돈 · 받은 돈 · 모은 돈을 돌아보고 기분과 이유를 적어요', '이번 주 탭 맨 위에 배너가 떠요. 아직 안 썼으면 보라색 \'이번 주 일기를 써 볼까?\'(+40 경험치, 누르면 일기 쓰기 탭), 다 썼으면 초록색 \'이번 주 일기는 다 썼어!\'(누르면 지난 일기 탭). 보호자 화면에는 아이가 썼는지 알려주는 배너가 떠요', '보호자는 일기를 읽고 반응과 한마디를 남겨요', '이번 주에 쓴 돈이 없고 지난주 일기를 안 썼으면 지난주를 보여줘요. 이때 탭과 제목도 \'지난주\'로 바뀌어요'], [('diary_write', '쓰기'), ('diary_done', '완료'), ('p_diary', '보호자 화면')]),
  ('C-03', '가족 연결', 'family', '더보기', ['가족 코드를 만들거나 입력해서 연결해요', '아이는 보호자 아이디를 찾아 연결을 요청하고, 보호자가 승인해요', '보호자는 아이 아이디를 찾아 초대하고, 아이가 알림에서 수락해요', '아이 여러 명을 한 가족으로 연결할 수 있어요', '이미 다른 보호자와 연결된 아이는 초대할 수 없어요', '보호자는 연결을 끊을 수 있어요. 진행 중인 모으기, 용돈 계약, 주식 허락은 끝나고 기입장 기록은 남아요', '아이가 만든 코드는 보호자만 쓸 수 있어요. 다른 아이가 입력하면 막혀요', '아이가 있는 보호자는 다른 가족의 코드나 초대로 옮겨 갈 수 없어요 (아이를 우리 가족으로 초대해요)', '연결 안 된 아이에게는 연결하면 열리는 기능을 한 줄로 알려줘요'], [('k_family_np', '아이: 연결 전'), ('p_family', '보호자 화면'), ('p_found', '아이디로 찾기'), ('p_unlink', '연결 끊기'), ('k_family_inv', '아이: 초대 받음'), ('k_accepted', '연결 완료')]),
  ('C-04', '알림', 'noti', '상단 종 아이콘', ['용돈·기입장, 모으기, 핀구탐정, 가족, 성장·기타로 묶어서 보여줘요', '전체에서는 카테고리마다 최근 3개만 보여주고, 모두 보기로 펼쳐요', '위쪽 칩으로 한 카테고리만 골라 보고, 안 읽은 알림이 있으면 점으로 표시해요', '누르면 관련 화면으로 가요'], [('noti', '전체')]),
  ('C-05', '시간 여행', '시트', '오른쪽 아래 시계 버튼', ['하루, 일주일, 한 달 뒤로 날짜를 넘겨요', '그동안 생긴 일(약속 용돈날, 주식 결과, 모으기 마감)을 한 번에 보여줘요'], [('time_sheet', ''), ('warp_done', '넘긴 결과')]),
 ]),
]

IA = [
 ('시작', '#06194D', [('스플래시', []), ('서비스 소개', []), ('역할 선택', []), ('계정 만들기', ['아이디, 비밀번호', '캐릭터, 닉네임']), ('로그인', [])]),
 ('아이', '#348BFF', [
   ('홈', ['받았어? 카드', '기입장 카드']),
   ('기입장', ['용돈기입장 (주간 · 월간)', '기입장 적기', '사진 (선택)', '모으기', '용돈 부탁 카드', '주간 일기']),
   ('주식 (핀구탐정)', ['사건 수사', '주가 예측', '사건 결과', '허락 요청', '투자 일기 쓰고 채워달라고 하기']),
   ('퀴즈', ['퀴즈 풀기', '복습']),
   ('더보기', ['주간 일기', '용돈 계약서', '캐릭터 꾸미기', '나의 배지', '가족 연결', '알림'])]),
 ('보호자', '#FF7A5A', [
   ('홈', ['아이 선택 (여러 명)', '용돈 줬어요 기록', '주식 허락, 모의투자금 주기', '기록 반응']),
   ('기입장', ['아이 기입장', '모으기 승인 · 응원 카드', '용돈 부탁 카드 답하기']),
   ('레포트', ['요약', '코치 한마디', '소비', '퀴즈', '대화 가이드', '성장']),
   ('더보기', ['아이 주간 일기', '용돈 계약서', '가족 연결 (아이디 초대, 연결 끊기)', '알림'])]),
 ('체험 모드', '#BA67EC', [('시간 여행', ['하루, 일주일, 한 달']), ('소개 영상', []), ('소개 가이드', []), ('로그아웃', [])]),
]

MONEY = [
 ('기입장 기록', '실제 돈은 앱 밖에서 오가요', '#348BFF', ['핀구는 돈을 보관하거나 보내지 않아요 (충전 · 결제 없음)', '아이가 받은 돈, 쓴 돈, 모은 돈을 직접 적어요', '남은 돈은 적은 기록으로 계산한 숫자예요', '용돈 줬어요, 용돈 부탁 카드, 보태줄 돈은 모두 기록과 약속이에요']),
 ('모의투자금', '핀구탐정 전용 가짜 돈', '#FF7A5A', ['보호자가 주식 탐정을 허락하면서 처음 투자금을 줘요', '주식을 사고팔 때만 늘고 줄어요', '기입장 돈과 섞이지 않아요', '다 잃으면 투자 일기를 쓰고 다시 채워달라고 해요']),
 ('경험치', '보상은 모두 경험치로', '#52C17F', ['기입장 적기, 퀴즈, 일기, 모으기 성공, 사건 해결로 받아요', '레벨이 오르면 캐릭터 아이템이 열려요']),
]

SETTLE = [
 ('기입장', [('쓴 돈', '카테고리 · 물건 · 금액 · 필요해/갖고 싶어 · 기분 · 한 줄 일기 · 사진(선택)'), ('받은 돈', '누구에게 받았는지와 금액. 받았어? 카드로 적으면 그 카드는 사라져요'), ('모은 돈', '모으기 목표에 적으면 저금통이 채워져요. 남은 금액보다 많이 적을 수 없어요'), ('남은 돈', '받은 돈 − 쓴 돈 − 모은 돈 (기록 기준)'), ('지우기', '아이만 지울 수 있고, 모으기에 적은 돈은 저금통에서도 빠져요')]),
 ('용돈 줬어요', [('보호자 기록', '금액과 종류(용돈, 약속 용돈, 심부름 값, 세뱃돈, 선물)를 남기면 아이에게 받았어? 카드가 가요'), ('약속 용돈', '용돈 계약서의 용돈날이 되면 받았어? 카드를 자동으로 만들어요'), ('아직 못 받았어요', '아이가 누르면 카드가 사라지고 보호자에게 알림이 가요')]),
 ('용돈 부탁 카드', [('보내기', '금액, 이유, 한마디, 언제까지'), ('들어줄게 / 조금만', '정한 금액으로 받았어? 카드가 아이에게 가요'), ('다음에', '이유와 한마디가 아이에게 가요'), ('취소', '답을 받기 전에는 아이가 취소할 수 있어요')]),
 ('모으기', [('승인', '보호자가 보태줄 돈을 약속해요 (목표의 절반까지)'), ('모았어요 적기', '실제로 모은 만큼 기록해요'), ('성공', '모은 돈 + 보태줄 돈이 목표에 닿으면 성공, 경험치 100'), ('모은 돈으로 샀어요', '기입장에 쓴 돈으로 남아요. 끝난 모으기의 기록은 지울 수 없어요'), ('그만두기, 기한 종료', '기록은 남고 돌려주는 돈은 없어요')]),
 ('보호자 없는 아이', [('막히는 기능', '용돈 부탁 카드 · 모으기 만들기 · 용돈 계약서 · 주식 탐정은 "먼저 보호자와 연결해요" 안내 후 가족 연결로 가요'), ('되는 기능', '용돈기입장, 퀴즈, 주간 일기, 랭킹(전체·같은 나이)은 그대로 할 수 있어요')]),
 ('가족 연결 끊기', [('모으기', '진행 중인 모으기는 끝나요'), ('용돈 계약', '계약이 끝나고 용돈날 알림이 멈춰요'), ('기입장', '기록은 그대로 남아요'), ('핀구탐정', '허락이 풀려요. 남은 모의투자금은 그대로 있어요')]),
 ('핀구탐정', [('허락', '보호자와 연결되지 않았거나 허락 전이면 사건을 열 수 없어요'), ('투자금', '보호자가 허락하며 정한 금액만큼 모의투자금 +'), ('사기', '모의투자금 −, 모자라면 수량을 줄여요'), ('다시 채우기', '1만 원 아래일 때만 요청할 수 있고, 느낀 점과 다음 계획을 써야 해요'), ('결과', '다음 날 주가가 바뀌고, 맞히면 경험치 50'), ('팔기', '지금 가격으로 팔아서 모의투자금 +')]),
]

FLOWS = [
 ('처음 시작', ['서비스 소개', '역할 선택', '계정 만들기', '홈']),
 ('용돈기입장', ['보호자 용돈 줬어요', '아이 받았어? 카드', '받은 돈 적기', '쓴 돈 적기', '보호자 반응', '주간 일기']),
 ('용돈 부탁 카드', ['아이 카드 보내기', '보호자 알림', '들어줄게 / 조금만 / 다음에', '받았어? 카드 또는 거절 이유']),
 ('모으기', ['새 모으기', '보호자 승인 · 보태줄 돈', '모았어요 적기', '응원 카드', '성공', '모은 돈으로 샀어요', '돌아보기']),
 ('핀구탐정', ['사건 읽기', '단서 모으기', '회사 고르기', '주가 예측', '시간 여행', '사건 결과']),
 ('주식 허락과 투자 일기', ['가족 연결', '허락 요청', '보호자 허락과 투자금', '투자', '1만 원 아래', '투자 일기 쓰기', '보호자가 읽고 채워주기']),
 ('가족 연결 (보호자가 초대)', ['아이디 검색', '초대 보내기', '아이 알림', '수락', '같은 가족']),
 ('가족 연결 (아이가 요청)', ['보호자 아이디 검색', '연결 요청', '보호자 알림', '승인', '같은 가족']),
 ('퀴즈', ['퀴즈 지도', '퀴즈 목록', '문제', '힌트', '다시 풀기', '정답과 설명']),
 ('용돈 계약', ['보호자 작성', '아이 서명', '용돈날 알림', '받았어? 카드']),
]

COLORS = [('Sky', '#348BFF'), ('Dark', '#06194D'), ('Yellow', '#FFF061'), ('Pink', '#FFA6FF'), ('Orange', '#FF7A5A'), ('Purple', '#BA67EC'), ('Green', '#52C17F'), ('Red', '#F25555')]

# ── HTML ──
def shots(lst):
    o = []
    for n, cap in lst:
        s = img(n)
        if not s: continue
        o.append(f'<figure><img src="{s}" alt="" loading="lazy"><figcaption>{E(cap)}</figcaption></figure>')
    return ''.join(o)

rows, detail = [], []
for gid, gname, gdesc, scr in GROUPS:
    detail.append(f'<h3 class="gh" id="g-{gid}">{E(gname)}<span>{E(gdesc)}</span></h3>')
    for sid, name, route, entry, feats, sh in scr:
        rows.append(f'<tr><td><code>{sid}</code></td><td><b>{E(name)}</b></td><td>{E(gname)}</td><td>{E(entry)}</td><td>{E(feats[0])}</td></tr>')
        detail.append(f'''<article class="scr" id="{sid}"><div class="sh">{shots(sh)}</div><div class="tx"><code>{sid}</code><h4>{E(name)}</h4>
<dl><dt>진입</dt><dd>{E(entry)}</dd><dt>라우트</dt><dd><code>{E(route)}</code></dd></dl><ul>{''.join(f"<li>{E(f)}</li>" for f in feats)}</ul></div></article>''')

ia = ''.join(f'''<div class="iac"><div class="iah" style="background:{c}">{E(t)}</div>{''.join(f'<div class="ian"><b>{E(n)}</b>{"".join(f"<span>{E(x)}</span>" for x in ch)}</div>' for n, ch in nodes)}</div>''' for t, c, nodes in IA)
money = ''.join(f'''<div class="mn" style="--c:{c}"><b>{E(t)}</b><em>{E(s)}</em><ul>{''.join(f"<li>{E(x)}</li>" for x in li)}</ul></div>''' for t, s, c, li in MONEY)
settle = ''.join(f'''<div class="st"><h4>{E(t)}</h4><table>{''.join(f"<tr><th>{E(a)}</th><td>{E(b)}</td></tr>" for a, b in li)}</table></div>''' for t, li in SETTLE)
flows = ''.join(f'''<div class="fl"><b>{E(t)}</b><div>{''.join(f"<span>{E(x)}</span>" for x in li)}</div></div>''' for t, li in FLOWS)
colors = ''.join(f'<div class="sw"><i style="background:{v}"></i><b>{n}</b><code>{v}</code></div>' for n, v in COLORS)
n_scr = sum(len(g[3]) for g in GROUPS)

page = f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>핀구 화면설계서</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>
:root{{--sky:#348BFF;--dark:#06194D;--g50:#F7F8FA;--g100:#F0F2F5;--g200:#E4E7EC;--g500:#8B95A1;--g700:#4E5968;--g900:#191F28}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{font-family:'Pretendard Variable',Pretendard,-apple-system,sans-serif;color:var(--g900);background:#fff;word-break:keep-all;line-height:1.6;-webkit-font-smoothing:antialiased}}
.top{{position:sticky;top:0;z-index:10;background:rgba(255,255,255,.92);backdrop-filter:blur(12px);border-bottom:1px solid var(--g100)}}
.top .in{{max-width:1120px;margin:0 auto;display:flex;align-items:center;gap:20px;padding:12px 24px}}
.brand{{display:flex;align-items:center;gap:8px;font-weight:800;font-size:16px;white-space:nowrap}}.brand img{{width:30px}}
nav{{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none}}
nav a{{color:var(--g500);font-size:14px;font-weight:700;text-decoration:none;padding:7px 11px;border-radius:9px;white-space:nowrap}}nav a:hover{{background:var(--g100);color:var(--g900)}}
main{{max-width:1120px;margin:0 auto;padding:0 24px 120px}}
section{{padding-top:72px}}
.eb{{font-size:13px;font-weight:800;color:var(--sky);letter-spacing:.02em}}
h2{{font-size:30px;letter-spacing:-.03em;line-height:1.3;margin-top:6px}}
.lead{{color:var(--g700);font-size:16px;margin-top:10px}}
.hero{{display:grid;grid-template-columns:1.3fr 1fr;gap:32px;align-items:center;padding-top:56px}}
.hero h1{{font-size:44px;letter-spacing:-.04em;line-height:1.2;margin-top:8px}}
.hero .pg{{display:flex;justify-content:center;gap:6px}}.hero .pg img{{width:140px}}
.kpi{{display:flex;gap:10px;margin-top:22px;flex-wrap:wrap}}
.kpi div{{background:var(--g50);border-radius:14px;padding:12px 16px}}.kpi b{{display:block;font-size:22px}}.kpi span{{font-size:13px;color:var(--g500);font-weight:600}}
.feat{{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-top:22px}}
.feat div{{background:var(--g50);border-radius:18px;padding:18px 16px}}.feat img{{width:56px;height:56px;object-fit:contain}}
.feat b{{display:block;margin-top:8px;font-size:16px}}.feat p{{font-size:13.5px;color:var(--g700);margin-top:4px}}
.money{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:22px}}
.mn{{border-radius:18px;padding:20px;border:2px solid color-mix(in srgb,var(--c) 30%,#fff);background:color-mix(in srgb,var(--c) 6%,#fff)}}
.mn b{{font-size:20px;color:var(--c)}}.mn em{{display:block;font-style:normal;font-weight:700;font-size:14px;margin-top:2px}}
.mn ul,.scr ul{{margin-top:10px;padding-left:18px;font-size:14px;color:var(--g700)}}.mn li,.scr li{{margin-top:4px}}
.ia{{display:grid;grid-template-columns:.8fr 1.3fr 1.3fr .9fr;gap:14px;margin-top:22px;align-items:start}}
.iac{{display:flex;flex-direction:column;gap:8px}}
.iah{{color:#fff;font-weight:800;border-radius:12px;padding:10px 14px;font-size:15px}}
.ian{{background:var(--g50);border-radius:12px;padding:10px 14px}}.ian b{{display:block;font-size:14.5px}}
.ian span{{display:inline-block;font-size:12.5px;color:var(--g700);background:#fff;border:1px solid var(--g200);border-radius:7px;padding:1px 8px;margin:6px 4px 0 0}}
.note{{margin-top:14px;font-size:14px;color:var(--g700);background:var(--g50);border-radius:12px;padding:12px 16px}}
table{{border-collapse:collapse;width:100%}}
.list{{margin-top:22px;font-size:14px}}.list th{{text-align:left;font-size:12.5px;color:var(--g500);font-weight:700;padding:10px 12px;border-bottom:2px solid var(--g200)}}
.list td{{padding:11px 12px;border-bottom:1px solid var(--g100);vertical-align:top}}.list td:nth-child(3),.list td:nth-child(4){{color:var(--g700);white-space:nowrap}}
code{{font-family:ui-monospace,Menlo,monospace;font-size:12px;color:var(--sky);font-weight:700}}
.gh{{font-size:22px;margin-top:48px;padding-bottom:10px;border-bottom:2px solid var(--g900);display:flex;align-items:baseline;gap:12px}}.gh span{{font-size:14px;color:var(--g500);font-weight:600}}
.scr{{display:grid;grid-template-columns:1fr 280px;gap:28px;padding:28px 0;border-bottom:1px solid var(--g100)}}
.sh{{display:flex;gap:14px;overflow-x:auto;padding-bottom:6px}}
figure{{flex:none;width:200px}}figure img{{width:200px;border-radius:22px;border:1px solid var(--g200);box-shadow:0 6px 18px rgba(6,25,77,.08);display:block;cursor:zoom-in}}
figcaption{{font-size:12.5px;color:var(--g500);font-weight:600;text-align:center;margin-top:8px;min-height:1em}}
.tx h4{{font-size:20px;margin-top:2px}}
.tx dl{{display:grid;grid-template-columns:48px 1fr;gap:3px 8px;margin-top:10px;font-size:13.5px}}.tx dt{{color:var(--g500);font-weight:700}}
.settle{{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:22px}}
.st{{background:var(--g50);border-radius:18px;padding:18px 20px}}.st h4{{font-size:17px}}
.st table{{margin-top:8px;font-size:14px}}.st th{{text-align:left;width:118px;color:var(--g700);font-weight:700;padding:7px 0;vertical-align:top}}.st td{{padding:7px 0;border-top:0}}
.st tr+tr th,.st tr+tr td{{border-top:1px solid var(--g200)}}
.flows{{margin-top:22px;display:flex;flex-direction:column;gap:10px}}
.fl{{display:grid;grid-template-columns:110px 1fr;align-items:center;gap:12px;background:var(--g50);border-radius:14px;padding:12px 16px}}
.fl b{{font-size:15px}}.fl div{{display:flex;flex-wrap:wrap;gap:6px;align-items:center}}
.fl span{{background:#fff;border:1px solid var(--g200);border-radius:9px;padding:4px 10px;font-size:13.5px;font-weight:600}}
.fl span+span::before{{content:'';display:inline-block;width:6px;height:6px;border-top:2px solid var(--g500);border-right:2px solid var(--g500);transform:rotate(45deg);margin:0 10px 1px -14px;position:relative;left:-4px}}
.fl span+span{{margin-left:12px}}
.colors{{display:grid;grid-template-columns:repeat(8,1fr);gap:10px;margin-top:22px}}
.sw i{{display:block;height:64px;border-radius:14px;border:1px solid var(--g200)}}.sw b{{display:block;font-size:14px;margin-top:6px}}.sw code{{color:var(--g500)}}
.ds{{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px}}.ds div{{background:var(--g50);border-radius:16px;padding:16px 18px;font-size:14px;color:var(--g700)}}.ds b{{color:var(--g900);display:block;font-size:15px;margin-bottom:4px}}
.vw{{position:fixed;inset:0;background:rgba(240,242,245,.8);backdrop-filter:blur(10px);display:none;place-items:center;z-index:50;cursor:zoom-out}}.vw.on{{display:grid}}.vw img{{max-height:92vh;border-radius:28px;box-shadow:0 20px 60px rgba(6,25,77,.2)}}
@media(max-width:820px){{
 main{{padding:0 16px 80px}}.top .in{{padding:10px 16px}}.brand span{{display:none}}
 .hero{{grid-template-columns:1fr}}.hero h1{{font-size:32px}}.hero .pg img{{width:96px}}
 .feat{{grid-template-columns:1fr 1fr}}.money,.settle,.ds{{grid-template-columns:1fr}}.ia{{grid-template-columns:1fr 1fr}}
 .scr{{grid-template-columns:1fr;gap:14px}}.tx{{order:-1}}figure{{width:160px}}figure img{{width:160px;border-radius:18px}}
 .colors{{grid-template-columns:repeat(4,1fr)}}.list td:nth-child(3),.list th:nth-child(3),.list td:nth-child(5),.list th:nth-child(5){{display:none}}
 .fl{{grid-template-columns:1fr}}h2{{font-size:24px}}
}}
{ERD_CSS}</style></head><body>
<header class="top"><div class="in"><div class="brand"><img src="{asset('p_main')}" alt=""><span>핀구 화면설계서</span></div>
<nav><a href="#ov">개요</a><a href="#money">돈의 종류</a><a href="#ia">IA</a><a href="#list">화면 목록</a><a href="#screens">화면 상세</a><a href="#settle">기록 규칙</a><a href="#erd">ERD</a><a href="#meta">메타데이터</a><a href="#flow">주요 흐름</a><a href="#ds">디자인</a></nav></div></header>
<main>
<section id="ov" class="hero" style="padding-top:56px"><div><div class="eb">2026년 12월 21일 기준</div><h1>핀구 화면설계서</h1>
<p class="lead">아이와 보호자가 함께 쓰는 금융 교육 앱이에요.<br>받은 돈, 쓴 돈을 용돈기입장에 직접 적고, 모으기와 투자를 연습하며 돈을 배워요. 앱에서 실제 돈은 오가지 않아요.</p>
<div class="note">체험 계정: 보호자 pingu1, 아이 pingu2와 pingu3 (비밀번호 모두 1234). 아이 두 명이 연결돼 있고 샘플 데이터가 들어 있어요.</div>
<div class="kpi"><div><b>{n_scr}</b><span>화면</span></div><div><b>2</b><span>사용자 (아이, 보호자)</span></div><div><b>5 / 4</b><span>아이 탭 / 보호자 탭</span></div></div></div>
<div class="pg"><img src="{asset('p_main')}" alt=""><img src="{asset('p_det')}" alt=""><img src="{asset('p_coinpig')}" alt=""></div></section>
<section style="padding-top:40px"><div class="eb">핵심 기능</div><h2>다섯 가지로 돈을 배워요</h2><div class="feat">
<div><img src="{asset('o_coinup')}" alt=""><b>용돈기입장</b><p>받은 돈, 쓴 돈을 그림 카드로 쉽게 적고 돌아봐요</p></div>
<div><img src="{asset('o_piggy')}" alt=""><b>모으기</b><p>목표를 정해 돈을 모으고 보호자가 응원해요</p></div>
<div><img src="{asset('p_det_mag')}" alt=""><b>핀구탐정</b><p>사건 속 단서로 주가를 추리하는 모의투자예요</p></div>
<div><img src="{asset('o_q')}" alt=""><b>퀴즈 지도</b><p>전국 8개 도시를 여행하며 금융 개념을 풀어요</p></div>
<div><img src="{asset('o_diary')}" alt=""><b>일기와 레포트</b><p>한 주를 돌아보고 보호자는 한 달 성장을 봐요</p></div></div></section>

<section id="money"><div class="eb">돈의 종류</div><h2>앱에서 돈은 오가지 않아요</h2><p class="lead">실제 돈은 보호자가 직접 건네고 아이는 기입장에 적어요. 보상은 경험치로, 투자 연습은 모의투자금으로만 해요.</p><div class="money">{money}</div></section>

<section id="ia"><div class="eb">Information Architecture</div><h2>IA</h2><p class="lead">역할에 따라 하단 탭이 달라요. 체험 모드는 두 역할 모두 더보기에 있어요.</p><div class="ia">{ia}</div>
<div class="note">오른쪽 아래 시계 버튼(시간 여행)과 상단 알림 · 메뉴(≡, 더보기로 이동)는 모든 탭에서 쓸 수 있어요.</div></section>

<section id="list"><div class="eb">Screen List</div><h2>화면 목록</h2><table class="list"><thead><tr><th>ID</th><th>화면</th><th>구분</th><th>진입</th><th>역할</th></tr></thead><tbody>{''.join(rows)}</tbody></table></section>

<section id="screens"><div class="eb">Screens</div><h2>화면 상세</h2><p class="lead">모두 현재 앱에서 캡처한 화면이에요. 이미지를 누르면 크게 볼 수 있어요.</p>{''.join(detail)}</section>

<section id="settle"><div class="eb">Settlement</div><h2>기록 규칙</h2><p class="lead">기입장, 용돈 기록, 용돈 부탁 카드, 모으기가 어떻게 남는지 정리했어요.</p><div class="settle">{settle}</div></section>

<section id="erd"><div class="eb">Entity Relationship</div><h2>DB 구조 (ERD)</h2><p class="lead">실제 DB에서 바로 뽑은 구조예요. 사용 중인 테이블 {ERD_STATS[0]}개, 예비 테이블 {ERD_STATS[1]}개, 컬럼 {ERD_STATS[2]}개, 연결(외래키) {ERD_STATS[3]}개.<br>영역별로 색을 나눴고, 각 컬럼 옆에 한글명을 붙였어요.</p>{ERD_HTML}</section>

<section id="meta"><div class="eb">Metadata</div><h2>메타데이터</h2><p class="lead">테이블마다 컬럼의 한글명, 타입, 키, 필수 여부, 설명을 정리했어요. 상태처럼 정해진 값이 있는 컬럼은 가능한 값도 같이 적었어요.</p>{META_HTML}</section>

<section id="flow"><div class="eb">User Flow</div><h2>주요 흐름</h2><div class="flows">{flows}</div></section>

<section id="ds"><div class="eb">Design System</div><h2>디자인</h2><div class="colors">{colors}</div>
<div class="ds"><div><b>글꼴</b>Pretendard. 제목 26~30px, 본문 15px, 보조 13px. 줄바꿈은 단어 단위로 맞춰요.</div>
<div><b>화면 구성</b>상단 헤더, 본문, 하단 버튼, 하단 탭. 랭킹 · 알림 · 주간 일기 같은 하위 화면에서도 하단 탭이 그대로 보여요. 한 화면에는 질문 하나만 둬요.</div>
<div><b>캐릭터와 아이콘</b>3D 핀구 캐릭터와 직접 만든 3D 아이콘을 써요. 작은 표시는 선 아이콘으로 그려요.</div>
<div><b>피드백</b>성공하면 축하 팝업과 효과, 틀리면 흔들림과 힌트 팝업. 배경은 어둡게 덮지 않고 흐리게 해요.</div></div></section>
</main>
<div class="vw" id="vw" onclick="this.classList.remove('on')"><img id="vwi" alt=""></div>
<script>{ERD_JS}
document.querySelectorAll('figure img').forEach(i=>i.onclick=()=>{{vwi.src=i.src;vw.classList.add('on')}});</script>
</body></html>'''
open(OUT, 'w', encoding='utf-8').write(page)
print(OUT, round(len(page) / 1e6, 2), 'MB', n_scr, 'screens')
