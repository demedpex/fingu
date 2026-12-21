# 핀구 관리자 화면설계서 생성기 — 지금 운영 중인 관리자 화면을 실제 캡처와 함께 한 파일로 정리해요
# 실행: python3 tools/admin_spec.py  →  핀구_관리자_화면설계서.html  (관리자 화면 /admin-spec 에서 열려요)
import base64, os, html, io
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(R, '핀구_관리자_화면설계서.html')
SHOTS = os.path.join(R, 'tools', 'admin_shots')
E = html.escape
AS_OF = '2026년 12월 18일'

def _icon():
    im = Image.open(os.path.join(R, 'web', 'public', 'icon-512.png')).convert('RGBA').resize((96, 96), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
ICON = _icon()
def shot(n): return 'data:image/jpeg;base64,' + base64.b64encode(open(os.path.join(SHOTS, n + '.jpg'), 'rb').read()).decode()

SKY, NAVY, ORG, GRN, PUR, AMB, RED, GRY = '#348BFF', '#06194D', '#FF7A5A', '#2E9E5B', '#9B5DE5', '#E8A100', '#E5484D', '#8B95A1'

# ───────── 역할 · 권한 (server/admin.mjs PERM 그대로) ─────────
ROLES = [('최고 관리자', 'super'), ('콘텐츠 편집자', 'editor'), ('운영(CS)', 'cs'), ('분석가', 'analyst')]
PERMS = [
 ('퀴즈판·예비 문제·그림 보기', 'quiz.read', 'super editor cs analyst'),
 ('퀴즈판·예비 문제·그림 만들기·고치기', 'quiz.edit', 'super editor'),
 ('발행 · 반려 · 보관', 'quiz.publish', 'super'),
 ('대시보드 · 통계 보기', 'stats.read', 'super editor cs analyst'),
 ('관리자 초대 · 역할 · 잠금', 'admin.manage', 'super'),
 ('감사 로그 보기', 'audit.read', 'super'),
 ('내 계정 (비밀번호 · 2단계 인증)', '-', 'super editor cs analyst'),
]

# ───────── 메뉴 ─────────
IA = [
 ('대시보드', NAVY, [('대시보드', ['핵심 숫자', '확인할 일', '진행 중 퀴즈판'])]),
 ('콘텐츠', SKY, [('퀴즈판', ['목록', '편집 · 미리보기', '검수 · 발행 · 보관', '그림 첨부', '예비 문제 가져오기']), ('예비 문제와 그림', ['예비 문제', '그림 보관함', '사용여부'])]),
 ('통계', GRN, [('퀴즈 성과', ['도시별 도달', '주제별 정답률', '문제별 결과']), ('회원 통계', ['가입', '나이대', '성장 단계', '재방문']), ('학습과 행동 통계', ['소비', '저축 목표', '모의 주식', '경험치'])]),
 ('설정', PUR, [('관리자와 권한', ['역할별 권한']), ('감사 로그', []), ('내 계정', ['비밀번호', '2단계 인증'])]),
 ('문서', ORG, [('관리자 화면설계서', ['이 문서']), ('앱 화면설계서', ['/spec'])]),
]

# ───────── 화면 (ID, 이름, 경로, 권한, 캡처, 설명) ─────────
SCREENS = [
 ('A-01', '로그인', '/admin', '모든 관리자', 'login', [
  '관리자 계정은 앱 회원 계정과 따로 있어요.',
  '2단계 인증(OTP)을 켠 계정은 6자리 코드를 한 번 더 넣어요.',
  '비밀번호를 5번 틀리면 30분 동안 잠겨요.',
  '임시 비밀번호로 처음 들어오면 비밀번호를 바꿔야 다음으로 넘어가요.',
  '로그인은 12시간 유지돼요. 비밀번호를 바꾸거나 계정을 잠그면 기존 로그인이 모두 끊겨요.']),
 ('A-02', '대시보드', '/admin/dashboard', '모든 관리자', 'dash', [
  '위쪽 6개 숫자: 전체 회원, 오늘 활동한 회원, 주간 활동(WAU), 신규 가입, 가족 연결률, 퀴즈 정답률. 지난 기간과 비교한 변화가 함께 나와요.',
  '기간을 고르고, 체험 가족은 빼고 셀 수 있어요.',
  '일간 활동 회원을 아이와 보호자로 나눠 그려요.',
  '확인할 일: 검수를 기다리는 판, 작성 중인 판, 발행 예약된 판(적용 달이 아직 오지 않은 발행 판)을 모아 보여주고 누르면 그 화면으로 가요.',
  '지금 진행 중인 퀴즈판의 도시별 도달률(참여한 아이 중 그 칸까지 푼 비율)을 보여줘요.',
  '용돈기입장(아이가 직접 적은 썼어요 기록 중 꼭 필요해서 쓴 것과 갖고 싶어서 쓴 것의 비율, 기록한 아이 비율), 모으기 성공률, 탐정 허락률, 예측 적중률을 보여줘요.']),
 ('A-03', '퀴즈판 목록', '/admin/sets', '보기: 모든 관리자', 'sets', [
  '상태 탭: 전체, 검수 대기, 작성 중, 발행, 보관. 탭마다 개수가 붙어요.',
  '목록 항목: 퀴즈판 이름, 대상 나이대, 적용 달, 상태, 채운 칸(8칸 중), 참여한 아이, 평균 정답률, 마지막 수정.',
  '[+ 새 퀴즈판]에서 적용 달, 대상 나이대(전체, 초등 저학년, 초등 고학년, 중학생), 이름을 정해요.',
  '아래 안내문: 앱에 어떤 판이 나오는지 설명해요. 자세한 규칙은 ‘퀴즈 운영 규칙’에 있어요.']),
 ('A-04', '퀴즈판 편집', '/admin/set/:id', '고치기: 최고 관리자 · 콘텐츠 편집자', 'setedit', [
  '왼쪽은 8개 도시 칸이에요(1 서울 ~ 8 제주). 다 채운 칸에는 체크가 붙고, 빠진 내용이 있으면 표시돼요. 8번은 보통 서술형 보너스 칸이에요.',
  '입력 항목: 주제, 문제 유형(OX, 객관식, 서술형), 경험치(5~100), 문제(120자), 보기(객관식 2~4개), 힌트, 정답 설명, 그림.',
  '오른쪽 미리보기는 아이 앱 화면과 같은 모양이에요. 문제, 힌트, 정답 화면을 바꿔 볼 수 있어요.',
  '위쪽 버튼은 판 상태에 따라 달라져요: 검수 요청, 발행, 반려, 발행 취소, 복제, 보관.',
  '발행 중인 판은 저장하면 앱에 바로 반영돼요. 화면 위에 노란 안내가 떠요.',
  '저장하지 않고 다른 칸이나 메뉴로 가면 확인 창이 떠요.',
  '[칸 비우기]로 그 칸의 문제를 지울 수 있어요. 발행 중인 판이나 이미 푼 기록이 있는 문제는 지울 수 없어요.']),
 ('A-05', '그림 첨부', '퀴즈판 편집 · 그림', '고치기: 최고 관리자 · 콘텐츠 편집자', 'imgpick', [
  '[기본 그림]은 앱에 들어 있는 그림, [올린 그림]은 관리자가 올린 그림이에요.',
  '파일을 고르거나, 끌어다 놓거나, 붙여넣기(⌘V)로 올려요.',
  '올릴 때 브라우저에서 600px 이하 WebP로 줄여요. WebP, PNG, JPEG, GIF만 되고 1.5MB까지예요.',
  '사용여부가 켜진 그림만 목록에 보여요.',
  '그림을 비워 두면 주제별 기본 그림이 나와요.']),
 ('A-06', '예비 문제 가져오기', '퀴즈판 편집 · [예비 문제 가져오기]', '고치기: 최고 관리자 · 콘텐츠 편집자', 'bankpick', [
  '사용여부가 켜진 예비 문제만 목록에 나와요.',
  '주제, 유형, 검색어로 걸러요. 처음 열면 지금 칸과 같은 유형만 보여요.',
  '문제를 고르고 확인하면 지금 칸에 내용이 채워져요. [이 칸 저장]을 눌러야 반영돼요.',
  '저장하면 그 예비 문제의 ‘쓴 횟수’가 1 올라가요.']),
 ('A-07', '예비 문제', '/admin/bank', '보기: 모든 관리자 · 고치기: 최고 관리자 · 콘텐츠 편집자', 'bank', [
  '퀴즈판에 가져다 쓸 문제를 모아 두는 곳이에요.',
  '필터: 사용여부(전체, 사용, 미사용), 주제, 유형, 문제·메모 검색.',
  '목록 항목: 사용여부 토글, 주제, 유형, 문제(그림 포함), 정답, 쓴 횟수, 메모, 마지막 수정.',
  '토글을 누르면 그 자리에서 사용여부가 바뀌어요. 줄을 누르면 편집 창이 열려요.',
  '지금 등록된 예비 문제: 20개.']),
 ('A-08', '예비 문제 편집', '/admin/bank · 편집 창', '고치기: 최고 관리자 · 콘텐츠 편집자', 'bankedit', [
  '퀴즈판 편집과 같은 입력 항목을 쓰고, 메모(관리자만 봄, 예: 추천 나이대)와 사용여부가 더 있어요.',
  '오른쪽에서 아이 화면 미리보기를 봐요.',
  '빠진 내용(문제, 보기, 정답, 정답 설명 등)이 있으면 저장되지 않아요.']),
 ('A-09', '그림 보관함', '/admin/bank?tab=img', '보기: 모든 관리자 · 고치기: 최고 관리자 · 콘텐츠 편집자', 'media', [
  '관리자가 올린 그림을 카드로 보여줘요. 크기, 용량, 몇 개 문제에서 쓰는지 나와요.',
  '여러 장을 한 번에 끌어다 올릴 수 있어요. 처음 이름은 파일 이름에서 따와요.',
  '이름을 누르면 바꿀 수 있어요.',
  '사용여부를 끄면 그림 고르기 목록에서 빠져요. 이미 그 그림을 쓰는 문제는 그대로예요.',
  '문제에서 쓰고 있는 그림은 지울 수 없어요.',
  '지금 등록된 그림: 10장(ATM, 계산기, 환전, 이자, 휴대폰 결제, 가격표, 영수증, 금고, 세금, 보험).']),
 ('A-10', '주간 랭킹', '/admin/rank', '보기: 모든 관리자 · 숨기기: 최고 관리자 · 운영(CS)', 'rank', [
  '주를 골라 봐요. 지난 주는 확정된 순위, 이번 주는 진행 중 순위예요.',
  '위쪽 숫자: 참여한 아이, 평균 점수(1위 점수), 보호자가 끈 아이, 운영 숨김.',
  '요일별 점수(한국 시간)와 활동별 점수를 막대로 보여줘요.',
  '순위 표: 아이, 나이대, 레벨, 점수, 활동별 점수, 최대 도달(하루 최대 점수를 채운 횟수), 상태. 순위 밖(끔·숨김)이나 최대 도달 10번 이상만 걸러 볼 수 있고 CSV로 내려받아요.',
  '[숨기기]: 부적절한 닉네임이나 부정이 의심되면 이유를 적고 랭킹에서 숨겨요. 감사 로그에 남고 [다시 보이기]로 되돌려요.',
  '지난 주 1~3등 기록과 점수 규칙을 보여줘요.']),
 ('A-11', '퀴즈 성과', '/admin/quiz-stats', '모든 관리자', 'qstat', [
  '퀴즈판과 기간을 골라 봐요.',
  '위쪽 숫자: 참여한 아이, 8칸 완주, 첫 시도 정답률(서술형 제외), 힌트 뒤 정답률.',
  '도시별 도달 인원을 막대로 보여줘요. 몇 명이 그 칸까지 풀었는지 나와요.',
  '주제별 첫 시도 정답률을 보여줘요.',
  '문제별 결과: 도달, 첫 시도 정답률, 힌트 뒤 정답률, 많이 고른 오답을 보여줘요. 오답은 보기 글자(객관식)나 O/X로 보여주고, 서버가 보기에 없는 답은 받지 않아 통계에 엉뚱한 값이 섞이지 않아요. [문제 보기]를 누르면 편집 화면으로 가요. CSV로 내려받을 수 있어요.']),
 ('A-12', '회원 통계', '/admin/user-stats', '모든 관리자', 'ustat', [
  '위쪽 숫자: 아이, 보호자, 가족 수, 주간 활동 회원.',
  '날짜별 가입 수를 아이와 보호자로 나눠 그려요.',
  '아이 나이대 비율, 아이 레벨 분포를 보여줘요.',
  '아이 성장 단계: 가입, 보호자 연결, 기입장 첫 기록, 기록한 날 7일+, 용돈 계약, 퀴즈 참여, 저축 목표, 모의 주식 허락 순서로 몇 %까지 왔는지 보여줘요.',
  '가입 주별 재방문: 가입한 주를 기준으로 k주 뒤에도 앱을 쓴 비율이에요.']),
 ('A-13', '학습과 행동 통계', '/admin/learn-stats', '모든 관리자', 'lstat', [
  '위쪽 숫자: 기입장 기록 수(썼어요 · 받았어요 · 모았어요), 꼭 필요한 것 비율, 기분 · 한 줄 일기 남긴 비율(사진 첨부율), 꾸준히 기록하는 아이(최근 7일 중 4일 이상), 탐정 노트 적중률.',
  '첫 기록 후 주차별 ‘꼭 필요한 것’ 비율(아이가 직접 적은 썼어요 기록, 앱 안 날짜 기준)이에요.',
  '많이 쓴 곳(카테고리), 용돈 부탁 카드 상태(답 기다림, 들어줌, 조금만, 받고 기록, 거절, 취소)와 많이 쓴 이유 · 거절 이유, 저축 목표 상태(진행 중, 성공, 구매 완료, 실패, 포기)를 보여줘요.',
  '퀴즈를 잘 푸는 아이(정답률 70% 이상)와 그 외 아이의 소비를 비교해요.',
  '모의 주식: 해보고 싶다고 요청, 보호자 허락, 탐정 노트 적중을 단계별로 보여줘요.',
  '경험치를 어디서 얻었는지(퀴즈, 모의 주식, 일기, 저축 목표) 보여줘요.']),
 ('A-14', '관리자와 권한', '/admin/admins', '최고 관리자', 'admins', [
  '관리자 목록: 이름, 아이디, 역할, 2단계 인증, 마지막 로그인, 상태.',
  '[+ 관리자 초대]로 아이디, 이름, 역할을 정하면 임시 비밀번호가 만들어져요.',
  '역할을 바꾸거나 계정을 잠글 수 있어요.',
  '역할별 권한표를 같은 화면에서 보여줘요.',
  '회원 개인정보(이름, 연락처)는 어떤 역할에도 보이지 않아요. 통계는 모두 묶음 숫자로만 보여요.']),
 ('A-15', '감사 로그', '/admin/audit', '최고 관리자', 'audit', [
  '관리자가 한 모든 작업이 남아요: 로그인, 퀴즈판·문제 수정, 발행, 예비 문제, 그림, 관리자 관리.',
  '기간, 관리자, 작업 종류로 걸러요.',
  '[자세히]를 누르면 바꾸기 전과 후의 내용을 볼 수 있어요.',
  '화면이나 API에서 로그를 고치거나 지울 수 없어요.']),
 ('A-16', '내 계정', '/admin/account', '모든 관리자', 'account', [
  '비밀번호를 바꿔요(영문과 숫자를 섞어 8~64자).',
  '2단계 인증(OTP)을 켜고 꺼요. 인증 앱으로 QR을 찍고 6자리 코드로 확인해요.']),
]

STATES = [('작성 중', 'draft', GRY), ('검수 대기', 'review', AMB), ('발행', 'published', GRN), ('보관', 'archived', NAVY)]
FLOW = [
 ('작성 중 → 검수 대기', '검수 요청', '편집자 이상 · 8칸이 모두 채워져 있어야 해요'),
 ('검수 대기 → 작성 중', '반려', '최고 관리자 · 반려 사유를 꼭 적어요'),
 ('작성 중 / 검수 대기 → 발행', '발행', '최고 관리자 · 8칸이 모두 채워져 있어야 해요'),
 ('발행 → 보관 (자동)', '같은 달 · 같은 나이대에 새 판 발행', '먼저 발행돼 있던 판이 자동으로 보관돼요'),
 ('발행 → 작성 중', '발행 취소', '최고 관리자'),
 ('어느 상태든 → 보관', '보관', '최고 관리자 · 보관된 판은 다시 발행할 수 없어요'),
 ('작성 중 → 삭제', '삭제', '작성 중인 판만 지울 수 있어요'),
]
RULES = [
 ('앱에 나오는 판', ['가족의 앱 날짜가 속한 달까지 발행된 판 중 가장 최근 판이 나와요.', '같은 달에 아이 나이대 전용 판이 있으면 그 판을 ‘전체’ 판보다 먼저 보여줘요.', '아이는 발행 중이거나 보관된 판의 문제만 풀 수 있어요. 작성 중인 판의 문제는 앱에서 풀 수 없어요.']),
 ('발행된 판 고치기', ['최고 관리자만 고칠 수 있어요.', '빠진 내용 없이 저장해야 해요.', '문제 유형, 칸 순서, 적용 달, 나이대는 바꿀 수 없고 문제를 지울 수도 없어요.', '이미 푼 아이가 있는 문제는 화면에 안내가 떠요.']),
 ('보관된 판', ['고칠 수 없어요. 복제해서 새 판을 만들어요.', '지난 풀이 기록과 통계는 그대로 남아요.']),
 ('예비 문제', ['가져오면 퀴즈판 칸에 내용이 복사돼요. 나중에 예비 문제를 고쳐도 퀴즈판 문제는 바뀌지 않아요.', '사용여부를 끄면 가져오기 목록에서만 빠지고 데이터는 남아요.']),
 ('그림', ['올린 그림은 DB(media)에 저장되고, 앱에서는 /api/media/:id 주소로 불러요.', '사용여부를 끄면 그림 고르기에서만 빠져요.', '문제나 예비 문제에서 쓰는 그림은 지울 수 없어요.']),
 ('돈과 개인정보', ['핀구는 실제 돈을 다루지 않아요. 관리자 화면에도 기입장 기록이나 모의투자금을 고치는 기능이 없어요.', '회원 이름과 연락처는 어떤 화면에도 나오지 않아요.', '통계에서는 봇 계정을 항상 빼고, 체험 가족은 골라서 뺄 수 있어요.']),
]

METRICS = [
 ('전체 회원', '아이 + 보호자 수', 'users'),
 ('오늘 · 주간 활동 회원', '오늘, 최근 7일 안에 앱을 쓴 회원 수', 'users.last_seen_at'),
 ('가족 연결률', '보호자와 같은 가족에 있는 아이 비율', 'users.family_id · role'),
 ('퀴즈 정답률', '최종 답 중 맞힌 비율', 'quiz_answers'),
 ('첫 시도 정답률', '처음 낸 답이 맞은 비율 (서술형 제외)', 'quiz_answers.attempt = 1'),
 ('힌트 뒤 정답률', '처음 틀리고 힌트를 본 뒤 맞힌 비율', 'quiz_answers.retry · attempt = 2'),
 ('8칸 완주', '한 판의 8칸을 모두 푼 아이 수', 'quiz_answers × quizzes.tile'),
 ('도시별 도달', '그 칸까지 문제를 푼 아이 수', 'quiz_answers × quizzes.tile'),
 ('꼭 필요한 것 비율', '썼어요 기록 중 ‘꼭 필요해요’로 고른 비율', 'ledger_entries.need_want'),
 ('꾸준히 기록하는 아이', '최근 7일 중 4일 이상 기입장을 적은 아이 수', 'ledger_entries.entry_date'),
 ('용돈 부탁 카드 상태', '답 기다림 · 들어줌 · 조금만 · 받고 기록 · 거절 · 취소', 'allowance_requests.status'),
 ('저축 목표 상태', '진행 중 · 성공 · 구매 완료 · 실패 · 포기', 'goals.status'),
 ('탐정 허락률 · 적중률', '보호자 허락을 받은 아이 비율, 예측이 맞은 노트 비율', 'users.stock_ok · detective_notes'),
 ('가입 주별 재방문', '가입한 주를 기준으로 k주 뒤 활동한 비율', 'users.created_at · last_seen_at'),
]

TABLES = [
 ('admin_users', '관리자 계정', [('login_id', '아이디'), ('name · role', '이름, 역할 (super · editor · cs · analyst)'), ('pw_hash', '비밀번호 해시 (scrypt)'), ('must_change', '첫 로그인 때 비밀번호 바꾸기'), ('otp_secret', '2단계 인증 키'), ('active · fail_count · locked_until', '사용 상태, 틀린 횟수, 잠금 시각'), ('token_ver', '바뀌면 기존 로그인이 끊겨요')]),
 ('admin_audit_logs', '감사 로그', [('admin_id', '누가'), ('action', '무엇을 (login, quiz_save, set_publish, bank_save, media_upload …)'), ('target', '대상'), ('detail', '바꾸기 전과 후 (jsonb)'), ('ip · created_at', '어디서, 언제')]),
 ('quiz_sets', '퀴즈판', [('title', '이름'), ('month', '적용 달 (YYYY-MM)'), ('age_band', '대상 나이대 (비우면 전체)'), ('status', 'draft · review · published · archived'), ('memo', '반려 사유'), ('published_at', '발행 시각')]),
 ('quizzes', '퀴즈 문제', [('set_id · tile', '어느 판의 몇 번 칸'), ('category · kind', '주제, 유형'), ('question · options · answer', '문제, 보기, 정답'), ('hint · explanation', '힌트, 정답 설명'), ('exp · image', '경험치, 그림 키')]),
 ('quiz_answers', '퀴즈 풀이 기록', [('attempt', '1 = 첫 시도, 2 = 힌트 본 뒤'), ('retry', '첫 시도에 틀려서 힌트를 본 기록')]),
 ('quiz_bank', '예비 문제', [('category · kind · question', '주제, 유형, 문제'), ('options · answer · explanation · hint', '보기, 정답, 정답 설명, 힌트'), ('exp · image', '경험치, 그림 키'), ('active', '사용여부'), ('memo', '관리자 메모'), ('used', '퀴즈판에 가져다 쓴 횟수')]),
 ('media', '올린 그림', [('title · name', '그림 이름, 원래 파일 이름'), ('mime · data · bytes', '형식, 그림 데이터, 용량'), ('w · h', '크기'), ('active', '사용여부')]),
 ('users (추가 컬럼)', '앱 회원', [('last_seen_at', '최근 활동 시각 (활동 회원 집계)')]),
]

IMG_KEYS = [('o_piggy 등', '기본 그림', '앱에 들어 있는 그림 → /assets/o_piggy.webp'), ('up_12 등', '올린 그림', '관리자가 올린 그림 → /api/media/12')]

API = [
 ('로그인 · 계정', ['POST /login · /logout', 'GET /me', 'POST /me/password', 'POST /me/otp/setup · enable · disable']),
 ('관리자', ['GET · POST /admins', 'POST /admins/:id']),
 ('퀴즈판', ['GET · POST /sets', 'GET · POST /sets/:id', 'POST /sets/:id/quiz · swap · quiz/delete', 'POST /sets/:id/status · archive · delete']),
 ('예비 문제', ['GET · POST /bank', 'POST /bank/:id/active', 'POST /bank/:id/delete']),
 ('그림', ['GET · POST /media', 'POST /media/:id', 'POST /media/:id/delete', '공개: GET /api/media/:id']),
 ('통계 · 로그', ['GET /stats/overview · quiz · users · learning', 'GET /audit']),
]

SEC = [
 ('계정 분리', '관리자 계정은 앱 회원과 따로 있어요. 비밀번호는 scrypt 해시로만 저장해요.'),
 ('로그인 보호', '5번 틀리면 30분 잠금. 2단계 인증(TOTP)을 쓸 수 있어요. 로그인은 12시간 동안 유지돼요.'),
 ('세션', '서명된 쿠키(HttpOnly, SameSite=Strict)를 써요. 비밀번호를 바꾸면 기존 로그인이 모두 끊겨요.'),
 ('요청 보호', '쓰기 요청에는 x-admin 헤더가 있어야 해요 (CSRF 방지). 서버에서 역할 권한을 한 번 더 확인해요.'),
 ('IP 제한', '환경변수 ADMIN_IPS를 넣으면 그 IP에서만 열려요. 지금은 비어 있어서 제한이 없어요.'),
 ('그림 검사', '파일 앞부분 바이트로 진짜 형식인지 확인해요. SVG는 막아요. 그림을 보낼 때 nosniff, CSP 헤더를 붙여요.'),
 ('검색 노출', '관리자 화면과 이 설계서에는 noindex를 붙여요. 관리자 화면은 다른 사이트 안에 띄울 수 없어요(x-frame-options: DENY).'),
 ('이 문서', '/admin-spec 주소예요. 관리자로 로그인한 사람만 열 수 있고, 아니면 로그인 화면으로 보내요.'),
]

NOW = [('퀴즈판', '1개', '2026년 5월 · 첫 금융 여행 (발행, 전체)'), ('예비 문제', '20개', '모두 사용'), ('올린 그림', '10장', '모두 사용'), ('관리자 계정', '1개', '최고 관리자')]

# ───────── HTML 조각 ─────────
role_on = lambda r, who: r in who.split()
perm_rows = ''.join(f'<tr><td><b>{E(n)}</b><code>{E(k)}</code></td>' + ''.join(f'<td class="c">{"<i class=dot></i>" if role_on(r, who) else "<span class=no>–</span>"}</td>' for _, r in ROLES) + '</tr>' for n, k, who in PERMS)
ia = ''.join(f'''<div class="iac"><div class="iah" style="background:{c}">{E(t)}</div>{"".join(f'<div class="ian"><b>{E(n)}</b>{"".join(f"<span>{E(x)}</span>" for x in ch)}</div>' for n, ch in nodes)}</div>''' for t, c, nodes in IA)
lst = ''.join(f'<tr><td><a href="#{s}"><code>{s}</code></a></td><td><b>{E(n)}</b></td><td><code class="p">{E(p)}</code></td><td>{E(a)}</td></tr>' for s, n, p, a, k, d in SCREENS)
detail = ''.join(f'''<article class="scr" id="{s}"><div class="sth"><code>{s}</code><h4>{E(n)}</h4><span class="mm">{E(p)}</span><span class="mm">{E(a)}</span></div>
<div class="sg"><figure class="shot"><img loading="lazy" src="{shot(k)}" alt="{E(n)} 화면"></figure><ol class="dsc">{"".join(f"<li><i>{i + 1}</i><span>{E(x)}</span></li>" for i, x in enumerate(d))}</ol></div></article>''' for s, n, p, a, k, d in SCREENS)
states = '<span class="ar">→</span>'.join(f'<span class="st" style="--c:{c}"><b>{E(n)}</b><code>{k}</code></span>' for n, k, c in STATES)
flow = ''.join(f'<tr><td><b>{E(a)}</b></td><td>{E(b)}</td><td>{E(c)}</td></tr>' for a, b, c in FLOW)
rules = ''.join(f'<div class="rl"><b>{E(t)}</b><ul>{"".join(f"<li>{E(x)}</li>" for x in li)}</ul></div>' for t, li in RULES)
mets = ''.join(f'<tr><td><b>{E(a)}</b></td><td>{E(b)}</td><td><code>{E(c)}</code></td></tr>' for a, b, c in METRICS)
tabs = ''.join(f'<div class="db"><code>{E(t)}</code><b>{E(n)}</b><dl>{"".join(f"<dt>{E(c)}</dt><dd>{E(x)}</dd>" for c, x in cols)}</dl></div>' for t, n, cols in TABLES)
keys = ''.join(f'<tr><td><code>{E(a)}</code></td><td><b>{E(b)}</b></td><td>{E(c)}</td></tr>' for a, b, c in IMG_KEYS)
api = ''.join(f'<div class="api"><b>{E(t)}</b>{"".join(f"<code>{E(x)}</code>" for x in li)}</div>' for t, li in API)
sec = ''.join(f'<div><b>{E(a)}</b>{E(b)}</div>' for a, b in SEC)
now = ''.join(f'<div><span>{E(a)}</span><b>{E(b)}</b><small>{E(c)}</small></div>' for a, b, c in NOW)

page = f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>핀구 관리자 화면설계서</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>
:root{{--sky:#348BFF;--g50:#F7F8FA;--g100:#F0F2F5;--g200:#E4E7EC;--g500:#8B95A1;--g700:#4E5968;--g900:#191F28}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{font-family:'Pretendard Variable',Pretendard,-apple-system,sans-serif;color:var(--g900);background:#fff;word-break:keep-all;line-height:1.6;-webkit-font-smoothing:antialiased}}
.top{{position:sticky;top:0;z-index:10;background:rgba(255,255,255,.92);backdrop-filter:blur(12px);border-bottom:1px solid var(--g100)}}
.top .in{{max-width:1240px;margin:0 auto;display:flex;align-items:center;gap:20px;padding:12px 24px}}
.brand{{display:flex;align-items:center;gap:8px;font-weight:800;font-size:16px;white-space:nowrap;color:inherit;text-decoration:none}}.brand img{{width:30px;border-radius:8px}}
nav{{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none}}
nav a{{color:var(--g500);font-size:14px;font-weight:700;text-decoration:none;padding:7px 11px;border-radius:9px;white-space:nowrap}}nav a:hover,nav a.on{{background:var(--g100);color:var(--g900)}}
.go{{margin-left:auto;white-space:nowrap;font-size:13px;font-weight:700;color:#fff;background:var(--sky);border-radius:9px;padding:7px 12px;text-decoration:none}}
main{{max-width:1240px;margin:0 auto;padding:0 24px 120px}}
section{{padding-top:72px;scroll-margin-top:40px}}
.eb{{font-size:13px;font-weight:800;color:var(--sky);letter-spacing:.02em}}
h2{{font-size:30px;letter-spacing:-.03em;line-height:1.3;margin-top:6px}}
h3{{font-size:19px;margin-top:36px}}
.lead{{color:var(--g700);font-size:16px;margin-top:10px}}
.hero{{padding-top:56px}}.hero h1{{font-size:44px;letter-spacing:-.04em;line-height:1.2;margin-top:8px}}
.kpi{{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:22px}}.kpi div{{background:var(--g50);border-radius:14px;padding:14px 16px}}.kpi span{{font-size:13px;color:var(--g500);font-weight:700}}.kpi b{{display:block;font-size:26px;letter-spacing:-.02em}}.kpi small{{font-size:12.5px;color:var(--g700)}}
.sum{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:12px}}.sum div{{background:var(--g50);border-radius:16px;padding:16px 18px;font-size:14px;color:var(--g700)}}.sum b{{display:block;font-size:15px;color:var(--g900);margin-bottom:4px}}.sum code{{font-size:12.5px}}
.note{{margin-top:14px;font-size:14px;color:var(--g700);background:var(--g50);border-radius:12px;padding:12px 16px}}.note b{{color:var(--g900)}}
.ia{{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-top:22px;align-items:start}}
.iac{{display:flex;flex-direction:column;gap:8px}}.iah{{color:#fff;font-weight:800;border-radius:12px;padding:10px 14px;font-size:15px}}
.ian{{background:var(--g50);border-radius:12px;padding:10px 14px}}.ian b{{display:block;font-size:14.5px}}
.ian span{{display:inline-block;font-size:12.5px;color:var(--g700);background:#fff;border:1px solid var(--g200);border-radius:7px;padding:1px 8px;margin:6px 4px 0 0}}
table{{border-collapse:collapse;width:100%}}
.list{{margin-top:22px;font-size:14px}}.list th{{text-align:left;font-size:12.5px;color:var(--g500);font-weight:700;padding:10px 12px;border-bottom:2px solid var(--g200)}}
.list td{{padding:11px 12px;border-bottom:1px solid var(--g100);vertical-align:top;color:var(--g700)}}.list td b{{color:var(--g900)}}.list a{{text-decoration:none}}
.list .c{{text-align:center}}.list th.c{{text-align:center}}.list td code{{display:block;font-size:11.5px;color:var(--g500);font-weight:600;margin-top:2px}}.list td a code,.list td code.p{{display:inline;color:var(--sky);font-weight:700}}
.dot{{display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--sky)}}.no{{color:#C9CED6}}
code{{font-family:ui-monospace,Menlo,monospace;font-size:12px;color:var(--sky);font-weight:700}}
.scr{{padding:40px 0 32px;border-bottom:1px solid var(--g100);scroll-margin-top:50px}}
.sth{{display:flex;align-items:center;gap:10px;flex-wrap:wrap}}.sth h4{{font-size:22px;letter-spacing:-.03em}}.mm{{font-size:13px;color:var(--g500);font-weight:600}}.mm+.mm::before{{content:'·';margin-right:10px}}
.sg{{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:24px;margin-top:16px;align-items:start}}
.shot{{border-radius:14px;border:1px solid var(--g200);overflow:hidden;box-shadow:0 10px 30px rgba(6,25,77,.08);background:var(--g50)}}.shot img{{display:block;width:100%;height:auto}}
.dsc{{list-style:none;display:flex;flex-direction:column;gap:10px}}.dsc li{{display:flex;gap:10px;font-size:14px;color:var(--g700)}}
.dsc i{{flex:none;font-style:normal;width:20px;height:20px;border-radius:50%;background:var(--sky);color:#fff;font-size:11px;font-weight:800;display:grid;place-items:center;margin-top:2px}}
.flow{{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:22px}}.st{{border-radius:14px;padding:12px 18px;background:color-mix(in srgb,var(--c) 10%,#fff);border:2px solid color-mix(in srgb,var(--c) 35%,#fff)}}.st b{{display:block;font-size:16px;color:var(--c)}}.st code{{color:var(--g500);font-weight:600}}.ar{{color:var(--g500);font-size:20px;font-weight:700}}
.rls{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:22px}}.rl{{background:var(--g50);border-radius:16px;padding:16px 18px}}.rl b{{font-size:15px}}.rl ul{{margin-top:6px;padding-left:17px;font-size:13.5px;color:var(--g700)}}.rl li{{margin-top:3px}}
.dbs{{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:22px}}.db{{background:var(--g50);border-radius:16px;padding:16px}}.db b{{display:block;font-size:15px;margin:2px 0 8px}}
.db dl{{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:12.5px}}.db dt{{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;color:var(--g700);font-weight:600}}.db dd{{color:var(--g700)}}
.apis{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:22px}}.api{{background:var(--g50);border-radius:16px;padding:16px}}.api b{{display:block;font-size:15px;margin-bottom:6px}}.api code{{display:block;margin-top:3px;color:var(--g700);font-weight:600}}
.pol{{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:22px}}.pol div{{background:var(--g50);border-radius:16px;padding:16px 18px;font-size:14px;color:var(--g700)}}.pol b{{color:var(--g900);display:block;font-size:15px;margin-bottom:4px}}
@media(max-width:900px){{
 main{{padding:0 16px 80px}}.top .in{{padding:10px 16px}}.brand span{{display:none}}.hero h1{{font-size:32px}}h2{{font-size:24px}}
 .kpi,.dbs,.apis{{grid-template-columns:1fr 1fr}}.sum,.rls,.pol,.sg{{grid-template-columns:1fr}}.ia{{grid-template-columns:1fr 1fr}}
 .list td:nth-child(4),.list th:nth-child(4){{display:none}}.perm td:nth-child(4),.perm th:nth-child(4){{display:table-cell}}
}}
</style></head><body>
<header class="top"><div class="in"><a class="brand" href="#ov"><img src="{ICON}" alt=""><span>핀구 관리자 화면설계서</span></a>
<nav><a href="#ov">개요</a><a href="#ia">메뉴</a><a href="#role">권한</a><a href="#list">화면 목록</a><a href="#screens">화면 상세</a><a href="#rule">퀴즈 운영 규칙</a><a href="#kpi">통계 지표</a><a href="#data">데이터</a><a href="#api">API</a><a href="#sec">보안</a></nav>
<a class="go" href="/admin">관리자 열기</a></div></header>
<main>
<section id="ov" class="hero"><div class="eb">{AS_OF} 기준</div><h1>핀구 관리자 화면설계서</h1>
<p class="lead">운영자가 웹에서 퀴즈를 만들고 발행하고, 회원과 학습 통계를 보는 관리자 프로그램이에요.<br>PC 브라우저(1280px 이상) 기준이고, 화면 이미지는 모두 실제 화면이에요.</p>
<div class="kpi">{now}</div>
<div class="sum"><div><b>주소</b>관리자 <code>/admin</code> · 이 문서 <code>/admin-spec</code> · 앱 설계서 <code>/spec</code></div>
<div><b>구성</b>앱과 같은 서버, 같은 Neon DB를 써요. API는 <code>/api/admin/*</code>예요.</div>
<div><b>규모</b>화면 {len(SCREENS)}개 · 관리자 역할 {len(ROLES)}가지 · 관리자용 테이블 {len(TABLES)}개</div></div></section>

<section id="ia"><h2>메뉴 구조</h2><p class="lead">왼쪽 메뉴예요. 권한이 없는 메뉴는 보이지 않아요.</p><div class="ia">{ia}</div></section>

<section id="role"><h2>역할과 권한</h2><p class="lead">권한은 화면과 서버에서 모두 확인해요.</p>
<table class="list perm"><thead><tr><th>할 수 있는 일</th>{"".join(f'<th class="c">{E(n)}</th>' for n, _ in ROLES)}</tr></thead><tbody>{perm_rows}</tbody></table></section>

<section id="list"><h2>화면 목록</h2><table class="list"><thead><tr><th>ID</th><th>화면</th><th>경로</th><th>권한</th></tr></thead><tbody>{lst}</tbody></table></section>

<section id="screens"><h2>화면 상세</h2><p class="lead">실제 화면과 화면별 기능이에요. 숫자는 {AS_OF} 데이터예요.</p>{detail}</section>

<section id="rule"><h2>퀴즈 운영 규칙</h2><p class="lead">퀴즈판 상태는 네 가지예요.</p>
<div class="flow">{states}</div>
<table class="list"><thead><tr><th>바뀌는 상태</th><th>버튼 · 계기</th><th>조건</th></tr></thead><tbody>{flow}</tbody></table>
<div class="rls">{rules}</div></section>

<section id="kpi"><h2>통계 지표</h2><p class="lead">통계 화면의 숫자를 어떻게 세는지, 어느 데이터에서 가져오는지 정리했어요.</p>
<table class="list"><thead><tr><th>지표</th><th>정의</th><th>데이터</th></tr></thead><tbody>{mets}</tbody></table>
<div class="note">기본은 <b>실제 날짜</b>로 세요. ‘첫 기록 후 주차별’ 통계만 <b>앱 안 날짜</b>로 세요(앱에 시간 여행 기능이 있어서 날짜가 두 가지예요). 봇 계정은 항상 빼요.</div></section>

<section id="data"><h2>데이터</h2><p class="lead">관리자 기능이 쓰는 테이블과 컬럼이에요. 앱의 나머지 테이블은 앱 화면설계서의 ERD에 있어요.</p><div class="dbs">{tabs}</div>
<h3>그림 키</h3><table class="list"><thead><tr><th>키 모양</th><th>종류</th><th>주소</th></tr></thead><tbody>{keys}</tbody></table></section>

<section id="api"><h2>관리자 API</h2><p class="lead">모두 <code>/api/admin</code> 아래에 있어요. 로그인 쿠키가 있어야 하고, 쓰기 요청에는 <code>x-admin: 1</code> 헤더가 필요해요.</p><div class="apis">{api}</div></section>

<section id="sec"><h2>보안과 접근</h2><div class="pol">{sec}</div></section>
</main>
<script>
const L=[...document.querySelectorAll('nav a')],S=L.map(a=>document.querySelector(a.getAttribute('href')));
addEventListener('scroll',()=>{{let i=0;S.forEach((s,k)=>{{if(s&&s.getBoundingClientRect().top<120)i=k}});L.forEach((a,k)=>a.classList.toggle('on',k===i))}},{{passive:true}});
</script>
</body></html>'''
open(OUT, 'w', encoding='utf-8').write(page)
print(OUT, round(len(page) / 1e6, 2), 'MB', len(SCREENS), 'screens')
