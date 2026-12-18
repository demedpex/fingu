# -*- coding: utf-8 -*-
# 핀구 소개·사용 가이드 페이지 생성 → 핀구_소개가이드.html (이미지 base64 내장, 단일 파일)
# 사용: python3 tools/guide.py
import base64, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'https://fingu-rho.vercel.app'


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
    ('k_home', '홈', '내 핀머니와 오늘 할 일을 한눈에'),
    ('market', '핀구마켓', '핀머니로 간식·문구를 골라 사요'),
    ('k_moa_list', '모으기', '갖고 싶은 걸 정하고 조금씩 모아요'),
    ('k_quiz', '퀴즈 지도', '전국 지도를 돌며 금융 퀴즈를 풀어요'),
    ('k_stock_cases', '주식 탐정', '사건을 풀며 모의 주식을 배워요'),
    ('diary_write', '소비일기', '이번 주 소비를 기분과 함께 돌아봐요'),
    ('contract_signed', '용돈 계약서', '보호자와 용돈 약속을 계약서로'),
    ('k_rank', '주간 랭킹', '친구들과 금융 습관 점수를 겨뤄요'),
]
PAR = [
    ('p_home', '보호자 홈', '아이 지갑·최근 소비를 바로 확인'),
    ('p_moa_req', '모으기 승인', '아이의 목표를 보고 응원 카드와 함께 승인'),
    ('p_report', '금융 성장 레포트', '한 달 습관을 전문가 시선으로 정리'),
    ('p_rp_spend', '소비 분석', '어디에 얼마나 썼는지 카테고리별로'),
    ('s_pfam', '가족 연결', '형제·자매도 한 가족으로 함께 관리'),
    ('time_sheet', '시간 여행', '하루·일주일을 넘겨 결과를 바로 체험'),
]


def tour(items):
    return ''.join(phone(s, c, d) for s, c, d in items)


CYCLE = [
    ('o_q', '교육', '퀴즈 지도 · 주식 탐정', '교과과정과 맞춘 금융 퀴즈, 사건을 풀며 배우는 모의 주식'),
    ('o_coin', '실천', '마켓 · 모으기 · 용돈 계약서', '핀머니로 직접 사고, 모으고, 약속해요'),
    ('o_diary', '회고', '소비일기 · 투자 일기', '이번 주 소비와 투자를 기분과 함께 돌아봐요'),
    ('o_report', '분석', '보호자 레포트', '아이의 습관을 데이터로 정리해 보호자에게 전해요'),
]

STEPS = [
    ('intro2', '1', '접속하고 체험 시작하기', f'휴대폰에서 <a href="{URL}" target="_blank" rel="noopener">fingu-rho.vercel.app</a>에 들어가 인트로를 넘기고 <b>체험 시작하기</b>를 눌러요. 다음부터는 만든 아이디로 로그인해요.'),
    ('s_role_kid', '2', '아이 또는 보호자 고르기', '아이디·비밀번호·닉네임만 만들면 끝. 이름, 전화번호 같은 개인정보는 받지 않아요. 가입하면 체험용 핀머니가 바로 들어와요.'),
    ('s_link_np', '3', '가족 연결하기', '<b>더보기 → 가족 연결</b>에서 상대 아이디로 요청하거나, 6자리 가족 코드를 주고받아요. 상대가 수락하면 한 가족이 돼요.'),
]

COURSE = [
    ('o_q', '퀴즈 하나 풀기', '아이 계정 → 퀴즈 지도에서 첫 도시 퀴즈를 풀고 경험치를 받아요.'),
    ('o_basket', '마켓에서 사 보기', '핀구마켓에서 간식 하나를 사고 지갑에서 잔액이 줄어드는 걸 봐요.'),
    ('o_piggy', '모으기 만들기', '갖고 싶은 물건으로 목표를 만들면 보호자에게 승인 요청이 가요.'),
    ('o_mail', '보호자로 승인하기', '보호자 계정에서 요청을 승인하고 응원 카드를 보내요.'),
    ('o_diary', '소비일기 쓰기', '이번 주 기분과 가장 잘한 소비를 적어요.'),
    ('o_calendar', '시간 여행으로 일주일 넘기기', '화면의 시계 버튼으로 일주일을 넘기면 용돈 지급, 랭킹 정산, 레포트가 한 번에 바뀌어요.'),
]

SAFE = [
    ('o_purse', '미리 충전한 핀머니만', '보호자가 넣어 준 만큼만 쓸 수 있어 과소비 걱정이 없어요.'),
    ('o_chart', '주식은 모의투자', '주식 탐정은 실제 돈이 오가지 않는 연습용 투자예요.'),
    ('o_mail', '중요한 건 보호자 승인', '모으기 시작, 용돈 계약, 모의투자 시작은 보호자와 함께해요.'),
    ('o_paw', '개인정보는 최소로', '아이디와 닉네임만 사용하고, 랭킹에도 닉네임만 보여요.'),
]

FAQ = [
    ('진짜 돈이 드나요?', '아니요. 지금 공개된 핀구는 체험판이라 가입하면 체험용 핀머니가 지급되고, 실제 결제나 계좌 연결은 없어요.'),
    ('아이 혼자서도 쓸 수 있나요?', '퀴즈, 마켓, 랭킹은 혼자서도 할 수 있어요. 다만 용돈 요청, 모으기, 용돈 계약서, 주식 탐정은 보호자와 연결해야 시작할 수 있어요. 함께 배우는 게 핀구의 핵심이거든요.'),
    ('보호자 한 명이 아이 여러 명을 연결할 수 있나요?', '네. 형제·자매를 한 가족으로 묶으면 보호자 홈에서 아이별로 지갑과 소비를 바꿔 가며 볼 수 있고, 랭킹의 "우리 가족" 탭에서 서로 겨룰 수도 있어요.'),
    ('랭킹 점수는 어떻게 모으나요?', '출석, 퀴즈 정답, 소비일기, 모으기 입금, 주식 탐정 사건 해결처럼 좋은 금융 습관을 실천하면 점수가 쌓여요. 매주 월요일에 새로 시작하고, 1~3등은 트로피와 경험치를 받아요. 랭킹에는 닉네임, 캐릭터, 레벨만 보여요.'),
    ('혼자 두 역할을 다 체험해 보고 싶어요.', '브라우저 두 개(또는 일반 창 + 시크릿 창)에서 아이 계정과 보호자 계정을 각각 만들고 가족 연결을 하면 요청과 승인을 양쪽에서 확인할 수 있어요.'),
    ('며칠씩 기다려야 결과를 볼 수 있나요?', '아니요. 화면 오른쪽 아래 시계 버튼의 시간 여행으로 하루 또는 일주일을 바로 넘길 수 있어요. 용돈 지급, 주식 결과, 모으기 기한이 그에 맞춰 처리돼요.'),
]


def cards(items, cls):
    return ''.join(f'<div class="{cls}"><img src="{img(i)}" alt=""><b>{t}</b><p>{d}</p></div>' for i, t, d in items)


CSS = r'''
:root{--b:#348BFF;--b2:#1F6FE5;--bl:#E9F2FF;--navy:#0F1A5C;--ink:#191F28;--ink2:#4E5968;--ink3:#8B95A1;--line:#E5E8EB;--bg:#F7F9FC;--y:#FFC83D;color-scheme:light}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font-family:'Pretendard Variable',Pretendard,-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;color:var(--ink);background:#fff;line-height:1.6;word-break:keep-all;-webkit-font-smoothing:antialiased}
img{display:block;max-width:100%}
a{color:inherit}
.w{max-width:1120px;margin:0 auto;padding:0 24px}
section{padding:96px 0}
.eb{display:inline-block;font-size:14px;font-weight:700;color:var(--b);background:var(--bl);padding:6px 12px;border-radius:99px}
h2{font-size:clamp(28px,4.2vw,42px);line-height:1.3;letter-spacing:-.02em;margin:16px 0 12px;font-weight:800}
.lead{font-size:clamp(16px,1.8vw,19px);color:var(--ink2)}
.btn{display:inline-flex;align-items:center;gap:8px;height:54px;padding:0 26px;border-radius:16px;font-weight:700;font-size:17px;text-decoration:none;transition:transform .15s,box-shadow .15s}
.btn:hover{transform:translateY(-2px)}
.btn.w1{background:#fff;color:var(--b);box-shadow:0 10px 30px rgba(10,40,120,.25)}
.btn.g1{background:rgba(255,255,255,.16);color:#fff;border:1.5px solid rgba(255,255,255,.5)}
.btn.b1{background:var(--b);color:#fff;box-shadow:0 10px 24px rgba(52,139,255,.35)}

/* nav */
nav{position:sticky;top:0;z-index:20;background:rgba(255,255,255,.88);backdrop-filter:saturate(1.6) blur(14px);-webkit-backdrop-filter:saturate(1.6) blur(14px);border-bottom:1px solid var(--line)}
nav .w{display:flex;align-items:center;gap:20px;height:64px}
.logo{display:flex;align-items:center;gap:8px;font-weight:800;font-size:20px;text-decoration:none}
.logo img{width:32px;height:32px;border-radius:9px}
nav .ln{display:flex;gap:22px;margin-left:auto;font-size:15px;color:var(--ink2)}
nav .ln a{text-decoration:none}
nav .ln a:hover{color:var(--b)}
nav .btn{height:40px;padding:0 16px;font-size:15px;border-radius:12px}

/* hero */
.hero{position:relative;background:#429BFD;background-repeat:no-repeat;background-image:url(HERO),linear-gradient(#429BFD 79.8%,#8FC5FE 79.8%);background-size:auto 100%,100% 100%;background-position:calc(100% + 120px) center,0 0;color:#fff;padding:0;overflow:hidden}
.hero .w{min-height:620px;display:flex;align-items:center}
.hero .tx{max-width:600px;padding:80px 0}
.hero p{max-width:480px}
@media (max-width:1180px){.hero{background-position:calc(100% + 300px) center,0 0}.hero .tx{max-width:440px}}
.hero .tg{display:inline-flex;gap:8px;align-items:center;font-weight:700;font-size:15px;background:rgba(255,255,255,.18);padding:8px 14px;border-radius:99px}
.hero h1{font-size:clamp(36px,5vw,62px);line-height:1.18;letter-spacing:-.03em;font-weight:900;margin:22px 0 18px}
.hero h1 em{font-style:normal;color:var(--y)}
.hero p{font-size:clamp(17px,2vw,20px);opacity:.92}
.hero .cta{display:flex;flex-wrap:wrap;gap:12px;margin-top:34px}
.hero .mimg{display:none}

/* stats */
.why{background:var(--navy);color:#fff}
.why .lead{color:rgba(255,255,255,.75)}
.why .eb{background:rgba(255,255,255,.12);color:#9CC4FF}
.st{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:44px}
.st div{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:24px;padding:28px}
.st b{display:block;font-size:clamp(34px,4vw,46px);font-weight:900;color:var(--y);letter-spacing:-.02em;line-height:1.2}
.st span{display:block;margin-top:8px;color:rgba(255,255,255,.82);font-size:16px}
.st small{display:block;margin-top:10px;color:rgba(255,255,255,.5);font-size:13px}

/* as-is to-be */
.ab{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:44px}
.ab .c{border-radius:28px;padding:32px;background:var(--bg);display:flex;flex-direction:column;gap:18px}
.ab .who{display:flex;align-items:center;gap:12px;font-weight:800;font-size:20px}
.ab .who img{width:56px;height:56px;object-fit:contain}
.ab .q{display:flex;flex-wrap:wrap;gap:8px}
.ab .q span{background:#fff;border:1px solid var(--line);border-radius:14px 14px 14px 4px;padding:8px 14px;color:var(--ink3);font-size:15px}
.ab .ar{color:var(--b);font-weight:800;font-size:14px}
.ab .to{background:#fff;border-radius:20px;padding:20px;font-size:17px;font-weight:600;box-shadow:0 6px 20px rgba(20,40,80,.06)}
.ab .to b{color:var(--b)}

/* cycle */
.cy{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:44px;counter-reset:n}
.cy div{position:relative;background:#fff;border:1px solid var(--line);border-radius:24px;padding:28px 24px}
.cy div:not(:last-child)::after{content:'';position:absolute;right:-13px;top:50%;width:10px;height:10px;border-top:2.5px solid var(--b);border-right:2.5px solid var(--b);transform:translateY(-50%) rotate(45deg);z-index:1}
.cy img{width:64px;height:64px;object-fit:contain}
.cy i{font-style:normal;display:block;margin-top:14px;font-size:13px;font-weight:700;color:var(--b)}
.cy b{display:block;font-size:24px;font-weight:800}
.cy em{font-style:normal;display:block;font-weight:700;font-size:15px;margin-top:4px}
.cy p{color:var(--ink2);font-size:15px;margin-top:10px}
.bg2{background:var(--bg)}

/* tour */
.tabs{display:inline-flex;background:var(--bg);border-radius:16px;padding:5px;margin-top:32px}
.tabs button{border:0;background:none;font:inherit;font-weight:700;font-size:16px;padding:10px 22px;border-radius:12px;color:var(--ink3);cursor:pointer}
.tabs button.on{background:#fff;color:var(--ink);box-shadow:0 2px 10px rgba(0,0,0,.08)}
.tour{display:grid;grid-template-columns:repeat(4,1fr);gap:28px 20px;margin-top:32px}
.tour[hidden]{display:none}
.ph{margin:0}
.ph .fr{border-radius:28px;padding:7px;background:#111;box-shadow:0 18px 40px rgba(20,40,80,.16);transition:transform .25s}
.ph:hover .fr{transform:translateY(-6px)}
.ph .fr img{border-radius:22px;width:100%;aspect-ratio:390/844;object-fit:cover;background:#eee}
.ph figcaption{margin-top:14px;text-align:center}
.ph figcaption b{display:block;font-size:17px}
.ph figcaption span{display:block;font-size:14px;color:var(--ink2)}

/* start */
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:44px}
.sp{background:#fff;border-radius:28px;padding:24px 24px 28px;border:1px solid var(--line)}
.sp .n{width:36px;height:36px;border-radius:50%;background:var(--b);color:#fff;font-weight:800;display:grid;place-items:center}
.sp h3{font-size:20px;margin:14px 0 6px}
.sp p{color:var(--ink2);font-size:15px}
.sp p a{color:var(--b);font-weight:700}
.sp .ph{max-width:230px;margin:24px auto 0}

/* course */
.crs{display:grid;grid-template-columns:1fr 340px;gap:40px;align-items:center;margin-top:44px}
.crs ol{list-style:none;display:flex;flex-direction:column;gap:12px}
.crs li{display:flex;gap:16px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:20px;padding:16px 20px}
.crs li img{width:48px;height:48px;object-fit:contain;flex:none}
.crs li b{display:block;font-size:17px}
.crs li span{display:block;color:var(--ink2);font-size:15px}
.crs li i{font-style:normal;flex:none;width:28px;height:28px;border-radius:50%;background:var(--bl);color:var(--b);font-weight:800;font-size:14px;display:grid;place-items:center}
.crs .side{background:var(--b);border-radius:32px;padding:32px;color:#fff;text-align:center}
.crs .side img{width:200px;margin:0 auto}
.crs .side b{display:block;font-size:22px;margin-top:12px}
.crs .side p{opacity:.9;font-size:15px;margin-top:6px}

/* safe */
.sf{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:44px}
.sf div{background:var(--bg);border-radius:24px;padding:28px 24px}
.sf img{width:56px;height:56px;object-fit:contain}
.sf b{display:block;font-size:18px;margin-top:14px}
.sf p{color:var(--ink2);font-size:15px;margin-top:6px}

/* faq */
.fq{margin-top:36px;border-top:1px solid var(--line)}
details{border-bottom:1px solid var(--line)}
summary{list-style:none;cursor:pointer;padding:22px 4px;font-weight:700;font-size:18px;display:flex;justify-content:space-between;gap:16px}
summary::-webkit-details-marker{display:none}
summary::after{content:'+';color:var(--b);font-size:24px;line-height:1;transition:transform .2s}
details[open] summary::after{transform:rotate(45deg)}
details p{padding:0 4px 22px;color:var(--ink2);font-size:16px}

/* end */
.end{background:var(--b);color:#fff;text-align:center;position:relative;overflow:hidden}
.end::before,.end::after{content:'';position:absolute;border-radius:200px 200px 0 0;background:rgba(255,255,255,.08);bottom:0}
.end::before{width:320px;height:380px;left:-60px}
.end::after{width:260px;height:300px;right:-40px}
.end .w{position:relative;z-index:1}
.end img{width:180px;margin:0 auto;animation:bob 3s ease-in-out infinite}
.end h2{margin-top:8px}
.end .lead{color:rgba(255,255,255,.88)}
.end .btn{margin-top:28px}
.end .url{margin-top:14px;font-size:14px;opacity:.75}
@keyframes bob{50%{transform:translateY(-10px)}}
footer{background:var(--navy);color:rgba(255,255,255,.6);font-size:14px;padding:28px 0;text-align:center}

.rv{opacity:0;transform:translateY(24px);transition:opacity .7s,transform .7s}
.rv.in{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.rv{opacity:1;transform:none;transition:none}.end img{animation:none}html{scroll-behavior:auto}}

@media (max-width:960px){
  nav .ln{display:none}
  nav .btn{margin-left:auto}
  .tour{grid-template-columns:repeat(3,1fr)}
  .cy{grid-template-columns:1fr 1fr}
  .cy div:nth-child(2)::after{display:none}
  .sf{grid-template-columns:1fr 1fr}
  .crs{grid-template-columns:1fr}
  .crs .side{display:none}
}
@media (max-width:720px){
  .w{padding:0 16px}
  section{padding:64px 0}
  .hero{background-image:none}
  .hero .w{min-height:0;flex-direction:column;align-items:stretch}
  .hero .tx{padding:48px 0 8px}
  .hero .mimg{display:block;width:calc(100% + 32px);max-width:none;margin:0 -16px;aspect-ratio:4/3;object-fit:cover;object-position:72% 50%}
  .hero .btn{flex:1;justify-content:center}
  .st,.ab,.steps{grid-template-columns:1fr}
  .cy{grid-template-columns:1fr}
  .cy div::after{display:none}
  .tour{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:16px;margin:32px -16px 0;padding:0 16px 12px;scrollbar-width:none}
  .tour::-webkit-scrollbar{display:none}
  .tour .ph{flex:0 0 62%;scroll-snap-align:center}
  .tour[hidden]{display:none}
  .sf{grid-template-columns:1fr}
  .ab .c,.sp{padding:24px}
  summary{font-size:17px}
}
'''

JS = r'''
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));
  document.querySelectorAll('.tour').forEach(t=>t.hidden=t.id!==b.dataset.t);
});
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12}):null;
document.querySelectorAll('.rv').forEach(el=>io?io.observe(el):el.classList.add('in'));
'''


def build():
    hero = img('g_hero')
    css = CSS.replace('HERO', hero)
    return f'''<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>핀구 소개 가이드</title>
<meta name="description" content="아이의 행동이 금융교육이 되는 순간, 핀테크 친구 핀구. 처음 보는 분도 3분이면 이해하고 시작할 수 있는 안내서.">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>{css}</style></head><body>

<nav><div class="w">
  <a class="logo" href="#top"><img src="{img('o_logo')}" alt="">핀구</a>
  <div class="ln"><a href="#why">왜 핀구?</a><a href="#how">핀구는</a><a href="#tour">기능 둘러보기</a><a href="#start">시작하기</a><a href="#faq">자주 묻는 질문</a></div>
  <a class="btn b1" href="{URL}" target="_blank" rel="noopener">체험하기</a>
</div></nav>

<header class="hero" id="top"><div class="w">
  <div class="tx">
    <span class="tg">🐧 핀테크 친구, 핀구</span>
    <h1>아이의 행동이<br><em>금융교육</em>이 되는 순간</h1>
    <p>용돈을 쓰고, 모으고, 돌아보는 매일의 행동이 그대로 배움이 돼요. 보호자와 함께, 친구와 함께 쉽고 재미있게.</p>
    <div class="cta"><a class="btn w1" href="{URL}" target="_blank" rel="noopener">지금 체험하기 →</a><a class="btn g1" href="#start">3분 사용법</a></div>
  </div>
  <img class="mimg" src="{hero}" alt="핀구 보호자와 아이 펭귄">
</div></header>

<section class="why" id="why"><div class="w rv">
  <span class="eb">왜 지금 금융교육일까요?</span>
  <h2>돈을 처음 쓰는 나이는 빨라졌는데,<br>배우는 방법은 그대로예요</h2>
  <p class="lead">알파세대는 태어날 때부터 디지털 결제를 보고 자랐어요. 하지만 금융은 여전히 "어렵고 재미없는 공부"로 남아 있어요.</p>
  <div class="st">
    <div><b>3.9%p ↓</b><span>초등학생 경제 이해력 하락</span><small>2024년 조사 기준</small></div>
    <div><b>2010년 이후</b><span>태어난 알파세대, 디지털 네이티브</span><small>모바일 결제가 익숙한 첫 세대</small></div>
    <div><b>텐포켓</b><span>부모·조부모·친척까지 열 개의 주머니</span><small>용돈은 늘었지만 관리는 어려워요</small></div>
  </div>
</div></section>

<section id="how"><div class="w rv">
  <span class="eb">핀구는 이런 서비스예요</span>
  <h2>아이에겐 재미있는 놀이,<br>보호자에겐 믿을 수 있는 금융 선생님</h2>
  <div class="ab">
    <div class="c">
      <div class="who"><img src="{img('p_main')}" alt="">아이에게</div>
      <div class="q"><span>금융은 재미없어요</span><span>단어가 어려워요</span><span>그냥 저축하래요</span></div>
      <div class="ar">핀구와 함께라면 ↓</div>
      <div class="to">친구·보호자와 함께 <b>쉽고 재미있게</b> 금융 습관을 기르고, 소비를 돌아보며 <b>스스로 배우는</b> 주도적인 금융 교육</div>
    </div>
    <div class="c">
      <div class="who"><img src="{img('p_family')}" alt="">보호자에게</div>
      <div class="q"><span>교육이 되는지 모르겠어요</span><span>어디 쓰는지 확인이 어려워요</span><span>저도 금융을 잘 몰라요</span></div>
      <div class="ar">핀구와 함께라면 ↓</div>
      <div class="to"><b>교과과정</b>과 맥을 같이하고, 아이의 <b>소비 내역과 학습</b>을 함께 점검해 주는 금융교육 전문가</div>
    </div>
  </div>
</div></section>

<section class="bg2"><div class="w rv">
  <span class="eb">핀구의 학습 사이클</span>
  <h2>배우고, 해 보고, 돌아보고, 확인해요</h2>
  <p class="lead">네 단계가 한 바퀴씩 돌 때마다 아이의 금융 습관이 한 뼘씩 자라요.</p>
  <div class="cy">{''.join(f'<div><img src="{img(i)}" alt=""><i>STEP {k+1}</i><b>{t}</b><em>{f}</em><p>{d}</p></div>' for k, (i, t, f, d) in enumerate(CYCLE))}</div>
</div></section>

<section id="tour"><div class="w rv">
  <span class="eb">기능 둘러보기</span>
  <h2>실제 화면으로 미리 보기</h2>
  <p class="lead">글보다 그림이 먼저 보이도록, 아이 눈높이에 맞춰 만들었어요.</p>
  <div class="tabs"><button class="on" data-t="t-kid">👦 아이 화면</button><button data-t="t-par">👩 보호자 화면</button></div>
  <div class="tour" id="t-kid">{tour(KID)}</div>
  <div class="tour" id="t-par" hidden>{tour(PAR)}</div>
</div></section>

<section class="bg2" id="start"><div class="w rv">
  <span class="eb">시작하기</span>
  <h2>3단계면 바로 시작해요</h2>
  <p class="lead">앱 설치 없이 휴대폰 브라우저에서 바로 열려요. PC에서도 볼 수 있어요.</p>
  <div class="steps">{''.join(f'<div class="sp"><div class="n">{n}</div><h3>{t}</h3><p>{d}</p>{phone(s)}</div>' for s, n, t, d in STEPS)}</div>
</div></section>

<section><div class="w rv">
  <span class="eb">5분 체험 코스</span>
  <h2>처음이라면 이 순서대로 해 보세요</h2>
  <p class="lead">아이 계정과 보호자 계정을 하나씩 만들어 연결하면 핀구의 모든 흐름을 볼 수 있어요.</p>
  <div class="crs">
    <ol>{''.join(f'<li><i>{k+1}</i><img src="{img(i)}" alt=""><div><b>{t}</b><span>{d}</span></div></li>' for k, (i, t, d) in enumerate(COURSE))}</ol>
    <div class="side"><img src="{img('g_start')}" alt=""><b>기다릴 필요 없어요</b><p>시간 여행으로 하루, 일주일을 넘기며<br>용돈·랭킹·레포트 변화를 바로 확인해요</p></div>
  </div>
</div></section>

<section class="bg2"><div class="w rv">
  <span class="eb">안심하고 쓰세요</span>
  <h2>보호자가 함께 지켜보는 금융 놀이터</h2>
  <div class="sf">{cards(SAFE, 'x')}</div>
</div></section>

<section id="faq"><div class="w rv">
  <span class="eb">자주 묻는 질문</span>
  <h2>궁금한 점이 있나요?</h2>
  <div class="fq">{''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in FAQ)}</div>
</div></section>

<section class="end"><div class="w">
  <img src="{img('g_start')}" alt="">
  <h2>오늘부터 우리 아이의<br>첫 금융 친구를 만나 보세요</h2>
  <p class="lead">가입은 아이디와 비밀번호만, 1분이면 끝나요.</p>
  <a class="btn w1" href="{URL}" target="_blank" rel="noopener">핀구 시작하기 →</a>
  <div class="url">{URL.replace('https://', '')}</div>
</div></section>

<footer>FINGOO · 핀테크 친구 핀구 · 이 페이지의 화면과 금액은 체험용 예시예요</footer>
<script>{JS}</script>
</body></html>'''


if __name__ == '__main__':
    out = os.path.join(ROOT, '핀구_소개가이드.html')
    open(out, 'w', encoding='utf-8').write(build())
    print(out, round(os.path.getsize(out) / 1024), 'KB')
    import shutil
    shutil.copy(out, os.path.join(ROOT, 'web', 'public', 'guide.html'))  # 앱에서 /guide 로 열림
