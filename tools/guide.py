# -*- coding: utf-8 -*-
# 핀구 소개·사용 가이드 페이지 생성 → 핀구_소개가이드.html (이미지 base64 내장, 단일 파일)
# 사용: python3 tools/guide.py
import base64, os, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'https://fingu-rho.vercel.app'
HOST = URL.replace('https://', '')


def img(n, shot=False):
    for d in (('tools/guide_img', 'tools/spec_shots') if shot else ('tools/guide_img', 'assets')):
        p = os.path.join(ROOT, d, n + '.webp')
        if os.path.exists(p):
            return 'data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
    raise SystemExit('missing image: ' + n)


def phone(shot, cap='', sub=''):
    c = f'<figcaption><b>{cap}</b><span>{sub}</span></figcaption>' if cap else ''
    return f'<figure class="ph"><div class="fr"><img loading="lazy" src="{img(shot, True)}" alt="{cap}"></div>{c}</figure>'


KID = [
    ('k_home', '홈', '이번 주 받은 돈, 쓴 돈과 오늘 할 일을 한눈에 봐요'),
    ('k_ledger', '용돈기입장', '받은 돈, 쓴 돈을 직접 적고 그래프로 돌아봐요'),
    ('lg_item', '그림 카드로 적기', '그림을 눌러 무엇을 샀는지 쉽게 적어요'),
    ('k_moa_list', '모으기', '갖고 싶은 물건을 정해 조금씩 모아요'),
    ('k_quiz', '퀴즈 지도', '전국 도시를 돌며 금융 퀴즈를 풀어요'),
    ('money_res', '돈 박물관', '진짜 돈 사진을 보고 얼마인지, 누가 그려졌는지 맞혀요'),
    ('k_stock_cases', '주식 탐정', '탐정 놀이로 진짜 돈 없이 주식을 연습해요'),
    ('diary_write', '주간 일기', '한 주의 기입장을 기분과 함께 돌아봐요'),
    ('contract_signed', '용돈 계약서', '부모님과 정한 용돈 약속을 남겨요'),
    ('k_rank', '주간 랭킹', '친구들과 금융 습관 점수를 겨뤄요'),
]
PAR = [
    ('p_home', '보호자 홈', '아이 기입장을 보고 준 용돈을 기록해요'),
    ('p_decide', '용돈 부탁 카드', '아이의 용돈 부탁에 이유와 함께 답해요'),
    ('p_moa_req', '모으기 승인', '아이의 목표를 보고 응원 카드와 함께 승인해요'),
    ('p_report', '금융 성장 레포트', '한 달 습관을 코치 한마디로 정리해요'),
    ('p_rp_spend', '소비 분석', '어디에 얼마나 썼는지 항목별로 보여 줘요'),
    ('s_pfam', '가족 연결', '형제자매도 한 가족으로 함께 관리해요'),
    ('time_sheet', '시간 여행', '하루, 일주일을 넘겨 결과를 바로 봐요'),
]

MARQ = [('o_q', '퀴즈 지도'), ('m_c500', '돈 박물관'), ('o_notes', '용돈기입장'), ('o_piggy', '모으기'), ('o_chart', '주식 탐정'),
        ('o_diary', '주간 일기'), ('o_pencil', '용돈 계약서'), ('r_trophy', '주간 랭킹'), ('o_report', '성장 레포트')]

CYCLE = [
    ('o_q', '배우기', '퀴즈 지도, 돈 박물관, 주식 탐정', '학교 교과 내용에 맞춘 퀴즈를 풀고, 진짜 돈 사진으로 돈의 역사를 익히고, 탐정 놀이를 하며 진짜 돈 없이 주식을 연습해요.'),
    ('o_coin', '적어 보기', '용돈기입장, 모으기, 용돈 계약서', '받은 돈과 쓴 돈을 직접 적고, 목표를 정해 모으고, 부모님과 용돈 약속을 해요.'),
    ('o_diary', '돌아보기', '주간 일기, 투자 일기', '한 주 동안 적은 기입장을 기분과 함께 돌아보며 스스로 점검해요.'),
    ('o_report', '확인하기', '성장 레포트', '한 달 기록을 정리해 부모님께 보내 드려요. 다음 달 목표도 함께 세워요.'),
]

EXPERTS = [
    ('x_kim', '소비와 저축 코치', '김지연 코치', '어디에 쓰고 얼마나 모았는지 보고 소비 습관을 짚어 드려요.'),
    ('x_lee', '학습 코치', '이다연 코치', '퀴즈 기록으로 아이가 잘 아는 것과 헷갈리는 것을 알려 드려요.'),
    ('x_jung', '투자 코치', '정재민 코치', '주식 연습 기록을 보고 아이가 돈의 흐름을 얼마나 이해하는지 알려 드려요.'),
]

STEPS = [
    ('intro2', '접속하기', f'휴대폰 브라우저에서 <a href="{URL}" target="_blank" rel="noopener">{HOST}</a>에 들어가세요. 앱을 설치할 필요는 없어요.'),
    ('s_role_kid', '역할 고르고 가입하기', '아이 또는 보호자를 고르고 아이디, 비밀번호, 닉네임만 정하면 끝이에요. 체험판이라 지금은 이름이나 전화번호를 받지 않아요.'),
    ('s_link_np', '가족 연결하기', '<b>더보기 → 가족 연결</b>에서 상대 아이디로 요청하거나 6자리 가족 코드를 입력하세요. 상대가 수락하면 연결돼요.'),
]

COURSE = [
    ('o_q', '퀴즈 풀기', '아이 계정으로 퀴즈 지도에 들어가 첫 도시 퀴즈를 풀어 보세요.'),
    ('m_c500', '돈 박물관 한 판', '퀴즈 탭의 돈 박물관 배너를 눌러 8문제를 풀고 돈 도감에 카드를 모아 보세요. 부모님과 같이 풀면 더 재밌어요.'),
    ('o_notes', '기입장 적어 보기', '오늘 산 간식 하나를 그림 카드로 골라 적으면 이번 주 쓴 돈에 바로 더해져요.'),
    ('o_piggy', '모으기 목표 만들기', '갖고 싶은 물건을 목표로 정하면 부모님께 승인 요청이 가요.'),
    ('o_mail', '보호자 계정으로 승인하기', '요청을 승인하고 아이에게 응원 카드를 보내 주세요.'),
    ('o_diary', '주간 일기 쓰기', '이번 주 기분과 가장 잘한 소비를 적어 보세요.'),
    ('o_calendar', '일주일 넘겨 보기', '오른쪽 아래 시계 버튼으로 일주일을 넘기면 용돈날, 랭킹, 레포트가 한꺼번에 바뀌어요.'),
]

SAFE = [
    ('o_purse', '앱에서 돈이 오가지 않아요', '충전, 결제, 계좌 연결이 없어요. 실제 돈은 부모님이 직접 주고, 아이는 기입장에 적으며 관리하는 법을 익혀요.'),
    ('o_chart', '주식은 연습으로만', '주식 탐정에서는 진짜 돈이 오가지 않아요. 게임 속 돈으로 연습하며 감각을 익혀요.'),
    ('o_mail', '중요한 일은 부모님과', '모으기, 용돈 약속, 주식 연습은 부모님이 허락해야 시작할 수 있어요.'),
    ('o_paw', '개인정보는 꼭 필요한 만큼만', '지금은 체험판이라 아이디와 닉네임만 받아요. 기입장 사진은 선택이고 물건만 찍도록 안내하며, 아이 본인과 보호자만 볼 수 있어요. 정식 서비스에서 만 14세 미만 아이는 법정대리인 동의를 받아요.'),
]

FAQ = [
    ('실제 돈이 드나요?', '아니요. 핀구는 금융 교육 앱이라 충전, 결제, 계좌 연결이 없어요. 아이는 실제로 받고 쓴 돈을 기입장에 직접 적고, 주식 탐정은 연습용 가짜 돈으로만 해요.'),
    ('아이 혼자서도 쓸 수 있나요?', '용돈기입장, 퀴즈, 랭킹은 혼자서도 할 수 있어요. 용돈 부탁 카드, 모으기, 용돈 계약서, 주식 탐정은 부모님과 연결해야 시작돼요. 돈 이야기를 가족이 함께 나누도록 일부러 이렇게 만들었어요.'),
    ('아이가 여럿이어도 되나요?', '네. 형제자매를 한 가족으로 연결하면 보호자 홈과 기입장 탭에서 아이별로 기록을 볼 수 있어요. 랭킹의 ‘우리 가족’ 탭에서는 형제끼리 겨룰 수도 있어요. 기입장 사진은 형제끼리는 보이지 않고 아이 본인과 보호자만 볼 수 있어요.'),
    ('랭킹 점수는 어떻게 쌓이나요?', '출석, 퀴즈 정답, 기입장 적기, 주간 일기, 주식 탐정 사건 해결처럼 좋은 습관을 실천할 때마다 쌓여요. 매주 월요일에 새로 시작하고, 1~3등은 트로피와 경험치(레벨을 올리는 점수)를 받아요. 랭킹에는 닉네임, 캐릭터, 레벨만 보여요.'),
    ('돈 박물관의 돈 사진은 진짜인가요?', '한국은행이 공개한 화폐 견본 이미지(보기, SPECIMEN 표시)를 써요. 한국은행 화폐도안 이용기준에 따라 그림 속 인물만 따로 잘라 쓰지 않아요. 도감 기록은 기기 안에만 저장해요.'),
    ('혼자서 두 역할을 다 해 볼 수 있나요?', '브라우저 두 개(또는 일반 창과 시크릿 창)에서 아이 계정과 보호자 계정을 하나씩 만들어 연결하세요. 요청과 승인을 양쪽 화면에서 모두 볼 수 있어요.'),
    ('결과를 보려면 며칠씩 기다려야 하나요?', '아니요. 오른쪽 아래 시계 버튼(시간 여행)으로 하루나 일주일을 바로 넘길 수 있어요. 약속한 용돈날, 주식 결과, 모으기 기한이 그에 맞춰 처리돼요.'),
]


def hd(eb, h, lead=''):
    l = f'<p class="lead">{lead}</p>' if lead else ''
    return f'<div class="hd"><span class="eb">{eb}</span><h2>{h}</h2>{l}</div>'


CSS = r'''
:root{--b:#348BFF;--b2:#1F6FE5;--bl:#EAF3FF;--navy:#0E1850;--ink:#191F28;--ink2:#4E5968;--ink3:#8B95A1;--line:#E8EBEF;--bg:#F5F8FC;--y:#FFC83D;--r:24px;--pad:28px;--gap:20px;color-scheme:light}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;scroll-padding-top:72px}
body{font-family:'Pretendard Variable',Pretendard,-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;color:var(--ink);background:#fff;line-height:1.65;word-break:keep-all;overflow-wrap:break-word;-webkit-font-smoothing:antialiased;overflow-x:hidden}
img,video{display:block;max-width:100%}
a{color:inherit}
h1,h2,h3{text-wrap:balance}
p{text-wrap:pretty}
.w{max-width:1120px;margin:0 auto;padding:0 32px}
section{padding:112px 0}
.bg2{background:var(--bg)}

/* 섹션 머리 — 모든 섹션이 같은 왼쪽 선에서 시작 */
.hd{max-width:720px}
.eb{display:inline-flex;align-items:center;gap:10px;font-size:15px;font-weight:700;color:var(--b);letter-spacing:-.01em}
.eb::before{content:'';width:20px;height:2px;border-radius:2px;background:currentColor}
h2{font-size:clamp(28px,3.6vw,40px);line-height:1.32;letter-spacing:-.025em;font-weight:800;margin-top:14px}
.lead{font-size:clamp(16px,1.6vw,18px);color:var(--ink2);margin-top:14px}
.body{margin-top:48px}

.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:54px;padding:0 26px;border-radius:16px;font-weight:700;font-size:17px;text-decoration:none;transition:transform .2s,box-shadow .2s,background .2s}
.btn:hover{transform:translateY(-2px)}
.btn.w1{background:#fff;color:var(--b);box-shadow:0 10px 30px rgba(10,40,120,.22)}
.btn.g1{background:rgba(255,255,255,.14);color:#fff;border:1.5px solid rgba(255,255,255,.5)}
.btn.g1:hover{background:rgba(255,255,255,.24)}
.btn.b1{background:var(--b);color:#fff;box-shadow:0 10px 24px rgba(52,139,255,.3)}
.btn .ar{transition:transform .2s}
.btn:hover .ar{transform:translateX(3px)}

/* 공통 카드 — 패딩·아이콘·글자 위치 통일 */
.card{background:#fff;border:1px solid var(--line);border-radius:var(--r);padding:var(--pad)}
.bg2 .card{border-color:transparent;box-shadow:0 1px 2px rgba(20,40,80,.04)}
.ic{width:56px;height:56px;object-fit:contain}
.card h3{font-size:19px;line-height:1.4;font-weight:800;letter-spacing:-.015em}
.card p{font-size:15.5px;color:var(--ink2);margin-top:8px}
.grid{display:grid;gap:var(--gap)}
.g4{grid-template-columns:repeat(4,1fr)}
.g3{grid-template-columns:repeat(3,1fr)}
.g2{grid-template-columns:repeat(2,1fr)}

/* nav */
nav{position:sticky;top:0;z-index:30;background:rgba(255,255,255,.86);backdrop-filter:saturate(1.6) blur(14px);-webkit-backdrop-filter:saturate(1.6) blur(14px);border-bottom:1px solid transparent;transition:border-color .2s}
nav.sc{border-bottom-color:var(--line)}
nav .w{display:flex;align-items:center;gap:20px;height:64px}
.logo{display:flex;align-items:center;gap:8px;font-weight:800;font-size:20px;text-decoration:none}
.logo img{width:32px;height:32px;border-radius:9px}
nav .ln{display:flex;gap:26px;margin-left:auto;font-size:15px;color:var(--ink2)}
nav .ln a{text-decoration:none;transition:color .15s}
nav .ln a:hover{color:var(--b)}
nav .btn{height:40px;padding:0 16px;font-size:15px;border-radius:12px}

/* hero */
.hero{position:relative;background:linear-gradient(#429BFD 79.8%,#8FC5FE 79.8%);color:#fff;overflow:hidden}
.hero .w{position:relative;z-index:2;min-height:640px;display:flex;align-items:flex-start}
.hero .tx{max-width:520px;padding:76px 0 96px}
.hero .art{position:absolute;top:0;bottom:0;right:-120px;aspect-ratio:1600/893;z-index:1}
.hero .art>img{width:100%;height:100%}
.hero .tg{display:inline-flex;gap:8px;align-items:center;font-weight:700;font-size:15px;background:rgba(255,255,255,.18);padding:8px 14px;border-radius:99px}
.hero h1{font-size:clamp(38px,4.8vw,58px);line-height:1.22;letter-spacing:-.035em;font-weight:900;margin:22px 0 20px}
.hero h1 em{font-style:normal;color:var(--y)}
.hero p{font-size:clamp(17px,1.8vw,19px);opacity:.94;max-width:470px}
.hero .cta{display:flex;flex-wrap:wrap;gap:12px;margin-top:36px}
.hero .tx>*{animation:up .8s cubic-bezier(.2,.7,.2,1) both}
.hero .tx>:nth-child(2){animation-delay:.08s}.hero .tx>:nth-child(3){animation-delay:.16s}.hero .tx>:nth-child(4){animation-delay:.24s}
.hero .mimg{display:none}
.toast{position:absolute;display:flex;align-items:center;gap:10px;background:#fff;color:var(--ink);border-radius:18px;padding:10px 16px 10px 10px;box-shadow:0 14px 34px rgba(10,40,120,.22);white-space:nowrap;animation:pop .6s cubic-bezier(.3,1.4,.5,1) both,fl 5s ease-in-out infinite}
.toast img{width:40px;height:40px;object-fit:contain;background:var(--bl);border-radius:12px;padding:4px}
.toast b{display:block;font-size:15px;line-height:1.3}
.toast small{display:block;font-size:13px;color:var(--ink3)}
.toast .bar{width:120px;height:6px;border-radius:6px;background:var(--bl);margin-top:5px;overflow:hidden}
.toast .bar i{display:block;height:100%;width:70%;background:var(--b);border-radius:6px;animation:grow 1.6s .9s cubic-bezier(.2,.7,.2,1) both}
.toast.t1{left:30%;top:76%;animation-delay:.5s,1.1s}
.toast.t2{left:39%;top:7%;animation-delay:.75s,0s}
.spark{position:absolute;width:10px;height:10px;background:#fff;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:tw 2.4s ease-in-out infinite}
.spark.s1{left:52%;top:30%}.spark.s2{left:95%;top:36%;animation-delay:.8s}.spark.s3{left:60%;top:70%;animation-delay:1.5s;width:8px;height:8px}

/* marquee */
.mq{background:#fff;border-bottom:1px solid var(--line);overflow:hidden;padding:18px 0}
.mq .tr{display:flex;gap:12px;width:max-content;animation:mq 38s linear infinite}
.mq:hover .tr{animation-play-state:paused}
.mq span{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 18px 0 8px;border-radius:99px;background:var(--bg);font-weight:700;font-size:15px;color:var(--ink2)}
.mq img{width:30px;height:30px;object-fit:contain}

/* why */
.why{background:var(--navy);color:#fff;position:relative;overflow:hidden}
.why::before{content:'';position:absolute;width:520px;height:520px;right:-160px;top:-200px;border-radius:50%;background:radial-gradient(circle,rgba(52,139,255,.35),transparent 70%)}
.why .w{position:relative}
.why .eb{color:#8DBBFF}
.why .lead{color:rgba(255,255,255,.72)}
.st .card{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1)}
.st b{display:block;font-size:clamp(36px,4vw,48px);font-weight:900;color:var(--y);letter-spacing:-.03em;line-height:1.15;font-variant-numeric:tabular-nums}
.st b small{font-size:.5em;font-weight:800;margin-left:2px}
.st h3{margin-top:14px;font-size:17px;font-weight:700;color:#fff}
.st p{color:rgba(255,255,255,.55);font-size:14px;margin-top:6px}

/* 아이에게 / 부모님에게 — 같은 구조라 줄이 맞음 */
.ab .card{display:flex;flex-direction:column;background:var(--bg);border:0}
.ab .who{display:flex;align-items:center;gap:14px}
.ab .who img{width:60px;height:60px;object-fit:contain;flex:none}
.ab .who small{display:block;font-size:14px;font-weight:700;color:var(--b)}
.ab .who h3{font-size:21px}
.ab .lb{font-size:13px;font-weight:700;color:var(--ink3);margin:26px 0 10px;letter-spacing:.02em}
.ab ul{list-style:none;display:flex;flex-direction:column;gap:8px}
.ab li{display:flex;align-items:center;gap:10px;font-size:15.5px;color:var(--ink2);background:#fff;border-radius:14px;padding:11px 14px}
.ab li::before{content:'';flex:none;width:18px;height:18px;border-radius:50%;background:#FFE9E9 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18 18'%3E%3Cpath d='M6.5 6.5l5 5m0-5l-5 5' stroke='%23F04452' stroke-width='1.8' stroke-linecap='round'/%3E%3C/svg%3E") center/18px}
.ab .sol{margin-top:12px;background:var(--b);color:#fff;border-radius:16px;padding:18px;flex:1}
.ab .sol small{display:block;font-size:13px;font-weight:700;opacity:.8;margin-bottom:6px}
.ab .sol p{font-size:16.5px;font-weight:600;line-height:1.6;color:#fff;margin:0}

/* video */
.vd{display:grid;grid-template-columns:320px 1fr;gap:72px;align-items:center}
.vd .vf{border-radius:28px;padding:7px;background:#111;box-shadow:0 24px 60px rgba(20,40,80,.2)}
.vd video{width:100%;aspect-ratio:9/16;border-radius:22px;background:#000;object-fit:cover}
.vd .pts{list-style:none;display:flex;flex-direction:column;gap:12px;margin-top:28px}
.vd .pts li{display:grid;grid-template-columns:28px 1fr;gap:12px;align-items:start;font-size:16px;color:var(--ink2)}
.vd .pts i{font-style:normal;width:28px;height:28px;border-radius:50%;background:var(--bl);color:var(--b);font-weight:800;font-size:13px;display:grid;place-items:center}
.vd .pts b{color:var(--ink)}
.vd .btn{margin-top:32px}

/* cycle — 진행선이 채워지며 단계가 켜짐 */
.cy{position:relative}
.cy .trk{position:absolute;left:24px;right:calc((100% - 3 * var(--gap)) / 4 - 24px);top:23px;height:2px;background:var(--line)}
.cy .trk i{position:absolute;inset:0;background:var(--b);transform-origin:left;transform:scaleX(0);transition:transform 1.8s cubic-bezier(.4,0,.2,1) .2s}
.in .cy .trk i{transform:scaleX(1)}
.cy .it{position:relative;display:flex;flex-direction:column}
.cy .dot{width:48px;height:48px;border-radius:50%;background:#fff;border:2px solid var(--line);color:var(--ink3);font-weight:800;display:grid;place-items:center;transition:background .4s,border-color .4s,color .4s;transition-delay:calc(var(--i) * .5s + .2s)}
.in .cy .dot{background:var(--b);border-color:var(--b);color:#fff}
.cy .card{margin-top:20px;flex:1}
.cy .card .ic{margin-bottom:16px}
.cy .tg{display:block;font-size:14px;font-weight:700;color:var(--b);margin-top:4px}

/* tour */
.tabs{display:inline-flex;background:#fff;border-radius:16px;padding:5px;margin-top:36px;position:relative;box-shadow:inset 0 0 0 1px var(--line)}
.tabs button{position:relative;z-index:1;border:0;background:none;font:inherit;font-weight:700;font-size:16px;padding:10px 22px;border-radius:12px;color:var(--ink3);cursor:pointer;transition:color .25s}
.tabs button.on{color:#fff}
.tabs .pill{position:absolute;top:5px;bottom:5px;left:5px;background:var(--b);border-radius:12px;transition:transform .35s cubic-bezier(.3,1,.4,1),width .35s}
.tour{display:grid;grid-template-columns:repeat(4,1fr);gap:40px 24px;margin-top:36px}
.tour[hidden]{display:none}
.tour .ph{animation:up .6s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(var(--i) * 60ms)}
.ph{margin:0}
.ph .fr{border-radius:28px;padding:7px;background:#111;box-shadow:0 18px 40px rgba(20,40,80,.14);transition:transform .3s,box-shadow .3s}
.ph:hover .fr{transform:translateY(-6px);box-shadow:0 26px 50px rgba(20,40,80,.2)}
.ph .fr img{border-radius:22px;width:100%;aspect-ratio:390/844;object-fit:cover;background:#eee}
.ph figcaption{margin-top:16px;padding:0 4px}
.ph figcaption b{display:block;font-size:17px;line-height:1.4}
.ph figcaption span{display:block;font-size:14.5px;color:var(--ink2);margin-top:2px}

/* report */
.rp{display:grid;grid-template-columns:1fr 1fr;gap:72px;align-items:center}
.rp .xs{display:flex;flex-direction:column;gap:12px;margin-top:36px}
.rp .x{display:grid;grid-template-columns:56px 1fr;gap:16px;align-items:start;padding:20px}
.rp .x img{width:56px;height:56px;border-radius:50%;object-fit:cover;object-position:50% 18%;background:var(--bl)}
.rp .x h3{font-size:17px}
.rp .x h3 small{font-size:13px;font-weight:600;color:var(--ink3);margin-left:6px}
.rp .x p{font-size:15px;margin-top:4px}
.rp .shots{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:start}
.rp .shots .ph{animation:fl 7s ease-in-out infinite}
.rp .shots .ph:last-child{margin-top:56px;animation-delay:-3.5s}

/* start */
.sp{display:flex;flex-direction:column}
.sp .n{width:36px;height:36px;border-radius:50%;background:var(--b);color:#fff;font-weight:800;display:grid;place-items:center;margin-bottom:18px}
.sp p a{color:var(--b);font-weight:700;white-space:nowrap}
.sp .ph{width:min(100%,220px);margin:auto auto 0;padding-top:28px}

/* course */
.crs{display:grid;grid-template-columns:1fr 340px;gap:40px;align-items:stretch}
.crs ol{list-style:none;display:flex;flex-direction:column;gap:12px}
.crs li{display:grid;grid-template-columns:28px 48px 1fr;gap:16px;align-items:center;padding:16px 22px}
.crs li i{font-style:normal;width:28px;height:28px;border-radius:50%;background:var(--bl);color:var(--b);font-weight:800;font-size:14px;display:grid;place-items:center}
.crs li img{width:48px;height:48px;object-fit:contain}
.crs li h3{font-size:17px}
.crs li p{font-size:15px;margin-top:2px}
.crs .side{background:var(--b);border-radius:32px;padding:36px 32px;color:#fff;display:flex;flex-direction:column;justify-content:center}
.crs .side img{width:200px;margin:0 auto 8px;animation:fl 4s ease-in-out infinite}
.crs .side h3{font-size:22px;font-weight:800}
.crs .side p{opacity:.9;font-size:15.5px;margin-top:8px}

/* safe */
.sf .card .ic{margin-bottom:18px}

/* faq */
.fq{margin-top:40px;border-top:1px solid var(--line)}
details{border-bottom:1px solid var(--line)}
summary{list-style:none;cursor:pointer;padding:24px 0;font-weight:700;font-size:18px;display:flex;justify-content:space-between;align-items:center;gap:16px}
summary::-webkit-details-marker{display:none}
summary::after{content:'';flex:none;width:28px;height:28px;border-radius:50%;background:var(--bl) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 28 28'%3E%3Cpath d='M14 9v10M9 14h10' stroke='%23348BFF' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E") center/28px;transition:transform .25s}
details[open] summary::after{transform:rotate(45deg)}
details p{padding:0 44px 24px 0;color:var(--ink2);font-size:16px}
details[open] p{animation:up .35s ease both}

/* end */
.end{background:var(--b);color:#fff;text-align:center;position:relative;overflow:hidden}
.end .bub{position:absolute;border-radius:50%;background:rgba(255,255,255,.08);animation:fl 8s ease-in-out infinite}
.end .bub:nth-child(1){width:340px;height:340px;left:-120px;bottom:-140px}
.end .bub:nth-child(2){width:220px;height:220px;right:-60px;top:-60px;animation-delay:-4s}
.end .w{position:relative;z-index:1}
.end img{width:180px;margin:0 auto;animation:fl 3s ease-in-out infinite}
.end h2{margin-top:8px}
.end .lead{color:rgba(255,255,255,.88)}
.end .btn{margin-top:32px}
.end .url{margin-top:14px;font-size:14px;opacity:.75}
footer{background:var(--navy);color:rgba(255,255,255,.6);font-size:14px;padding:28px 0;text-align:center}

/* motion */
@keyframes up{from{opacity:0;transform:translateY(20px)}}
@keyframes pop{from{opacity:0;transform:scale(.6) translateY(12px)}}
@keyframes fl{50%{transform:translateY(-10px)}}
@keyframes tw{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1)}}
@keyframes grow{from{width:0}}
@keyframes mq{to{transform:translateX(-50%)}}
.rv .hd,.rv .sg>*{opacity:0;transform:translateY(24px);transition:opacity .7s,transform .7s cubic-bezier(.2,.7,.2,1);transition-delay:calc(var(--i,0) * 90ms + .1s)}
.rv.in .hd,.rv.in .sg>*{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{animation:none!important;transition:none!important}
  .rv .hd,.rv .sg>*{opacity:1;transform:none}
  .cy .trk i{transform:none}.cy .dot{background:var(--b);border-color:var(--b);color:#fff}
  html{scroll-behavior:auto}
}

@media (max-width:1180px){.hero .art{right:-300px}.hero .tx{max-width:440px}.toast.t1{left:34%}}
@media (max-width:1020px){
  nav .ln{display:none}
  nav .btn{margin-left:auto}
  .g4{grid-template-columns:1fr 1fr}
  .tour{grid-template-columns:repeat(3,1fr)}
  .cy .trk,.cy .dot{display:none}
  .cy .card{margin-top:0}
  .crs{grid-template-columns:1fr}
  .crs .side{display:none}
  .rp,.vd{gap:48px}
}
@media (max-width:900px){
  .hero .art{display:none}
  .hero .w{min-height:0;flex-direction:column;align-items:stretch}
  .hero .tx{padding:56px 0 8px;max-width:none}
  .hero .mimg{display:block;width:calc(100% + 64px);max-width:none;margin:0 -32px;aspect-ratio:4/3;object-fit:cover;object-position:72% 50%}
  .rp{grid-template-columns:1fr}
  .rp .shots{max-width:520px}
  .vd{grid-template-columns:240px 1fr;gap:36px}
}
@media (max-width:720px){
  :root{--pad:22px;--gap:12px;--r:20px}
  .w{padding:0 20px}
  section{padding:72px 0}
  .body{margin-top:36px}
  .hero .tx{padding:44px 0 4px}
  .hero .mimg{width:calc(100% + 40px);margin:0 -20px}
  .hero .btn{flex:1}
  .g2,.g3,.g4{grid-template-columns:1fr}
  .vd{grid-template-columns:1fr}
  .vd .vf{width:min(100%,280px);margin:0 auto}
  .tabs{display:flex}.tabs button{flex:1;padding:10px 12px}
  .tour{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:16px;margin:32px -20px 0;padding:0 20px 12px;scroll-padding:0 20px;scrollbar-width:none}
  .tour::-webkit-scrollbar{display:none}
  .tour .ph{flex:0 0 64%;scroll-snap-align:start}
  .tour[hidden]{display:none}
  .rp .shots{gap:12px}.rp .shots .ph:last-child{margin-top:36px}
  .crs li{grid-template-columns:40px 1fr;gap:14px;padding:16px 18px}
  .crs li i{display:none}
  .crs li img{width:40px;height:40px}
  .sp .ph{width:min(100%,200px)}
  .sf .card,.cy .card{display:grid;grid-template-columns:48px 1fr;column-gap:16px;align-content:start}
  .sf .card .ic,.cy .card .ic{grid-row:span 3;width:48px;height:48px;margin:0}
  .cy .tg{grid-column:2}
  summary{font-size:17px;padding:20px 0}
  details p{padding-right:0}
}
'''

JS = r'''
const nav=document.querySelector('nav');
addEventListener('scroll',()=>nav.classList.toggle('sc',scrollY>8),{passive:true});
// 탭 + 움직이는 하이라이트
const tabs=document.querySelector('.tabs'),pill=tabs.querySelector('.pill');
const movePill=b=>{pill.style.width=b.offsetWidth+'px';pill.style.transform='translateX('+(b.offsetLeft-5)+'px)'};
tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>{
  tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
  document.querySelectorAll('.tour').forEach(t=>t.hidden=t.id!==b.dataset.t);
  movePill(b);
});
const sync=()=>movePill(tabs.querySelector('.on'));
sync();addEventListener('resize',sync);document.fonts&&document.fonts.ready.then(sync);
// 순서대로 등장
document.querySelectorAll('.sg').forEach(g=>[...g.children].forEach((c,i)=>c.style.setProperty('--i',i+1)));
document.querySelectorAll('.tour').forEach(g=>[...g.children].forEach((c,i)=>c.style.setProperty('--i',i)));
// 숫자 카운트업
const count=el=>{const to=+el.dataset.n,d=+(el.dataset.d||0),t0=performance.now(),D=1400;
  const f=t=>{const p=Math.min(1,(t-t0)/D),e=1-Math.pow(1-p,3);el.textContent=(to*e).toFixed(d);if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const show=el=>{el.classList.add('in');if(!reduce)el.querySelectorAll('[data-n]').forEach(count)};
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){show(e.target);io.unobserve(e.target)}}),{threshold:.15,rootMargin:'0px 0px -40px 0px'}):null;
document.querySelectorAll('.rv').forEach(el=>io?io.observe(el):show(el));
'''


def build():
    hero = img('g_hero')
    marq = ''.join(f'<span><img src="{img(i)}" alt="">{t}</span>' for i, t in MARQ)
    return f'''<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>핀구 소개 가이드</title>
<meta name="description" content="용돈 쓰는 습관이 그대로 금융 공부가 되는 앱, 핀구. 아이는 게임처럼 배우고 부모님은 레포트로 확인해요.">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>{CSS}</style></head><body>

<nav><div class="w">
  <a class="logo" href="#top"><img src="{img('o_logo')}" alt="">핀구</a>
  <div class="ln"><a href="#why">왜 핀구인가요</a><a href="#video">소개 영상</a><a href="#tour">화면 둘러보기</a><a href="#report">성장 레포트</a><a href="#start">시작하기</a><a href="#faq">자주 묻는 질문</a></div>
  <a class="btn b1" href="{URL}" target="_blank" rel="noopener">체험하기</a>
</div></nav>

<header class="hero" id="top">
  <div class="art" aria-hidden="true">
    <img src="{hero}" alt="">
    <i class="spark s1"></i><i class="spark s2"></i><i class="spark s3"></i>
    <div class="toast t2"><img src="{img('o_piggy')}" alt=""><div><b>자전거 모으기</b><div class="bar"><i></i></div></div></div>
    <div class="toast t1"><img src="{img('o_q')}" alt=""><div><b>퀴즈 정답!</b><small>경험치 +10</small></div></div>
  </div>
  <div class="w"><div class="tx">
    <span class="tg">🐧 초등학생을 위한 금융 교육 앱</span>
    <h1>용돈 쓰는 습관이<br>그대로 <em>금융 공부</em>가 돼요</h1>
    <p>아이는 게임하듯 퀴즈를 풀고, 받은 돈과 쓴 돈을 용돈기입장에 직접 적어 봐요. 부모님은 아이가 무엇을 배웠고 용돈을 어디에 썼는지 레포트로 받아 보세요.</p>
    <div class="cta"><a class="btn w1" href="{URL}" target="_blank" rel="noopener">지금 체험하기 <span class="ar">→</span></a><a class="btn g1" href="#video">소개 영상 보기</a></div>
  </div>
  <img class="mimg" src="{hero}" alt="아이를 안고 있는 핀구 펭귄 가족"></div>
</header>

<div class="mq" aria-hidden="true"><div class="tr">{marq}{marq}</div></div>

<section class="why" id="why"><div class="w rv">
  {hd('왜 지금 금융 교육일까요', '돈은 일찍 쓰기 시작하는데,<br>배울 곳은 마땅치 않아요', '요즘 아이들은 카드와 간편결제를 보며 자라요. 그런데 돈을 어떻게 다뤄야 하는지는 따로 배울 기회가 거의 없어요.')}
  <div class="grid g3 st body sg">
    <div class="card"><b><span data-n="3.9" data-d="1">3.9</span><small>%p 하락</small></b><h3>초등학생 경제 이해력이 떨어졌어요</h3><p>2024년 조사에서 확인된 결과예요</p></div>
    <div class="card"><b><span data-n="2010">2010</span><small>년 이후 출생</small></b><h3>현금보다 휴대폰 결제가 익숙해요</h3><p>지금 초등학생은 카드와 간편결제를 보며 자란 첫 세대예요</p></div>
    <div class="card"><b><span data-n="10">10</span><small>곳에서 받는 용돈</small></b><h3>부모님, 조부모님, 친척까지</h3><p>용돈 받을 곳은 많아졌지만, 아이 혼자 관리하기는 더 어려워졌어요</p></div>
  </div>
</div></section>

<section id="how"><div class="w rv">
  {hd('핀구는 이런 앱이에요', '아이에겐 놀이처럼,<br>부모님에겐 든든하게')}
  <div class="grid g2 ab body sg">
    <article class="card">
      <div class="who"><img src="{img('p_main')}" alt=""><div><small>아이에게</small><h3>놀면서 배우는 금융</h3></div></div>
      <div class="lb">이런 말, 자주 하죠</div>
      <ul><li>경제는 재미없어요</li><li>무슨 말인지 너무 어려워요</li><li>저축은 그냥 참는 거잖아요</li></ul>
      <div class="sol"><small>핀구에서는</small><p>퀴즈와 미션으로 쉽게 배우고, 직접 써 보고 돌아보면서 돈 관리하는 법을 스스로 익혀요.</p></div>
    </article>
    <article class="card">
      <div class="who"><img src="{img('p_family')}" alt=""><div><small>부모님에게</small><h3>믿고 맡기는 금융 교육</h3></div></div>
      <div class="lb">이런 고민, 있으셨죠</div>
      <ul><li>제대로 배우고 있는 걸까요?</li><li>용돈을 어디에 썼는지 모르겠어요</li><li>저도 가르칠 자신이 없어요</li></ul>
      <div class="sol"><small>핀구에서는</small><p>학교 교과 내용에 맞춰 가르치고, 아이의 소비와 학습 기록을 매달 레포트로 정리해 드려요.</p></div>
    </article>
  </div>
</div></section>

<section class="bg2" id="video"><div class="w rv">
  <div class="vd sg">
    <div class="vf"><video src="{URL}/promo.mp4" poster="{URL}/promo_poster.jpg" controls playsinline preload="none"></video></div>
    <div>
      {hd('소개 영상', '우리 아이 첫 경제 수업,<br>영상으로 먼저 만나 보세요', '기존 돈 교육이 어디서 막히는지, 핀구는 아이 눈높이로 어떻게 풀었는지 수업 시간표처럼 담았어요.')}
      <ul class="pts">
        <li><i>1</i><span><b>1~5교시</b>: 기록하기, 생각하기, 모으기, 돈 박물관, 경제 탐정</span></li>
        <li><i>2</i><span><b>방과후 가족 시간</b>: 용돈 계약서, 용돈 부탁, 성장 레포트</span></li>
        <li><i>3</i><span>앱의 <b>더보기 → 핀구 소개 영상</b>에서도 볼 수 있어요</span></li>
      </ul>
      <a class="btn b1" href="{URL}" target="_blank" rel="noopener">직접 써 보기 <span class="ar">→</span></a>
    </div>
  </div>
</div></section>

<section><div class="w rv">
  {hd('핀구의 학습 사이클', '배우고, 써 보고,<br>돌아보고, 확인해요', '이 네 단계를 매주 반복하면서 돈 다루는 습관이 자리 잡아요.')}
  <div class="cy body"><div class="trk"><i></i></div><div class="grid g4 sg">{''.join(f'<div class="it" style="--i:{k}"><div class="dot">{k+1}</div><div class="card"><img class="ic" src="{img(i)}" alt=""><h3>{t}</h3><span class="tg">{f}</span><p>{d}</p></div></div>' for k, (i, t, f, d) in enumerate(CYCLE))}</div></div>
</div></section>

<section class="bg2" id="tour"><div class="w rv">
  {hd('화면 둘러보기', '실제 화면으로 미리 보세요', '글을 읽기 전에 그림이 먼저 눈에 들어오도록 아이 눈높이에 맞췄어요.')}
  <div class="tabs" role="tablist"><span class="pill"></span><button class="on" data-t="t-kid">👦 아이 화면</button><button data-t="t-par">👩 부모님 화면</button></div>
  <div class="tour" id="t-kid">{''.join(phone(s, c, d) for s, c, d in KID)}</div>
  <div class="tour" id="t-par" hidden>{''.join(phone(s, c, d) for s, c, d in PAR)}</div>
</div></section>

<section id="report"><div class="w rv">
  <div class="rp">
    <div>
      {hd('부모님을 위한 성장 레포트', '한 달 동안 아이가<br>어떻게 자랐는지 알려 드려요', '용돈 쓰기, 퀴즈 공부, 주식 연습 기록을 분야별 핀구 코치가 살펴보고, 우리 아이에게 맞는 조언을 정리해 드려요. 코치는 앱 속 캐릭터예요.')}
      <div class="xs sg">{''.join(f'<div class="card x"><img src="{img(x)}" alt=""><div><h3>{r}<small>{n}</small></h3><p>{d}</p></div></div>' for x, r, n, d in EXPERTS)}</div>
    </div>
    <div class="shots">{phone('p_report')}{phone('p_rp_spend')}</div>
  </div>
</div></section>

<section class="bg2" id="start"><div class="w rv">
  {hd('시작하기', '세 단계면 바로 시작해요', '휴대폰 브라우저에서 바로 열려요. PC에서도 쓸 수 있어요.')}
  <div class="grid g3 body sg">{''.join(f'<div class="card sp"><div class="n">{k+1}</div><h3>{t}</h3><p>{d}</p>{phone(s)}</div>' for k, (s, t, d) in enumerate(STEPS))}</div>
</div></section>

<section><div class="w rv">
  {hd('5분 체험 코스', '처음이라면<br>이 순서대로 해 보세요', '아이 계정과 보호자 계정을 하나씩 만들어 연결하면 핀구의 흐름을 전부 볼 수 있어요.')}
  <div class="crs body">
    <ol class="sg">{''.join(f'<li class="card"><i>{k+1}</i><img src="{img(i)}" alt=""><div><h3>{t}</h3><p>{d}</p></div></li>' for k, (i, t, d) in enumerate(COURSE))}</ol>
    <div class="side"><img src="{img('g_start')}" alt=""><h3>며칠씩 기다리지 않아도 돼요</h3><p>화면 속 시계 버튼(시간 여행)으로 하루나 일주일을 넘기면 용돈날, 랭킹, 레포트가 어떻게 바뀌는지 바로 볼 수 있어요.</p></div>
  </div>
</div></section>

<section class="bg2"><div class="w rv">
  {hd('안심하고 맡기세요', '부모님이 함께 지켜보니까<br>안심할 수 있어요')}
  <div class="grid g4 sf body sg">{''.join(f'<div class="card"><img class="ic" src="{img(i)}" alt=""><h3>{t}</h3><p>{d}</p></div>' for i, t, d in SAFE)}</div>
</div></section>

<section id="faq"><div class="w rv">
  {hd('자주 묻는 질문', '궁금한 점을 모았어요')}
  <div class="fq">{''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in FAQ)}</div>
</div></section>

<section class="end"><i class="bub"></i><i class="bub"></i><div class="w">
  <img src="{img('g_start')}" alt="">
  <h2>우리 아이 첫 금융 공부,<br>오늘 핀구로 시작해 보세요</h2>
  <p class="lead">체험판은 아이디와 비밀번호만 정하면 1분 안에 시작할 수 있어요.</p>
  <a class="btn w1" href="{URL}" target="_blank" rel="noopener">핀구 시작하기 <span class="ar">→</span></a>
  <div class="url">{HOST}</div>
</div></section>

<footer>FINGOO, 핀테크 친구 핀구. 이 페이지의 화면과 금액은 체험용 예시예요</footer>
<script>{JS}</script>
</body></html>'''


if __name__ == '__main__':
    out = os.path.join(ROOT, '핀구_소개가이드.html')
    open(out, 'w', encoding='utf-8').write(build())
    print(out, round(os.path.getsize(out) / 1024), 'KB')
    shutil.copy(out, os.path.join(ROOT, 'web', 'public', 'guide.html'))  # 앱에서 /guide 로 열림
