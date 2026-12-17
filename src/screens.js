/* ───────── UI helpers ───────── */
const SV = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  bell: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 004 0"/></svg>',
  gear: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>',
  chev: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg>',
  check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
  lock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M7 10V7a5 5 0 0110 0v3h1a1 1 0 011 1v10a1 1 0 01-1 1H6a1 1 0 01-1-1V11a1 1 0 011-1h1zm2 0h6V7a3 3 0 00-6 0v3z"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.3 2.6a1 1 0 011.4 0l8.5 8A1 1 0 0120.5 12H19v8a1 1 0 01-1 1h-4v-6h-4v6H6a1 1 0 01-1-1v-8H3.5a1 1 0 01-.7-1.7z"/></svg>',
  moa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 9.5c0-.3-.1-.6-.2-.9l1.7-2.1-2.8-.6A8 8 0 0012 4C7.6 4 4 7.1 4 11c0 2.2 1.1 4.1 2.9 5.4V20h3v-2.1a9 9 0 004 0V20h3v-3.6c1-.7 1.8-1.6 2.3-2.6H21V9.5zM15.5 11a1 1 0 110-2 1 1 0 010 2z"/></svg>',
  stock: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 20h16v2H4zM5 12h3v7H5zm5.5-5h3v12h-3zM16 9h3v10h-3z"/></svg>',
  quiz: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 16h-2v-2h2zm2.1-7.7l-.9.9c-.7.8-1.2 1.3-1.2 2.8h-2v-.5c0-1.1.4-2.1 1.2-2.8l1.2-1.3A2 2 0 0012 6a2 2 0 00-2 2H8a4 4 0 118 0c0 .9-.4 1.7-.9 2.3z"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg>',
  report: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 2h9l5 5v14a1 1 0 01-1 1H6a1 1 0 01-1-1V3a1 1 0 011-1zm2 10v6h2v-6zm3.5-3v9h2V9zM15 14v4h2v-4z"/></svg>',
};

const sb = () => `<div class="sb"><span>9:41</span><span class="ic"><svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor"><rect y="7" width="3" height="4" rx="1"/><rect x="4.5" y="5" width="3" height="6" rx="1"/><rect x="9" y="2.5" width="3" height="8.5" rx="1"/><rect x="13.5" width="3" height="11" rx="1"/></svg><i class="bat"></i></span></div>`;
const H = (t = '', o = {}) => `<div class="hdr">${o.nb ? '' : `<span class="bk">${o.x ? SV.x : SV.back}</span>`}<div class="t">${t}</div>${o.r ? `<div class="r">${o.r}</div>` : ''}</div>`;
const TABS = {
  kid: [['홈', 'home'], ['모으기', 'moa'], ['주식', 'stock'], ['퀴즈', 'quiz'], ['더보기', 'more']],
  parent: [['홈', 'home'], ['모으기', 'moa'], ['레포트', 'report'], ['더보기', 'more']],
};
const tabbar = (app, on) => `<div class="tabbar">${TABS[app].map(([l, k]) => `<button class="${l === on ? 'on' : ''}">${SV[k]}${l}</button>`).join('')}</div>`;
const L = o => `<div class="app ${o.dark ? 'dark' : ''} ${o.cls || ''}" style="${o.st || ''}">${o.scene ? `<div class="scene" style="background-image:url(${A(o.scene)})"></div>` : ''}${sb()}${o.h || ''}<div class="body">${o.b}</div>${o.f ? `<div class="foot">${o.f}</div>` : ''}${o.x || ''}${o.tab ? tabbar(...o.tab) : ''}${o.ov || ''}</div>`;
const bar = (p, c) => `<div class="bar"><i style="width:${p}%;${c ? 'background:' + c : ''}"></i></div>`;
const stepper = (n, tot) => `<div class="stepper">${Array.from({ length: tot }, (_, i) => `${i ? `<b class="${i < n ? 'on' : ''}"></b>` : ''}<i class="${i < n ? 'on' : ''}">${i + 1}</i>`).join('')}</div>`;
const prog = (n, tot) => `<div class="pad"><div class="bar" style="height:6px"><i style="width:${n / tot * 100}%"></i></div></div>`;
const numpad = () => `<div class="numpad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', '⌫'].map(k => `<button>${k}</button>`).join('')}</div>`;
const say = (txt, p = 'p_main', cls = '') => `<div class="row" style="align-items:flex-end;gap:4px">${I(p, '', 'width:76px;flex:none')}<div class="say ${cls}" style="flex:1;margin-bottom:22px">${txt}</div></div>`;
const sheet = (inner, center) => `<div class="ov ${center ? 'center' : ''}"><div class="sheet">${center ? '' : '<div class="grab"></div>'}${inner}</div></div>`;

function donut(parts, size = 170, sw = 30, center = '') {
  const r = (size - sw) / 2, C = 2 * Math.PI * r, tot = parts.reduce((a, b) => a + b.v, 0); let off = 0;
  return `<div style="position:relative;width:${size}px;height:${size}px;margin:0 auto"><svg width="${size}" height="${size}" style="transform:rotate(-90deg)">${parts.map(p => { const l = p.v / tot * C; const s = `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${p.c}" stroke-width="${sw}" stroke-dasharray="${l - 2} ${C - l + 2}" stroke-dashoffset="${-off}"/>`; off += l; return s; }).join('')}</svg><div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center">${center}</div></div>`;
}
function radar(vals, labels, size = 230) {
  const c = size / 2, R = size / 2 - 34, n = vals.length;
  const pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [c + Math.cos(a) * R * v, c + Math.sin(a) * R * v]; };
  const ring = v => vals.map((_, i) => pt(i, v).join(',')).join(' ');
  return `<svg width="${size}" height="${size}" style="display:block;margin:0 auto">${[.25, .5, .75, 1].map(v => `<polygon points="${ring(v)}" fill="none" stroke="#E3E8F0"/>`).join('')}<polygon points="${vals.map((v, i) => pt(i, v).join(',')).join(' ')}" fill="rgba(52,139,255,.25)" stroke="#348BFF" stroke-width="2"/>${labels.map((l, i) => { const [x, y] = pt(i, 1.22); return `<text x="${x}" y="${y}" font-size="10.5" font-weight="700" fill="#7C8497" text-anchor="middle" dominant-baseline="middle">${l}</text>`; }).join('')}</svg>`;
}
const vbars = (vals, labs, hi = vals.length - 1, avg) => `<div style="position:relative;display:flex;align-items:flex-end;gap:14px;height:130px;padding:0 6px">${avg ? `<div style="position:absolute;left:0;right:0;bottom:${avg}%;border-top:1.5px dashed var(--orange)"><span class="cap" style="position:absolute;right:0;top:-16px;color:var(--orange);font-weight:700">12세 평균</span></div>` : ''}${vals.map((v, i) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end"><b style="font-size:11px;color:${i === hi ? 'var(--sky)' : 'var(--g500)'}">${v}</b><div style="width:100%;height:${v}%;border-radius:8px 8px 4px 4px;background:${i === hi ? 'var(--sky)' : 'var(--g200)'}"></div><span class="cap">${labs[i]}</span></div>`).join('')}</div>`;

/* ───────── Screens ───────── */
const SCREENS = [];
const add = (id, g, t, src, notes, r) => SCREENS.push({ id, g, t, src, notes, r });
const G = {
  K1: '아이 · 홈 / 용돈', K2: '아이 · 일기', K3: '아이 · 모으기', K4: '아이 · 주식(핀구탐정)', K5: '아이 · 퀴즈', K6: '아이 · 더보기',
  P1: '부모 · 홈 / 모으기', P2: '부모 · 프리미엄 레포트',
};

/* ── 아이 · 홈 ── */
add('K-HOM-01', G.K1, '홈', 'after', [
  '상단 미작성 일기 알림 배너 → 일기 목록으로 이동',
  '레벨 카드: 칭호 · Lv · 경험치 바 · 다음 레벨까지 남은 exp',
  '용돈 박스: 잔액, [용돈 계약] [소비 내역] 바로가기',
  '오늘의 퀴즈 카드 스택 (좌우 스와이프, 카드별 획득 exp)',
  '미작성 일기 3종 카드 + 친구 레벨 목록',
], () => {
  const lv = lvInfo();
  return L({ tab: ['kid', '홈'], h: `<div class="hdr" style="padding:0 20px">${I('o_logo', '', 'height:28px;width:auto;border-radius:8px')}<span class="r row" style="gap:14px;color:var(--g700)">${SV.bell}</span></div>`, b: `<div class="pad">
    <div class="noti"><span class="nn">${I('o_mail')}</span><div class="grow"><div class="cap">아직 못 쓴 일기 알림 도착!</div><b style="font-size:15px">5월 셋째주 소비일기 쓰기</b></div><span style="color:var(--g300)">${SV.chev}</span></div>
    <div class="card lvcard mt12" style="background:linear-gradient(135deg,#348BFF,#69AAFF);color:#fff">
      <span class="chip wh">${KID.title}</span>
      <div class="h1 mt8">Lv.${lv.lv}</div>
      <div style="width:58%" class="mt12"><div class="bar" style="background:rgba(255,255,255,.3);height:8px"><i style="width:${lv.exp / S.expMax * 100}%;background:var(--yellow)"></i></div><div class="cap mt4" style="color:#DDEBFF">다음 레벨까지 <b style="color:#fff">1,420exp</b></div></div>
      ${I('p_redhat', 'pg')}
    </div>
    <div class="card mt12"><div class="between"><div><div class="cap">나의 용돈</div><div class="h2 mt4">${won(S.allowance)}원</div></div>${I('o_piggycoin', '', 'width:62px')}</div>
      <div class="allow"><button class="btn sm gray">용돈 계약</button><button class="btn sm">소비 내역</button></div></div>
    <div class="h3 mt24">오늘은 어떤 퀴즈를 풀어볼까?</div>
    <div class="qdeck">${HOMEQ.map((q, i) => `<div class="qcard" style="background:${q.c};transform:translateX(${[0, 60, -60][i]}px) rotate(${[0, 6, -6][i]}deg) scale(${[1, .9, .9][i]});z-index:${3 - i};opacity:${[1, .85, .85][i]}"><div class="between"><span class="ch">오늘의 퀴즈</span><span class="ch">+${q.exp}exp</span></div>${I(q.i, 'cimg')}<div class="tt">${q.t}</div><div class="dd">${q.d.replace(/\n/g, '<br>')}</div></div>`).join('')}</div>
    <div class="dots"><i class="on"></i><i></i><i></i></div>
    <div class="h3 mt24">아직 쓰지 못한 일기들을 확인해봐!</div>
    <div class="g3 mt12">${[['소비일기', 2, 'o_bag', '#FFF061'], ['저축일기', 2, 'o_piggy', '#FFA6FF'], ['투자일기', 3, 'o_coins', '#FF7A5A']].map(([t, n, i, c]) => `<div class="dcard"><div class="dtop" style="background:${c}"></div>${I(i, 'im')}<div class="in"><b style="font-size:13px">${t}</b><div class="cap mt4">${n}개 남았어</div><button class="btn xs dark mt8" style="width:100%">쓰러가기</button></div></div>`).join('')}</div>
    <div class="h3 mt24">같이 성장하고 있는 친구들</div>
    <div class="card mt12 friends">${FRIENDS.map(f => `<div class="f"><div class="av" style="background:${f.bg}">${I(f.p)}<span class="lv">${f.lv}</span></div>${f.n}</div>`).join('')}</div>
    <div style="height:24px"></div></div>` });
});

add('K-HOM-02', G.K1, '소비 내역', 'before', [
  '용돈 잔액 + 용돈 계약 칩',
  '핀구 말풍선 코멘트 → 소비일기 작성 유도 CTA',
  '월별 사용/입금 합계, 날짜별 거래 리스트',
  '주간 리포트 카드(절약액 · 또래 순위)',
  '나의 소비 한눈에 보기: 요일별 바차트 + 자주 간 곳',
], () => L({ h: H('소비 내역'), b: `<div class="pad">
  <div class="between"><div><div class="cap">나의 용돈</div><div class="h1">${won(S.allowance)}원</div></div><span class="chip bl">용돈 계약</span></div>
  <div class="mt16">${say('어라? 지난주엔 생각보다 많이 썼네!<br>마라탕 한 그릇 값이 더 나갔어 🧐<br><button class="btn xs mt8">소비일기 쓰러가기</button>', 'p_glass_mag')}</div>
  <div class="card"><div class="between"><b>나의 돈 기록</b><span class="chip">5월 ▾</span></div>
    <div class="g2 mt12"><div style="background:var(--g50);border-radius:12px;padding:12px"><div class="cap">사용한 돈</div><b class="org" style="font-size:17px">27,400원</b></div><div style="background:var(--g50);border-radius:12px;padding:12px"><div class="cap">들어온 돈</div><b class="blue" style="font-size:17px">40,000원</b></div></div>
    ${TX.map(g => `<div class="cap mt16">${g.d}</div><div class="list">${g.items.map(t => `<div class="it"><span class="ico">${I(t.i)}</span><div class="grow"><b style="font-size:14px">${t.n}</b><div class="cap">${t.t} · ${t.c}</div></div><b style="color:${t.a > 0 ? 'var(--sky)' : 'var(--g900)'}">${t.a > 0 ? '+' : ''}${won(t.a)}원</b></div>`).join('')}</div>`).join('')}
  </div>
  <div class="card mt12" style="background:var(--dark);color:#fff"><div class="cap" style="color:#9FB0D8">5월 둘째 주 리포트</div><div class="h3 mt4">대단해! 절약에 소질이 있구나 👏</div>
    <div class="row mt12"><div class="grow"><div style="font-size:26px;font-weight:800;color:var(--yellow)">6,400원</div><div class="cap" style="color:#9FB0D8">지난주보다 절약했어</div></div>${I('p_cheer', '', 'width:84px')}</div>
    <div class="mt12" style="background:rgba(255,255,255,.1);border-radius:12px;padding:12px;font-size:13px">친구들 중 <b style="color:var(--yellow)">상위 18%</b> 절약왕! · 이번 주 3,200 / 12,300원</div></div>
  <div class="card mt12"><b>나의 소비 한눈에 보기</b>${vbars([20, 45, 15, 0, 88, 30, 10], ['월', '화', '수', '목', '금', '토', '일'], 4)}
    <div class="cap mt16">자주 간 곳</div><div class="list"><div class="it"><span class="ico">${I('o_pencil')}</span><b class="grow" style="font-size:14px">문구야 놀자</b><b>8,500원</b></div><div class="it"><span class="ico">${I('o_diary')}</span><b class="grow" style="font-size:14px">북앤북 서점</b><b>4,000원</b></div></div></div>
  <div style="height:30px"></div></div>` }));

add('K-HOM-03', G.K1, '용돈 계약', 'new', [
  '부모-아이가 함께 정하는 용돈 계약서 (금액 · 지급 주기 · 약속)',
  '약속 항목 추가/삭제, 양측 서명 상태 표시',
  '서명 완료 시 부모앱으로 알림 → 승인 후 효력',
], () => L({ h: H('용돈 계약'), b: `<div class="pad">
  <div class="center">${I('p_letter', '', 'width:120px;margin:0 auto')}<div class="h2 mt8">우리 집 용돈 계약서</div><div class="sub mt4">부모님과 함께 약속을 정해봐!</div></div>
  <div class="card mt20 grid-bg" style="border:2px dashed var(--g300)">
    <div class="kv"><span>받는 사람</span><b>${KID.name}</b></div>
    <div class="kv mt12"><span>용돈 금액</span><b class="blue">${won(S.contract.amt)}원</b></div>
    <div class="kv mt12"><span>주는 날</span><b>${S.contract.cycle} ${S.contract.day}</b></div>
    <div class="cap mt16" style="font-weight:700">우리의 약속</div>
    ${S.contract.rules.map((r, i) => `<div class="row mt8" style="background:#fff;border-radius:10px;padding:10px 12px;font-size:14px;font-weight:600"><span class="blue">${i + 1}</span>${r}</div>`).join('')}
    <div class="row mt8" style="border:1.5px dashed var(--g300);border-radius:10px;padding:10px 12px;font-size:14px;color:var(--g500)">＋ 약속 추가하기</div>
    <div class="g2 mt20"><div class="center" style="background:#fff;border-radius:12px;padding:12px"><div class="cap">아이 서명</div><div style="font-size:22px;font-family:cursive;margin-top:4px">민준</div></div><div class="center" style="background:#fff;border-radius:12px;padding:12px"><div class="cap">부모 서명</div><div class="cap mt8" style="color:var(--orange);font-weight:700">대기 중</div></div></div>
  </div></div>`, f: `<button class="btn">부모님께 계약서 보내기</button>` }));

/* ── 아이 · 일기 ── */
add('K-DIA-01', G.K2, '일기 목록 + 튜토리얼', 'after', [
  '첫 진입 시 "일기는 왜 써야할까?" 튜토리얼 모달 (1회 노출)',
  '탭: 소비일기 / 저축일기 / 투자일기 + 남은 개수 뱃지',
  '주차별 미작성 일기 리스트(금액) → 작성 플로우',
], () => L({ h: H('일기'), b: `<div class="tabs2">${['소비일기 2', '저축일기 2', '투자일기 3'].map((t, i) => `<button class="${i ? '' : 'on'}">${t}</button>`).join('')}</div>
  <div class="pad mt16">${[['5월 셋째 주', 19200], ['5월 둘째 주', 8400]].map(([w, a]) => `<div class="card mt12 row"><span class="ico" style="background:#FFF8C8">${I('o_bag')}</span><div class="grow"><b>${w} 소비일기</b><div class="cap">쓴 돈 ${won(a)}원</div></div><button class="btn xs">쓰러가기</button></div>`).join('')}
  <div class="center mt32 cap">다 쓰면 경험치 +50exp!</div></div>`,
  ov: sheet(`<div class="center">${I('p_book', '', 'width:130px;margin:0 auto')}<div class="h2 mt12">일기는 왜 써야할까?</div><p class="sub mt8">내가 쓴 돈과 모은 돈을 돌아보면<br>다음엔 더 똑똑하게 쓸 수 있어!<br>일기를 쓰면 <b class="blue">경험치</b>도 받을 수 있어.</p><button class="btn mt20">알았어!</button></div>`, true) }));

add('K-DIA-02', G.K2, '소비일기 ① 시작', 'after', [
  '4단계 스테퍼로 진행 상황 표시',
  '핀구탐정 캐릭터가 회상을 유도하는 인트로',
], () => L({ h: H('소비일기'), b: `${stepper(1, 4)}<div class="pad center mt32">${I('p_glass_mag', 'bob', 'width:210px;margin:0 auto')}<div class="h1 mt24">저번 주에 쓴 돈,<br>기억나?</div><div class="sub mt8">하나씩 꺼내보자!</div></div>`, f: `<button class="btn">시작하기</button>` }));

add('K-DIA-03', G.K2, '소비일기 ② 한눈에 보기', 'after', [
  '카테고리별 도넛 차트 + 총액',
  '가장 많이 쓴 카테고리 하이라이트',
], () => {
  const sum = {}; WEEK.forEach(d => d.items.forEach(t => sum[t.c] = (sum[t.c] || 0) + t.a));
  const parts = Object.entries(sum).map(([k, v]) => ({ k, v, c: CATC[k] }));
  return L({ h: H('소비일기'), b: `${stepper(2, 4)}<div class="pad"><div class="h2">5월 셋째 주엔<br>이렇게 썼어!</div>
    <div class="card mt20">${donut(parts, 190, 32, `<div><div class="cap">총 사용</div><div class="h2">19,200원</div></div>`)}
    <div class="mt20">${parts.map(p => `<div class="kv" style="font-size:14px"><span class="row"><i style="width:10px;height:10px;border-radius:3px;background:${p.c}"></i>${p.k}</span><b>${won(p.v)}원</b></div>`).join('')}</div></div>
    <div class="card mt12 row" style="background:#FFF1EC">${I('o_burger', '', 'width:44px')}<div><div class="cap">가장 많이 쓴 곳</div><b class="org">간식 10,800원</b></div></div></div>`, f: `<div class="btns"><button class="btn gray">이전</button><button class="btn">다음</button></div>` });
});

add('K-DIA-04', G.K2, '소비일기 ③ 하루씩 돌아보기', 'after', [
  '요일 칩으로 일자별 거래 확인',
  'Q1~Q3 질문 + 추천 답변 칩 (탭하면 자동 입력)',
], () => L({ h: H('소비일기'), b: `${stepper(3, 4)}<div class="pad"><div class="chips">${WEEK.map((d, i) => `<span class="chip ${i === 4 ? 'sel' : ''}">${d.d}</span>`).join('')}</div>
  <div class="card mt12"><div class="cap">5월 16일 금요일</div>${WEEK[4].items.map(t => `<div class="kv" style="font-size:14px"><span>${t.n} · ${t.c}</span><b>${won(t.a)}원</b></div>`).join('')}</div>
  ${[['Q1. 이 돈은 꼭 필요한 곳에 썼어?', ['꼭 필요했어', '사고 싶어서 샀어'], '친구랑 학원 끝나고 배고파서 먹었어'], ['Q2. 다시 돌아간다면 똑같이 쓸 거야?', ['응!', '아니, 아낄래']], ['Q3. 이번 주에 가장 잘 쓴 돈은?', ['볼펜', '마라탕', '노래방']]].map(([q, c, v]) => `<div class="qbox mt12"><div class="q">${q}</div><div class="chips">${c.map((x, i) => `<span class="chip ${i === 0 && v ? 'bl' : ''}">${x}</span>`).join('')}</div><input class="mt8" placeholder="직접 적어봐" value="${v || ''}"></div>`).join('')}</div>`,
  f: `<div class="btns"><button class="btn gray">이전</button><button class="btn">다음</button></div>` }));

add('K-DIA-05', G.K2, '소비일기 ④ 마무리 + 기분', 'after', [
  'Q4 다음 주 다짐 서술형',
  '이번 주 소비 만족도 3단계 이모지 선택',
  '완료 시 경험치 지급 → 완료 화면',
], () => L({ h: H('소비일기'), b: `${stepper(4, 4)}<div class="pad"><div class="qbox"><div class="q">Q4. 다음 주엔 어떻게 써볼까?</div><textarea rows="3">간식은 일주일에 두 번만 사 먹을래!</textarea></div>
  <div class="h3 mt24">이번 주 소비, 어땠어?</div>
  <div class="g3 mt12">${[['만족해', 'e_smile'], ['조금 아쉬워', 'e_sweat'], ['후회돼', 'e_sad']].map(([k, i], n) => `<button class="opt" style="flex-direction:column;justify-content:center;padding:14px 6px;${n === 1 ? 'border-color:var(--sky);background:var(--sky-l);color:var(--sky)' : ''}">${I(i, '', 'width:48px;height:48px')}${k}</button>`).join('')}</div></div>`,
  f: `<div class="btns"><button class="btn gray">이전</button><button class="btn">완료</button></div>` }));

add('K-DIA-06', G.K2, '일기 작성 완료', 'after', [
  '보상(exp) 피드백 + 레벨 바 증가 애니메이션',
  '홈 / 다른 일기 쓰기로 분기',
], () => L({ b: `<div class="pad center" style="padding-top:90px">${I('p_party', 'pop', 'width:220px;margin:0 auto')}<div class="h1 mt24">소비일기 완성!</div><div class="sub mt8">솔직하게 돌아본 너, 정말 멋져!</div><div class="chip ye mt16" style="height:36px;font-size:15px">+50 exp</div></div>`, f: `<div class="btns"><button class="btn gray">일기 더 쓰기</button><button class="btn">홈으로</button></div>` }));

/* ── 아이 · 모으기 ── */
const TUT = [
  ['모으기는 어떻게 하는 걸까?', '갖고 싶은 목표를 정하고<br>매일 조금씩 돈을 넣어 모으는 거야!', 'p_coinpig', '#E6F0FF'],
  ['부모님과 함께 모으기', '부모님께 요청하면<br>목표 금액 일부를 도와주실 수도 있어.', 'p_family_coin', '#FFF3D6'],
  ['친구랑 함께 모으기', '같은 목표를 가진 친구들과<br>서로 응원하면서 모아봐!', 'p_cheer', '#FFEAFE'],
  ['모으고 나서는?', '성공해도, 아쉬워도 괜찮아.<br>함께 돌아보며 다음을 준비하자!', 'p_party', '#E5F7EC'],
];
TUT.forEach((s, i) => add(`K-MOA-0${i + 1}`, G.K3, `모으기 튜토리얼 ${i + 1}/4`, 'after', i ? ['스와이프 / 다음 버튼으로 이동', i === 3 ? '마지막 장: [모으러 가기] → 모으기 홈' : '상단 건너뛰기 제공'] : ['첫 방문 시 1회 노출 (4장 슬라이드)', '상단 [건너뛰기], 하단 인디케이터'],
  () => L({ cls: 'tut', b: `<div class="tut"><div class="vis" style="background:${s[3]}"><span style="position:absolute;top:60px;right:20px;font-size:14px;color:var(--g500);font-weight:700">건너뛰기</span>${I(s[2], 'bob', 'position:absolute;left:50%;bottom:20px;margin-left:-115px;width:230px')}</div><div class="txt"><div class="dots">${TUT.map((_, n) => `<i class="${n === i ? 'on' : ''}"></i>`).join('')}</div><div class="h2 mt24">${s[0]}</div><p class="sub mt12">${s[1]}</p></div></div>`, f: `<button class="btn">${i === 3 ? '모으러 가기' : '다음'}</button>` })));

add('K-MOA-05', G.K3, '모으기 홈', 'before', [
  '부모 응원 메시지 도착 배너 (미확인 시)',
  '현재 모으는 총액 + 핀구 칭찬 카피',
  '상태 필터 칩: 전체 / 진행중 / 시작 전 / 완료',
  '목표 카드: 함께하는 사람 · 상태 · 진행률 · 핀구 한마디',
  '우하단 [+ 새 모으기] / 친구 방 둘러보기',
], () => L({ tab: ['kid', '모으기'], h: H('모으기', { nb: true, r: `<span class="chip bl">친구 방 둘러보기</span>` }), b: `<div class="pad">
  <div class="noti" style="background:#FFF8C8">${I('p_letter')}<div class="grow"><b style="font-size:14px">엄마가 응원 카드를 보냈어!</b><div class="cap">눌러서 확인해봐</div></div>${SV.chev}</div>
  <div class="card mt12" style="background:linear-gradient(160deg,#FFE08A,#FFC94D);position:relative;overflow:hidden;min-height:150px"><div class="cap" style="color:#7A5A00">내돈내산펭, 너무 멋지잖아?</div><div class="cap mt12" style="color:#7A5A00">현재 모으고 있는 금액</div><div class="h1">300,000원</div>${I('p_sun', '', 'position:absolute;right:-4px;bottom:-10px;width:130px')}</div>
  <div class="chips mt16">${['전체 5', '진행중 2', '시작 전 1', '완료 2'].map((c, i) => `<span class="chip ${i ? '' : 'dk'}">${c}</span>`).join('')}</div>
  ${S.goals.map(g => `<div class="goal mt12" style="${['ok', 'fail'].includes(g.st) ? 'opacity:.75' : ''}"><div class="gi" style="background:${g.bg}">${I(g.i)}</div><div class="gb"><div class="between"><div class="row"><span class="chip">${g.who === 'parent' ? '부모님' : '친구'}</span><span class="chip ${ST[g.st][1]}">${ST[g.st][0]}</span></div>${g.dday ? `<span class="cap">D-${g.dday}</span>` : ''}</div>
    <div class="h3 mt8">${g.name}</div>${g.st === 'ing' ? `<div class="between mt8"><span class="cap">${won(g.cur)} / ${won(g.goal)}원</span><b class="blue">${Math.round(g.cur / g.goal * 100)}%</b></div><div class="mt4">${bar(g.cur / g.goal * 100)}</div><div class="msg">${I('p_main')}${g.msg}</div>` : `<div class="cap mt4">${won(g.goal)}원 · ${g.from}~${g.to}</div>`}</div></div>`).join('')}
  <div style="height:90px"></div></div>
  <button class="btn" style="position:absolute;right:20px;bottom:100px;width:auto;padding:0 20px;border-radius:99px;box-shadow:0 8px 20px rgba(52,139,255,.4)">＋ 새 모으기</button>` }));

const newHdr = n => H('새 모으기') + prog(n, 8);
add('K-MOA-06', G.K3, '새 모으기 ① 누구와', 'before', ['부모님 / 친구 중 선택 → 이후 플로우 분기', '친구 선택 시 "부모 도움 금액" 단계 생략'],
  () => L({ h: newHdr(1), b: `<div class="pad mt20"><div class="h2">누구와 함께<br>모아볼까?</div><div class="who mt24"><button class="sel"><div class="ci" style="background:#FFF3D6">${I('p_family')}</div><b style="font-size:17px">부모님</b><div class="cap mt4">부모님께 응원과<br>도움을 받을 수 있어</div></button><button><div class="ci" style="background:#FFEAFE">${I('p_cheer')}</div><b style="font-size:17px">친구</b><div class="cap mt4">친구들과 같은 목표로<br>함께 모아봐</div></button></div></div>`, f: `<button class="btn">다음</button>` }));
add('K-MOA-07', G.K3, '새 모으기 ② 카테고리 · 목표', 'before', ['8개 카테고리 아이콘 그리드', '목표 이름 입력 (최대 15자)'],
  () => L({ h: newHdr(3), b: `<div class="pad mt20"><div class="h2">무엇을 위해 모을까?</div><div class="cats mt20">${CATS.map(([k, i], n) => `<button class="${n ? '' : 'sel'}">${I(i)}${k}</button>`).join('')}</div><div class="h3 mt24">목표 이름</div><input class="inp mt8" value="닌텐도 구매"><div class="cap mt4" style="text-align:right">6/15</div></div>`, f: `<button class="btn">다음</button>` }));
add('K-MOA-08', G.K3, '새 모으기 ③ 목표 금액', 'before', ['빠른 금액 버튼(+천원/+오천원/+만원/+오만원)', '커스텀 키패드 입력'],
  () => L({ h: newHdr(4), b: `<div class="pad mt20"><div class="h2">얼마를 모을까?</div><div class="h1 mt24 blue" style="font-size:36px">360,000<span style="color:var(--g900);font-size:24px">원</span></div><div class="amt-q">${['+천원', '+오천원', '+만원', '+오만원'].map(t => `<button>${t}</button>`).join('')}</div></div>`, x: `<div class="foot" style="padding-bottom:12px"><button class="btn">다음</button></div>` + numpad() }));
add('K-MOA-09', G.K3, '새 모으기 ④ 부모님 도움 금액', 'before', ['부모님께 요청할 지원 금액', '목표 대비 내가 모을 금액 자동 계산'],
  () => L({ h: newHdr(5), b: `<div class="pad mt20"><div class="h2">부모님께 얼마를<br>도와달라고 할까?</div><div class="card mt20"><div class="kv"><span>목표 금액</span><b>360,000원</b></div><div class="kv mt8"><span>부모님 도움</span><b class="blue">100,000원</b></div><div style="height:1px;background:var(--g200);margin:12px 0"></div><div class="kv"><span>내가 모을 금액</span><b style="font-size:17px">260,000원</b></div></div>${say('부모님이 승인하면 바로 시작돼!', 'p_wink_mag')}</div>`, f: `<button class="btn">다음</button>` }));
add('K-MOA-10', G.K3, '새 모으기 ⑤ 시작일 · 기간', 'before', ['캘린더에서 시작일 선택', '기간 칩(1주/2주/1달/3달) → 종료일 자동 표시'],
  () => L({ h: newHdr(7), b: `<div class="pad mt20"><div class="h2">언제부터 언제까지<br>모아볼까?</div><div class="card mt20"><div class="between"><b>2026년 6월</b><span class="cap">‹ ›</span></div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:12px;text-align:center;font-size:13px">${'일월화수목금토'.split('').map(d => `<span class="cap">${d}</span>`).join('')}${Array.from({ length: 30 }, (_, i) => `<span style="height:34px;display:grid;place-items:center;border-radius:10px;${i === 0 ? 'background:var(--sky);color:#fff;font-weight:800' : i === 29 ? 'background:var(--sky-l);color:var(--sky);font-weight:800' : i > 0 && i < 29 ? 'background:#F2F7FF' : ''}">${i + 1}</span>`).join('')}</div></div><div class="h3 mt20">기간</div><div class="chips mt8">${['1주', '2주', '1달', '3달'].map((c, i) => `<span class="chip ${i === 2 ? 'sel' : ''}">${c}</span>`).join('')}</div></div>`, f: `<button class="btn">다음</button>` }));
add('K-MOA-11', G.K3, '새 모으기 ⑥ 확인', 'before', ['입력값 최종 확인 (항목별 수정 가능)', '부모: 요청 보내기 / 친구: 방 만들기'],
  () => L({ h: newHdr(8), b: `<div class="pad mt20"><div class="h2">이렇게 모아볼까?</div><div class="goal mt20"><div class="gi" style="background:#E6F0FF">${I('o_gamepad')}</div><div class="gb">${[['함께', '부모님'], ['목표', '닌텐도 구매'], ['목표 금액', '360,000원'], ['부모님 도움', '100,000원'], ['기간', '6/1 ~ 6/30 (30일)'], ['하루 추천 저축', '8,700원']].map(([k, v]) => `<div class="kv" style="font-size:14px;margin-top:10px"><span>${k}</span><b>${v}</b></div>`).join('')}</div></div></div>`, f: `<button class="btn">부모님께 요청하기</button>` }));
add('K-MOA-12', G.K3, '요청 완료', 'before', ['부모 경로: "부모님께 모으기를 요청했어!"', '친구 경로: "모으기 방을 만들었어!" + 초대하기'],
  () => L({ b: `<div class="pad center" style="padding-top:100px">${I('p_letter', 'pop', 'width:220px;margin:0 auto')}<div class="h1 mt24">부모님께<br>모으기를 요청했어!</div><div class="sub mt8">승인되면 알림으로 알려줄게</div></div>`, f: `<button class="btn">확인</button>` }));
add('K-MOA-13', G.K3, '친구 방 둘러보기', 'before', ['공개된 친구 모으기 방 목록 (목표/금액/인원/기간)', '[참여하기] → 참여 확인 시트'],
  () => L({ h: H('친구 방 둘러보기'), b: `<div class="pad"><div class="chips scroll">${['전체', '게임', '음식', '여행', '문구'].map((c, i) => `<span class="chip ${i ? '' : 'dk'}">${c}</span>`).join('')}</div>${ROOMS.map(r => `<div class="card mt12 row" style="gap:14px"><span class="ico" style="width:60px;height:60px;background:var(--sky-l)">${I(r.i)}</span><div class="grow"><b>${r.n}</b><div class="cap mt4">${won(r.amt)}원 · ${r.per} · 방장 ${r.host}</div><div class="cap blue" style="font-weight:700">${r.mem}/${r.max}명 참여중</div></div><button class="btn xs">참여</button></div>`).join('')}</div>` }));
add('K-MOA-14', G.K3, '친구 초대하기', 'before', ['친구 선택 + 초대 메시지 작성', '전송 후 "초대장을 보냈어!" 완료'],
  () => L({ h: H('친구 초대하기'), b: `<div class="pad"><div class="h2">누구를 초대할까?</div><div class="mt16">${FRIENDS.map((f, i) => `<div class="member mt8"><div class="av" style="background:${f.bg}">${I(f.p)}</div><b class="grow">${f.n}</b><span style="width:26px;height:26px;border-radius:50%;display:grid;place-items:center;${i < 2 ? 'background:var(--sky);color:#fff' : 'border:2px solid var(--g300)'}">${i < 2 ? SV.check : ''}</span></div>`).join('')}</div><div class="h3 mt24">초대 메시지</div><textarea class="inp mt8">우리 같이 마라탕+꿔바로우 모으기 하자! 🔥</textarea></div>`, f: `<button class="btn">2명에게 초대장 보내기</button>` }));
add('K-MOA-15', G.K3, '모으기 상세 · 현황', 'before', ['현황 / 기록 탭', '하루 저축 금액 추천', '함께하는 사람별 진행률 비교', '[다음에 다시 하기] [지금 돈 넣기]'],
  () => L({ h: H('닌텐도 구매'), b: `<div class="tabs2"><button class="on">현황</button><button>기록</button></div><div class="pad mt16">
  <div class="card center" style="background:#E6F0FF">${I('o_gamepad', '', 'width:100px;margin:0 auto')}<div class="h1 mt8">300,000원</div><div class="cap">목표 360,000원 · D-12</div><div class="mt12">${bar(83)}</div></div>
  <div class="card mt12 row" style="background:#FFF8C8">${I('o_coin', '', 'width:40px')}<div class="grow"><div class="cap">하루 저축 금액 추천</div><b>매일 3,000원씩 넣으면 성공!</b></div></div>
  <div class="h3 mt24">함께 모으는 중</div>${MEMBERS.map(m => `<div class="member mt8"><div class="av" style="background:${m.bg}">${I(m.p)}</div><div class="grow"><b>${m.n}</b><div class="mt4">${bar(m.pct, m.n === '나' ? '' : 'var(--g300)')}</div></div><span class="pct" style="font-size:17px;${m.n === '나' ? 'color:var(--sky)' : ''}">${m.pct}%</span></div>`).join('')}<div style="height:20px"></div></div>`,
  f: `<div class="btns"><button class="btn gray">다음에 다시 하기</button><button class="btn">지금 돈 넣기</button></div>` }));
add('K-MOA-16', G.K3, '모으기 결과 (성공/실패/건너뜀)', 'before', ['성공: "축하해! 모으기에 성공했어!"', '실패: "이번엔 시간이 조금 부족했나봐"', '건너뜀: "잠깐 쉬는 것도 괜찮아"', '공통 CTA: [함께 돌아보기]'],
  () => L({ st: 'background:linear-gradient(180deg,#FFF6C9,#F7F9FB 60%)', b: `<div class="pad center" style="padding-top:80px">${I('p_party', 'pop', 'width:230px;margin:0 auto')}<div class="h1 mt24">축하해!<br>모으기에 성공했어!</div><div class="sub mt8">제주도 여행 400,000원 달성 🎉</div><div class="g2 mt32">${[['실패', '이번엔 시간이<br>조금 부족했나봐', 'p_sad'], ['건너뜀', '잠깐 쉬는 것도<br>괜찮아', 'p_sleep']].map(([k, t, p]) => `<div class="card" style="padding:12px">${I(p, '', 'width:64px;margin:0 auto')}<span class="chip mt4">${k}</span><div class="cap mt4">${t}</div></div>`).join('')}</div></div>`, f: `<button class="btn">함께 돌아보기</button>` }));
add('K-MOA-17', G.K3, '함께 돌아보기 (감정 선택)', 'after', ['A/B 테스트 결과 B안(물고기 감정) 채택', '3개 질문 순차 진행, Q1 감정 4종 선택', '결과는 부모앱 "감정 돌아보기"에 공유'],
  () => L({ h: H('함께 돌아보기', { x: true }) + prog(1, 3), b: `<div class="pad mt20 center"><div class="cap blue" style="font-weight:800">Q1</div><div class="h2 mt8">모으기를 하는 동안<br>기분이 어땠어?</div><div class="fish mt24">${FISH.map((f, i) => `<button class="${i === 2 ? 'sel' : ''}">${I(f.i)}${f.k}</button>`).join('')}</div></div>`, f: `<button class="btn">다음</button>` }));
add('K-MOA-18', G.K3, '부모 응원 카드 받기', 'after', ['카드를 탭하면 뒤집혀 부모 메시지 노출', '하단에 연관된 모으기 바로가기'],
  () => L({ h: H('응원 카드'), b: `<div class="pad"><div class="center"><div class="h2">엄마가 보낸<br>응원 카드가 도착했어!</div><div class="cap mt8">카드를 눌러서 뒤집어봐</div></div>
  <div class="flip mt20"><div class="in"><div class="fc" style="background:${STICKERS[0].c};color:#fff;padding:28px;font-size:28px;font-weight:900;white-space:pre-line;line-height:1.3">${STICKERS[0].t}${I(STICKERS[0].p, '', 'position:absolute;right:-10px;bottom:-14px;width:230px')}</div></div></div>
  <div class="h3 mt24">연관된 모으기</div><div class="card mt8 row"><span class="ico" style="background:#E6F0FF">${I('o_gamepad')}</span><div class="grow"><b>닌텐도 구매</b><div class="mt4">${bar(83)}</div></div><span style="color:var(--g300)">${SV.chev}</span></div></div>` }));

/* ── 아이 · 주식 ── */
const stTop = `<div class="dk-top"><span class="pill">${I('p_det')}D+0</span><span class="pill"><i class="c"></i>100,010</span></div>`;
add('K-STK-01', G.K4, '핀구탐정 온보딩', 'after', ['다크 탐정 테마 진입 연출', '세계관 소개: 탐정단 · 매일 경제 미스터리', '[탐정단 합류하기]'],
  () => L({ dark: true, scene: 'bg_det_room', b: `<div class="pad center" style="padding-top:60px;position:relative;z-index:2">${I('p_det_mag', 'bob', 'width:230px;margin:0 auto')}<div class="h1 mt20">안녕! 나는 핀구탐정!</div><p class="sub mt12" style="color:#D6DDF5">매일 하나씩 도착하는 <b style="color:var(--yellow)">경제 미스터리</b>를<br>단서로 풀고, 범인 회사를 찾아내자.<br>추리가 맞으면 내 자산이 늘어나!</p></div>`, f: `<button class="btn" style="background:var(--yellow);color:var(--g900)">탐정단 합류하기</button>` }));
add('K-STK-02', G.K4, '주식 메인 (스텝 가이드)', 'after', ['상단: 진행 일차(D+N) · 가상 자산', '전날 결과 봉투 (도착 시 노출)', '미션 1 단서 찾기 → 완료 후 미션 2 잠금 해제', '하단 탐정 장면 일러스트 배경'],
  () => L({ dark: true, scene: 'bg_forest', tab: ['kid', '주식'], b: `${stTop}<div class="pad" style="position:relative;z-index:2;padding-top:24px">
  <div class="h2">오늘의 사건을<br>해결해볼까?</div>
  <div class="mission mt20" style="background:#FFF8C8"><div class="mr">${I('o_mail')}<div><div class="k" style="color:var(--orange)">도착!</div><div class="v">어제 사건 결과 도착</div></div><span class="chev" style="margin-left:auto">${SV.chev}</span></div></div>
  <div class="mission mt12"><div class="mr">${I('o_exp')}<div><div class="k">첫 번째 미션</div><div class="v">단서부터 찾아볼까?</div></div><span class="chk">${SV.check}</span></div><div class="mt12">${bar(33)}</div><div class="cap mt4">단서 1/3</div></div>
  <div class="mission lock mt12"><div class="mr">${I('o_factory', '', 'opacity:.5')}<div><div class="k">두 번째 미션</div><div class="v">범인 회사는 어디일까?</div></div><span class="chk" style="background:rgba(255,255,255,.12)">${SV.lock}</span></div></div>
  </div>` }));
add('K-STK-03', G.K4, '미션1 · 사건 뉴스', 'after', ['신문 스타일 사건 카드 + 폴리스라인', '단서 3개 카드 (탭 시 단서 카드 상세)'],
  () => L({ dark: true, h: H('오늘의 사건'), b: `<div class="pad"><div class="tape"></div><div class="paper mt8"><div class="cap" style="font-weight:800;color:var(--red)">긴급 속보</div><div class="h2 mt8">급식 회사 '또맛푸드',<br>공장 고장으로<br>돈까스 납품 불가!</div>${I('o_factory', '', 'width:120px;margin:14px auto 0')}</div>
  <div class="h3 mt24">찾은 단서 3개</div>${[['o_factory', '또맛푸드는 학교 급식을 만드는 <b>회사</b>야'], ['o_siren', '공장 고장 → 돈까스 <b>판매 감소</b>'], ['o_subst', '대신 <b>대체재</b> 치킨너겟이 인기!']].map(([i, t]) => `<div class="cluebox mt8">${I(i)}<span>${t}</span></div>`).join('')}</div>`, f: `<button class="btn">단서 퀴즈 풀기</button>` }));
add('K-STK-04', G.K4, '단서 카드', 'after', ['레벨별 경제 개념 카드 (회사/대체재/인플레이션/이윤)', '좌우 스와이프로 카드 넘김'],
  () => L({ dark: true, h: H('단서 카드'), b: `<div class="pad"><div class="chips">${CLUES.map((c, i) => `<span class="chip ${i === 1 ? 'sel' : ''}" style="${i === 1 ? '' : 'background:rgba(255,255,255,.1);color:#C9D2F0'}">Lv.${c.lv} ${c.t}</span>`).join('')}</div><div class="ccard mt20"><span class="chip ye">Level 2</span><div class="h1 mt12">대체재</div>${I(CLUES[1].i)}<div class="def">${CLUES[1].d}</div></div><div class="dots mt16"><i></i><i class="on"></i><i></i><i></i></div></div>` }));
add('K-STK-05', G.K4, '단서 퀴즈 (초성/OX/객관식)', 'after', ['초성 퀴즈: 빈칸 2글자 + 초성 힌트', 'OX / 객관식 4지선다', '모두 맞히면 보너스 퀴즈(인형뽑기) 기회'],
  () => L({ cls: 'quizbg', h: H('단서 퀴즈 1/3'), b: `<div class="pad mt12"><span class="qtag">초성 퀴즈</span><div class="qframe">주식은 회사의 <span class="blue">OO</span>을<br>나눈 거래예요</div><div class="cho mt24"><div class="fill">ㅈ</div><div>ㄱ</div></div><div class="g3 mt24">${STQ[0].alt.map((a, i) => `<button class="gopt ${i === 1 ? 'sel' : ''}">${a}</button>`).join('')}</div></div>`, f: `<button class="btn dark">정답 확인</button>` }));
add('K-STK-06', G.K4, '보너스 퀴즈 (인형뽑기)', 'after', ['게임형 보상: 크레인으로 코인 뽑기', '성공 시 가상 자산 +코인'],
  () => L({ dark: true, scene: 'bg_night', h: H('보너스 퀴즈'), b: `<div class="pad center" style="position:relative;z-index:2"><div class="h2 mt12">단서를 모두 찾았어!<br>보너스 기회 🎁</div>${I('o_claw', 'wig', 'width:260px;margin:24px auto')}<div class="sub">버튼을 눌러 코인을 뽑아봐!</div></div>`, f: `<button class="btn" style="background:var(--yellow);color:var(--g900)">뽑기!</button>` }));
add('K-STK-07', G.K4, '미션2 · 범인 회사 고르기', 'after', ['힌트: "단서는 바빠지는 회사!"', '후보 회사 2개 중 선택'],
  () => L({ dark: true, h: H('두 번째 미션'), b: `<div class="pad"><div class="h2">주문이 몰려<br>바빠질 회사는 어디일까?</div><div class="cluebox mt16">${I('p_det')}<span>단서는 <b>바빠지는 회사!</b></span></div><div class="cpick mt20">${Object.values(CO).map((c, i) => `<button class="${i ? '' : 'sel'}">${I(c.i)}${c.n}<span class="cap">${c.sec}</span></button>`).join('')}</div></div>`, f: `<button class="btn">회사 조사하기</button>` }));
add('K-STK-08', G.K4, '회사 정보 · 사기/팔기', 'before', ['재무능력 · 성장가능성 · 3개월 평균가 지표', '수량 스테퍼 + 총 금액', '[팔기] [사기]'],
  () => { const c = CO.mom; return L({ dark: true, h: H(c.n), b: `<div class="pad"><div class="row">${I(c.i, '', 'width:70px')}<div><div class="h2">${c.n}</div><div class="cap">${c.sec} · 1주 ${won(c.price)}원</div></div></div><p class="sub mt12">${c.d}</p>
    <div class="g3 mt16">${[['A', '재무능력', 'var(--green)'], ['↑', '성장가능성', 'var(--sky)'], ['₩', '3개월 평균<br>11,200원', 'var(--purple)']].map(([v, k, c]) => `<div class="metric"><b style="background:${c}">${v}</b>${k}</div>`).join('')}</div>
    <div class="card mt20" style="background:rgba(255,255,255,.08);color:#fff;box-shadow:none"><div class="cap">몇 주 살까?</div><div class="qty mt12"><button>−</button>3<button>＋</button></div><div class="between mt16"><span class="cap">총 금액</span><b style="font-size:18px">36,000원</b></div><div class="between mt4"><span class="cap">남은 자산</span><span class="cap">64,010원</span></div></div></div>`, f: `<div class="btns"><button class="btn gray">팔기</button><button class="btn" style="background:var(--red)">사기</button></div>` }); });
add('K-STK-09', G.K4, '탐정노트', 'after', ['행동 선택: 샀어요 / 팔았어요 / 그냥 있었어요', '이유 메모 (투자일기와 연동)', '현재 기분 선택'],
  () => L({ cls: 'grid-bg', h: H('탐정노트'), b: `<div class="pad"><div class="h2">오늘의 추리를<br>기록해두자!</div><div class="seg mt16"><button class="on">샀어요</button><button>팔았어요</button><button>그냥 있었어요</button></div><div class="qbox mt16"><div class="q">왜 그렇게 했어?</div><textarea rows="3">또맛푸드 돈까스가 없으니까 치킨너겟을 만드는 맘푸드 주문이 늘 것 같아서!</textarea></div><div class="h3 mt20">지금 기분은?</div><div class="g3 mt8">${[['두근두근', 'fq2'], ['걱정돼', 'fq3'], ['자신있어', 'fq1']].map(([k, i], n) => `<button class="opt" style="flex-direction:column;justify-content:center;padding:10px;${n === 2 ? 'border-color:var(--sky);background:var(--sky-l);color:var(--sky)' : ''}">${I(i, '', 'width:56px;height:46px')}${k}</button>`).join('')}</div></div>`, f: `<button class="btn">노트 저장하고 내일 결과 보기</button>` }));
add('K-STK-10', G.K4, '다음 날 결과', 'after', ['봉투 오픈 연출 → 결과 공개', '등락률 · 자산 변화', '[투자 리포트 보기]'],
  () => L({ dark: true, scene: 'bg_case', b: `<div class="pad center" style="position:relative;z-index:2;padding-top:40px"><span class="chip ye">D+1</span><div class="h1 mt12">어제의 결과 도착!</div><div class="card mt24" style="color:var(--g900)">${I('o_momfood', '', 'width:90px;margin:0 auto')}<div class="h3 mt8">맘푸드</div><div style="font-size:40px;font-weight:900;color:var(--red)">▲20%</div><div class="cap">추리 성공! 치킨너겟 주문이 폭발했어</div><div style="height:1px;background:var(--g200);margin:14px 0"></div><div class="between"><span class="cap">내 자산</span><b>100,010 → <span style="color:var(--red)">107,210원</span></b></div></div>${I('p_det_mag', 'bob', 'width:130px;margin:16px auto 0')}</div>`, f: `<button class="btn">투자 리포트 보기</button>` }));
add('K-STK-11', G.K4, '투자 리포트', 'before', ['투자 성향 유형(적극형)', '수익 · 친구 평균 비교 · 순위', '이번에 배운 경제 개념'],
  () => L({ h: H('투자 리포트'), b: `<div class="pad"><div class="card center" style="background:var(--dark);color:#fff">${I('p_chart', '', 'width:120px;margin:0 auto')}<span class="chip ye mt8">적극형 탐정</span><div class="h2 mt8">기회를 빠르게 잡는 스타일!</div></div>
  <div class="g2 mt12"><div class="card"><div class="cap">이번 달 수익</div><b style="font-size:20px;color:var(--red)">+50,000원</b><div class="cap mt4">친구 평균 +4%</div></div><div class="card"><div class="cap">탐정단 순위</div><b style="font-size:20px">4위</b><div class="cap mt4">120명 중</div></div></div>
  <div class="card mt12"><b>이번에 배운 것</b><div class="chips mt8"><span class="chip bl">수요</span><span class="chip bl">공급</span><span class="chip bl">대체재</span></div><p class="sub mt8">사고 싶은 사람(수요)이 많아지면 가격이 올라가!</p></div></div>` }));

/* ── 아이 · 퀴즈 ── */
const PERI = [[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [5, 2], [5, 3], [5, 4], [5, 5], [4, 5], [3, 5], [2, 5], [1, 5], [1, 4], [1, 3], [1, 2]];
add('K-QIZ-01', G.K5, '5월의 퀴즈판', 'merge', ['보드게임형 퀴즈판 (개선전 구조 + 개선후 게임 톤)', '8개 카테고리 타일, 완료 도장 표시', '중앙: 레벨 링 · 이번 달 진행 현황', '[퀴즈 복습] 진입'],
  () => { const tiles = ['START', 0, '+10', 1, 2, '?', 3, 4, '+10', 5, 6, '?', 7, '+20', '★', '+10'];
    return L({ cls: 'quizbg', tab: ['kid', '퀴즈'], h: H('5월의 퀴즈판', { nb: true, r: '<span class="chip wh">퀴즈 복습</span>' }), b: `<div class="pad"><div class="board" style="grid-template-rows:repeat(5,1fr)">${tiles.map((t, n) => { const [c, r] = PERI[n]; const q = typeof t === 'number' ? QZ[t] : null; const st = `grid-column:${c};grid-row:${r}`; return q ? `<div class="tile ${t < 2 ? 'done' : ''} ${t === 2 ? 'cur' : ''} ${q.cat === 'BONUS' ? 'bonus' : ''}" style="${st}">${I(q.i)}${q.cat}</div>` : `<div class="tile ${t === 'START' ? 'start' : ''}" style="${st};font-size:12px;color:var(--g500)">${t}</div>`; }).join('')}
    <div style="grid-column:2/5;grid-row:2/5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px"><div class="ring"><svg viewBox="0 0 78 78"><circle cx="39" cy="39" r="35" fill="none" stroke="#fff" stroke-width="6"/><circle cx="39" cy="39" r="35" fill="none" stroke="#348BFF" stroke-width="6" stroke-dasharray="${2 * Math.PI * 35 * .29} 300" transform="rotate(-90 39 39)" stroke-linecap="round"/></svg>${I('p_glass_smile')}<span class="lv">12</span></div><b style="font-size:13px">2 / 8 완료</b><span class="cap">다음 칸: 소비와 지출</span></div></div>
    <div class="card mt16 row">${I('o_q', '', 'width:44px')}<div class="grow"><b>오늘의 퀴즈 3개 남았어!</b><div class="cap">맞히면 칸이 이동해</div></div><button class="btn xs">풀기</button></div></div>` }); });
add('K-QIZ-02', G.K5, '퀴즈 풀기 · OX', 'merge', ['카테고리 컬러 헤더 + 문제 카드', '큰 O/X 버튼 (점선 → 선택 시 실선)'],
  () => { const q = QZ[0]; return L({ h: H('저축과 목표', { x: true }), b: `<div class="pad"><div class="qplay" style="background:${q.c}"><div class="between"><span class="chip wh">OX 퀴즈</span><span class="chip wh">+30exp</span></div><div class="qq mt12">${q.q}</div></div><div class="oxbig mt32"><button class="o">O</button><button class="x sel">X</button></div></div>`, f: `<button class="btn">정답 확인</button>` }); });
add('K-QIZ-03', G.K5, '퀴즈 풀기 · 객관식', 'before', ['A/B 연필 아이콘 선택지 (개선전)', '네오브루탈 버튼 스타일'],
  () => { const q = QZ[2]; return L({ h: H('소비와 지출', { x: true }), b: `<div class="pad"><div class="qplay" style="background:${q.c}"><div class="between"><span class="chip wh">객관식</span><span class="chip wh">+30exp</span></div><div class="qq mt12">${q.q}</div></div><div class="opts mt24">${q.o.map((o, i) => `<button class="gopt row" style="justify-content:flex-start;gap:10px;min-height:60px;${i ? '' : 'background:var(--sky);color:#fff'}">${I('o_pencil', '', 'width:28px')}<b>${'AB'[i]}.</b> ${o}</button>`).join('')}</div></div>`, f: `<button class="btn">정답 확인</button>` }); });
add('K-QIZ-04', G.K5, '퀴즈 풀기 · 서술형', 'before', ['BONUS 타일 서술형 문제', '정답 없이 작성 자체로 보상'],
  () => { const q = QZ[7]; return L({ h: H('BONUS', { x: true }), b: `<div class="pad"><div class="qplay" style="background:${q.c}"><div class="between"><span class="chip wh">서술형</span><span class="chip wh">+80exp</span></div><div class="qq mt12">${q.q}</div></div><textarea class="inp mt20" style="height:160px">저축 5,000원, 간식 3,000원, 친구 생일 선물 2,000원!</textarea><div class="cap mt4" style="text-align:right">29/100</div></div>`, f: `<button class="btn">제출하기</button>` }); });
add('K-QIZ-05', G.K5, '퀴즈 결과', 'merge', ['정답/오답 연출 + 해설', '획득 exp, 다음 칸 이동'],
  () => L({ st: 'background:linear-gradient(180deg,#DDF5E6,#F7F9FB 55%)', b: `<div class="pad center" style="padding-top:70px">${I('p_cheer', 'pop', 'width:210px;margin:0 auto')}<div class="h1 mt20">우와! 정답이야!</div><div class="chip ye mt12" style="height:34px;font-size:15px">+30 exp</div><div class="card mt24" style="text-align:left"><div class="cap" style="font-weight:800;color:var(--green)">핀구의 해설</div><p class="mt8" style="font-size:14px;line-height:1.6">${QZ[0].ex}</p></div></div>`, f: `<button class="btn">퀴즈판으로</button>` }));
add('K-QIZ-06', G.K5, '퀴즈 복습', 'before', ['전체 / 맞았어요 / 틀렸어요 필터', '문제별 정답률 · 풀이 날짜', '틀린 문제 다시 풀기'],
  () => L({ h: H('퀴즈 복습'), b: `<div class="pad"><div class="card row"><div class="grow"><div class="cap">이번 달 정답률</div><div class="h1 blue">87%</div><div class="cap">15문제 중 13개 정답</div></div>${I('p_book', '', 'width:90px')}</div><div class="seg mt16"><button class="on">전체</button><button>맞았어요</button><button>틀렸어요</button></div>
  ${[['5월 20일', 94, true, '더 싼 물건이 항상 더 좋은 물건이다?'], ['5월 19일', 53, false, "1000원짜리 물건을 3번 사면 3000원이 든다. 그런데 ‘1+1’ 행사를 하면 돈이 더 든다?"], ['5월 18일', 81, true, '저축은 쓰고 남은 돈으로만 하는 거다']].map(([d, p, ok, q]) => `<div class="card mt12"><div class="between"><span class="cap">${d} · 정답률 ${p}%</span><span class="chip ${ok ? 'bl' : ''}" style="${ok ? '' : 'background:#FDEBEB;color:var(--red)'}">${ok ? '정답을 맞췄어!' : '아쉽지만 틀렸어'}</span></div><b class="mt8" style="display:block;font-size:14px;line-height:1.5">${q}</b>${ok ? '' : '<button class="btn xs mt8">다시 풀기</button>'}</div>`).join('')}</div>` }));

/* ── 아이 · 더보기 ── */
add('K-MOR-01', G.K6, '더보기', 'new', ['프로필 · 레벨 · 연결된 부모님', '메뉴: 일기 / 용돈 계약 / 퀴즈 복습 / 투자 리포트 / 알림', '부모 모드 전환 (부모 인증 필요)'],
  () => L({ tab: ['kid', '더보기'], h: H('더보기', { nb: true, r: `<span style="color:var(--g500)">${SV.gear}</span>` }), b: `<div class="pad"><div class="card row" style="gap:14px"><div class="av" style="width:64px;height:64px;background:var(--sky-l)">${I('p_main')}</div><div class="grow"><b style="font-size:18px">${KID.name}</b><div class="cap">${KID.title} · Lv.12</div><span class="chip mt4">엄마와 연결됨</span></div></div>
  <div class="card mt12 list" style="padding:4px 18px">${[['o_diary', '내 일기장'], ['o_notes', '용돈 계약서'], ['o_q', '퀴즈 복습'], ['o_report', '투자 리포트'], ['o_mail', '알림함'], ['o_star', '친구 초대하고 exp 받기']].map(([i, t]) => `<div class="it"><span class="ico" style="width:38px;height:38px">${I(i)}</span><b class="grow" style="font-size:15px">${t}</b><span style="color:var(--g300)">${SV.chev}</span></div>`).join('')}</div>
  <button class="btn dark mt16">부모 모드로 전환</button></div>` }));

/* ── 부모 · 홈 / 모으기 ── */
add('P-HOM-01', G.P1, '부모 홈', 'new', ['자녀 요약 카드 (레벨 · 용돈 · 이번 주 소비)', '승인 대기 요청 / 감정 돌아보기 알림', '이번 달 레포트 진입 배너'],
  () => L({ tab: ['parent', '홈'], h: `<div class="hdr" style="padding:0 20px"><b style="font-size:18px">핀구 <span class="blue">부모</span></b><span class="r" style="color:var(--g700)">${SV.bell}</span></div>`, b: `<div class="pad">
  <div class="card row" style="gap:14px"><div class="av" style="width:60px;height:60px;background:var(--sky-l)">${I('p_main')}</div><div class="grow"><b style="font-size:18px">${KID.name}</b><div class="cap">Lv.12 · ${KID.title}</div></div><span class="chip bl">자녀 전환</span></div>
  <div class="g3 mt12">${[['용돈 잔액', '100,000원'], ['이번 주 소비', '19,200원'], ['모으는 중', '300,000원']].map(([k, v]) => `<div class="card" style="padding:14px 10px"><div class="cap">${k}</div><b style="font-size:14px">${v}</b></div>`).join('')}</div>
  <div class="h3 mt24">확인이 필요해요</div>
  <div class="card mt8 row" style="border:2px solid var(--sky)"><span class="ico" style="background:#E6F0FF">${I('o_gamepad')}</span><div class="grow"><span class="chip ol">승인 대기</span><b class="mt4" style="display:block">닌텐도 구매 모으기 요청</b><div class="cap">지원 요청 100,000원</div></div>${SV.chev}</div>
  <div class="card mt8 row"><span class="ico" style="background:#FFF8C8">${I('f_proud')}</span><div class="grow"><b>제주도 여행 돌아보기 도착</b><div class="cap">민준이는 "뿌듯했어"를 골랐어요</div></div>${SV.chev}</div>
  <div class="card mt8 row"><span class="ico">${I('o_notes')}</span><div class="grow"><b>용돈 계약서 서명 요청</b><div class="cap">매주 20,000원 · 약속 2개</div></div>${SV.chev}</div>
  <div class="card mt16" style="background:linear-gradient(135deg,#2F7BF5,#5AA0FF);color:#fff;position:relative;overflow:hidden"><span class="chip wh">Premium</span><div class="h3 mt8">5월 민준이 레포트가<br>도착했어요</div><div class="cap mt4" style="color:#DDEBFF">첫 레포트는 무료로 볼 수 있어요</div>${I('p_flower_chart', '', 'position:absolute;right:-6px;bottom:-12px;width:110px')}</div>
  <div style="height:20px"></div></div>` }));
const PTUT = [
  ['아이의 모으기 요청을 확인해요', '아이가 정한 목표와 기간,<br>요청한 지원 금액을 한눈에 볼 수 있어요.', 'p_family'],
  ['지원 금액을 정해요', '전액 지원보다 일부를 도와줄 때<br>아이의 성취감이 더 커져요.', 'p_family_coin'],
  ['응원 메시지를 보내요', '스티커와 짧은 메시지로<br>아이에게 힘을 실어주세요.', 'p_hug'],
  ['함께 돌아봐요', '모으기가 끝나면 아이의 감정을 확인하고<br>대화를 나눠보세요.', 'p_heart'],
];
PTUT.forEach((s, i) => add(`P-MOA-0${i + 1}`, G.P1, `부모 모으기 튜토리얼 ${i + 1}/4`, 'after', i === 0 ? ['부모 첫 진입 시 4장 슬라이드', '아이 튜토리얼과 같은 구조, 부모 시점 카피'] : ['스와이프로 이동', i === 3 ? '[시작하기] → 모으기 관리' : ''].filter(Boolean),
  () => L({ cls: 'tut', b: `<div class="tut"><div class="vis" style="background:${['#E6F0FF', '#FFF3D6', '#FFEAFE', '#E5F7EC'][i]}">${I(s[2], 'bob', 'position:absolute;left:50%;bottom:20px;margin-left:-115px;width:230px')}</div><div class="txt"><div class="dots">${PTUT.map((_, n) => `<i class="${n === i ? 'on' : ''}"></i>`).join('')}</div><div class="h2 mt24">${s[0]}</div><p class="sub mt12">${s[1]}</p></div></div>`, f: `<button class="btn">${i === 3 ? '시작하기' : '다음'}</button>` })));
add('P-MOA-05', G.P1, '모으기 관리', 'new', ['승인 대기 / 진행중 / 완료 섹션', '진행중 카드에서 응원 보내기'],
  () => L({ tab: ['parent', '모으기'], h: H('민준이의 모으기', { nb: true }), b: `<div class="pad"><div class="h3">승인 대기 1</div><div class="card mt8" style="border:2px solid var(--sky)"><div class="row"><span class="ico" style="background:#E6F0FF">${I('o_gamepad')}</span><div class="grow"><b>닌텐도 구매</b><div class="cap">360,000원 · 6/1~6/30</div></div></div><div class="btns mt12"><button class="btn sm gray">반려</button><button class="btn sm">승인하기</button></div></div>
  <div class="h3 mt24">진행중 2</div>${S.goals.filter(g => g.st === 'ing').map(g => `<div class="card mt8"><div class="row"><span class="ico" style="background:${g.bg}">${I(g.i)}</span><div class="grow"><b>${g.name}</b><div class="mt4">${bar(g.cur / g.goal * 100)}</div></div><b class="blue">${Math.round(g.cur / g.goal * 100)}%</b></div><button class="btn sm gray mt12">💌 응원 보내기</button></div>`).join('')}
  <div class="h3 mt24">완료 2</div><div class="card mt8 row"><span class="ico" style="background:#E5F7EC">${I('o_plane')}</span><div class="grow"><b>제주도 여행</b><div class="cap">성공 · 감정 돌아보기 도착</div></div><span class="chip ye">성공</span></div></div>` }));
add('P-MOA-06', G.P1, '모으기 승인', 'after', ['요청 상세 (목표·기간·지원금액)', '지원 금액 조정 가능', '[반려] [승인]'],
  () => L({ h: H('모으기 요청'), b: `<div class="pad"><div class="center">${I('o_gamepad', '', 'width:120px;margin:0 auto')}<div class="cap mt8">민준이가 요청했어요</div><div class="h2">닌텐도 구매</div></div><div class="card mt20">${[['목표 금액', '360,000원'], ['기간', '6/1 ~ 6/30'], ['아이가 모을 금액', '260,000원']].map(([k, v]) => `<div class="kv" style="font-size:14px;margin-top:10px"><span>${k}</span><b>${v}</b></div>`).join('')}</div><div class="card mt12"><div class="between"><b>부모님 지원 금액</b><span class="cap">수정</span></div><div class="h1 blue mt8">100,000원</div><div class="amt-q"><button>-1만</button><button>+1만</button><button>+5만</button></div></div><div class="cap mt12 center">💡 목표의 20~30%를 지원할 때 성취감이 가장 커요</div></div>`, f: `<div class="btns"><button class="btn gray">반려</button><button class="btn">승인하기</button></div>` }));
add('P-MOA-07', G.P1, '응원 메시지 보내기', 'after', ['응원 스티커 4종 중 선택 (카드 앞면)', '100자 메시지 작성 (카드 뒷면)', '아이앱 응원 카드로 전달'],
  () => L({ h: H('응원 보내기'), b: `<div class="pad"><div class="h2">어떤 카드로<br>응원해 줄까요?</div><div class="g2 mt16">${STICKERS.map((s, i) => `<div class="stk ${i ? '' : 'sel'}" style="background:${s.c}">${s.t}${I(s.p)}</div>`).join('')}</div><div class="h3 mt20">메시지</div><textarea class="inp mt8">민준아, 매일 조금씩 모으는 모습이 정말 멋져! 엄마는 항상 응원해 💙</textarea><div class="cap mt4" style="text-align:right">38/100</div></div>`, f: `<button class="btn">응원 카드 보내기</button>` }));
add('P-MOA-08', G.P1, '아이 감정 돌아보기', 'after', ['아이가 고른 감정/답변 3문항 확인', '감정 기반 대화 가이드 제시'],
  () => L({ h: H('함께 돌아보기'), b: `<div class="pad"><div class="card center" style="background:#FFF1EC">${I('f_proud', '', 'width:110px;margin:0 auto')}<div class="cap mt8">제주도 여행 모으기를 마치고</div><div class="h2">민준이는 <span class="org">뿌듯했어요</span></div></div>
  ${[['힘들었던 순간', '사고 싶은 게 생겼을 때'], ['다음 모으기는', '친구랑 같이 할래']].map(([k, v]) => `<div class="card mt12"><div class="cap">${k}</div><b>${v}</b></div>`).join('')}
  <div class="card mt12" style="background:var(--sky-l)"><b class="blue">💬 이렇게 이야기해 보세요</b><p class="mt8" style="font-size:14px;line-height:1.6">"사고 싶은 걸 참았을 때 어떤 생각이 들었어?" 하고 참았던 경험을 칭찬해 주세요.</p></div></div>`, f: `<button class="btn">응원 메시지 보내기</button>` }));

/* ── 부모 · 레포트 ── */
add('P-RPT-01', G.P2, '레포트 표지 / 결제 안내', 'merge', ['월간 프리미엄 레포트 표지', '첫 달 무료, 이후 월 9,900원 구독', '전문가 3인 소개 (평균 만족도 4.75/5)'],
  () => L({ tab: ['parent', '레포트'], b: `<div class="rp-cover"><span class="chip wh">2026년 5월</span><div class="t mt12">민준이의<br>금융 성장 레포트</div>${I('p_flower_chart', 'bob', 'width:170px;margin:16px auto 0')}</div><div class="pad" style="margin-top:-70px;position:relative">
  <div class="rp-sec"><b>핀구 전문가가 함께 분석했어요</b>${[['x_kim', '김지연', '심리학 박사'], ['x_lee', '이다연', '데이터 분석가'], ['x_jung', '정재민', '경제 전문가']].map(([x, n, r]) => `<div class="expert mt12">${I(x)}<div><b>${n}</b><div class="cap">${r}</div></div></div>`).join('')}<div class="cap mt12">⭐ 부모님 평균 만족도 4.75 / 5</div></div>
  <button class="btn mt16">5월 레포트 무료로 보기</button><div class="cap center mt8">다음 달부터 월 9,900원 · 언제든 해지 가능</div><div style="height:20px"></div></div>` }));
add('P-RPT-02', G.P2, '핵심 인사이트', 'after', ['이달의 금융 점수 + 평균 대비', '5개월 추이 바차트 + 12세 평균선', '영역별 점수 카드 (단위·전월 비교 명시)'],
  () => L({ h: H('5월 레포트'), b: `<div class="pad"><div class="chips scroll">${['핵심 인사이트', '전문가 피드백', '소비', '퀴즈', '대화 가이드', '성장 지도'].map((c, i) => `<span class="chip ${i ? '' : 'dk'}">${c}</span>`).join('')}</div>
  <div class="rp-sec mt12"><div class="cap">이달의 금융 점수</div><div class="between"><div class="h1" style="font-size:40px">85<span style="font-size:20px">점</span></div><span class="chip bl">지난달 대비 ↑15%</span></div><div class="cap">전체 평균보다 12점 더 높은 점수에요.</div><div class="mt20">${vbars([50, 100, 45, 70, 85], ['1월', '2월', '3월', '4월', '5월'], 4, 62)}</div></div>
  ${[['금융 습관', '95점', '계획하고 꾸준히 실천했어요', '상위 15% · 지난 달 대비 +8점', 'var(--sky)'], ['퀴즈 학습', '87%', '반복할수록 더 잘해요', '15문제 중 13개 정답 · 반복 시 +14%', 'var(--green)'], ['투자 도전', '+12%', '빠른 판단력이 돋보여요', '3종목 투자 · 수익률 +12%', 'var(--orange)']].map(([k, v, d, s, c]) => `<div class="scorec mt12" style="border-left-color:${c}"><div class="between"><b>${k}</b><b style="font-size:20px;color:${c}">${v}</b></div><div style="font-size:14px;margin-top:4px">${d}</div><div class="cap mt4">${s}</div></div>`).join('')}
  <div class="rp-sec mt12"><b>다각도 성향</b>${radar([.8, .65, .9, .55, .75], ['소비 계획', '추론', '어휘', '분석', '읽기 속도'])}<b>투자 반응 속도</b><div class="mt8" style="position:relative;height:14px;border-radius:99px;background:linear-gradient(90deg,#BFE6CF,#8FBFFF,#FFB59E,#F25555)"><i style="position:absolute;left:80%;top:-5px;width:6px;height:24px;border-radius:3px;background:var(--g900)"></i></div><div class="between cap mt4"><span>신중형</span><span>보통</span><span>빠름</span><span>초고속</span></div><p class="mt8" style="font-size:14px"><b>80점</b> · 민준이는 초고속 반응형! 기회를 놓치지 않는 타입</p></div><div style="height:20px"></div></div>` }));
add('P-RPT-03', G.P2, '전문가 피드백', 'after', ['소비 / 퀴즈 / 주식 / 모으기 탭', '전문가 프로필 + 한 줄 유형 + 해시태그', '본문 해설 (전문성 + 핀구다운 표현)'],
  () => { const e = EXPERT.소비; return L({ h: H('전문가 피드백'), b: `<div class="tabs2">${Object.keys(EXPERT).map((k, i) => `<button class="${i ? '' : 'on'}">${k}</button>`).join('')}</div><div class="pad mt16"><div class="cap">핀구 전문가가 말하는 이번 달 민준이 소비</div><div class="h2 mt8" style="white-space:pre-line">${e.h}</div><div class="cap mt4 blue" style="font-weight:700">${e.s}</div><div class="mt8">${e.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>${I('p_flower_basket', '', 'width:140px;margin:16px auto')}<div class="rp-sec"><div class="expert">${I(e.x)}<div><b>${e.who}</b><div class="cap">핀구 전문가</div></div></div><p class="mt12" style="font-size:14px;line-height:1.7;white-space:pre-line;color:var(--g700)">${e.b}</p></div><div style="height:20px"></div></div>` }); });
add('P-RPT-04', G.P2, '소비 분석', 'after', ['월 소비액 + 또래 비교', '소비 TOP5 도넛', '최애 소비 목록 (횟수)', '월간 용돈 비교 · 용돈 사용 성향'],
  () => L({ h: H('소비 분석'), b: `<div class="pad"><div class="rp-sec"><div class="cap">이번 달 민준이 소비</div><div class="h1">28,000원</div><div class="cap blue" style="font-weight:700">친구들보다 14% 적게 사용했어요!</div><div class="mt20">${donut([{ v: 43, c: '#FF7A5A' }, { v: 29, c: '#348BFF' }, { v: 18, c: '#BA67EC' }, { v: 10, c: '#52C17F' }], 170, 30, '<div><div class="cap">TOP 1</div><b>간식 음료</b></div>')}</div><div class="g2 mt16" style="gap:6px">${[['간식 음료', 43, '#FF7A5A'], ['문구·도서', 29, '#348BFF'], ['게임·오락', 18, '#BA67EC'], ['교통비', 10, '#52C17F']].map(([k, v, c]) => `<div class="row" style="font-size:13px"><i style="width:10px;height:10px;border-radius:3px;background:${c}"></i>${k}<b style="margin-left:auto">${v}%</b></div>`).join('')}</div></div>
  <div class="rp-sec mt12"><b>민준이의 최애 소비 목록</b><div class="cap">라이프 스타일을 나타내는 목록을 선정해 봤어요</div>${[['마라탕', 86, 'o_mala', true], ['CU', 32, 'o_cu'], ['다이소', 30, 'o_bag'], ['메가커피', 10, 'o_juice'], ['코인노래방', 8, 'o_star']].map(([n, c, i, t], k) => `<div class="row mt12"><b style="width:16px;color:var(--g500)">${k + 1}</b><span class="ico" style="width:38px;height:38px">${I(i)}</span><b class="grow">${n}${t ? ' <span class="chip ye" style="height:20px;font-size:10px">Top 10%</span>' : ''}</b><b class="blue">${c}회</b></div>`).join('')}</div>
  <div class="rp-sec mt12"><div class="between"><b>용돈 사용 성향</b><span class="chip bl">저축형 어린이</span></div><div class="row mt12" style="height:28px;border-radius:10px;overflow:hidden;gap:0"><div style="width:30%;height:100%;background:var(--orange)"></div><div style="width:70%;height:100%;background:var(--sky)"></div></div><div class="between cap mt4"><span>소비 15,000원 (30%)</span><span>저축 35,000원 (70%)</span></div></div><div style="height:20px"></div></div>` }));
add('P-RPT-05', G.P2, '퀴즈 분석', 'after', ['6단계 학습 여정 (현재 위치)', '요일별 퀴즈 출석 (🐧/😴)', '칭찬해주세요 / 어려워요 개념 연결'],
  () => L({ h: H('퀴즈 분석'), b: `<div class="pad"><div class="rp-sec"><div class="between"><b>민준이의 학습 여정</b><span class="chip bl">6단계 달성</span></div><div class="row mt16" style="gap:0">${['기초 문제 풀이', '개념 이해', '복습 정복!'].map((t, i) => `<div class="center grow"><div style="width:34px;height:34px;margin:0 auto;border-radius:50%;display:grid;place-items:center;font-weight:800;${i < 2 ? 'background:var(--sky);color:#fff' : 'background:var(--g200);color:var(--g500)'}">${i + 1}</div><div class="cap mt4" style="${i === 1 ? 'color:var(--sky);font-weight:800' : ''}">${t}${i === 1 ? '<br>현재위치' : ''}</div></div>`).join('')}</div></div>
  <div class="rp-sec mt12"><b>이번주 퀴즈 현황</b><div class="cap">5일 연속 퀴즈 완료! 성실지수 +20% 상승</div><div class="row mt12" style="justify-content:space-between">${['월🐧', '화🐧', '수😴', '목🐧', '금🐧', '토😴', '일🐧'].map(d => `<div class="center" style="background:var(--g50);border-radius:12px;padding:8px 6px;font-size:12px;font-weight:700">${d.slice(0, 1)}<div style="font-size:20px">${d.slice(1)}</div></div>`).join('')}</div></div>
  <div class="rp-sec mt12" style="border-left:4px solid var(--green)"><b class="grn">👏 칭찬해주세요!</b><p class="mt4" style="font-size:14px">중학교 3학년 사회 공공재에 대해 퀴즈를 맞췄어요!</p></div>
  <div class="rp-sec mt12" style="border-left:4px solid var(--orange)"><b class="org">🤔 어려워요!</b><p class="mt4" style="font-size:14px">수요-공급에 대한 이해를 어려워했어요. 다음 달 퀴즈 비중을 늘릴게요!</p></div><div style="height:20px"></div></div>` }));
add('P-RPT-06', G.P2, '대화 가이드', 'after', ['AI 분석 기반 맞춤 대화 가이드 4종', '칭찬 / 대화 확장 / 투자 대화 / 가치관 대화', '응답자 75% "도움이 된다"'],
  () => L({ h: H('대화 가이드'), b: `<div class="pad"><div class="center">${I('p_family', '', 'width:150px;margin:0 auto')}<div class="h2 mt8">민준이를 위해<br>이렇게 대화를 해봐요!</div></div>${GUIDE.map(g => `<div class="rp-sec mt12" style="border-top:4px solid ${g.c}"><b style="color:${g.c}">${g.k}</b><p class="mt8" style="font-size:14.5px;line-height:1.6">${g.t}</p></div>`).join('')}<div style="height:20px"></div></div>` }));
add('P-RPT-07', G.P2, '성장 지도', 'before', ['빙산 성장 지도 (보이는 행동 / 숨은 습관)', '성장 키워드 · 핀구의 한마디 · 이런 것을 배웠어요'],
  () => L({ h: H('성장 지도'), b: `<div style="position:relative;height:330px;background:url(${A('bg_ice')}) center/cover">${I('o_iceberg', '', 'position:absolute;left:50%;top:40px;transform:translateX(-50%);width:250px')}<span class="chip wh" style="position:absolute;left:24px;top:60px">보이는 행동: 꾸준한 저축</span><span class="chip wh" style="position:absolute;right:20px;top:200px">숨은 습관: 계획 세우기</span><span class="chip wh" style="position:absolute;left:30px;top:270px">자기조절력</span></div>
  <div class="pad mt16"><div class="rp-sec"><b>성장 키워드</b><div class="mt8"><span class="tag">#지연만족</span><span class="tag">#계획소비</span><span class="tag">#빠른판단</span></div></div><div class="rp-sec mt12 row">${I('p_glass_smile', '', 'width:70px')}<div><b>핀구의 한마디</b><p class="mt4" style="font-size:14px">이번 달 민준이는 참는 힘이 쑥쑥 자랐어!</p></div></div><div class="rp-sec mt12"><b>이런 것을 배웠어요</b><div class="chips mt8"><span class="chip bl">대체재</span><span class="chip bl">수요와 공급</span><span class="chip bl">필요와 욕구</span></div></div><div style="height:20px"></div></div>` }));
add('P-RPT-08', G.P2, '구독 결제 (6월 레포트 잠금)', 'merge', ['다음 달 레포트 블러 미리보기', '월 9,900원 구독 시트'],
  () => L({ h: H('6월 레포트'), b: `<div class="pad"><div class="lock"><div class="rp-sec" style="height:520px"><div class="h1">91점</div>${vbars([100, 45, 70, 85, 91], ['2월', '3월', '4월', '5월', '6월'])}</div><div class="veil">${''}</div></div></div>`,
  ov: sheet(`<div class="center">${I('p_flower_chart', '', 'width:110px;margin:0 auto')}<div class="h2 mt8">6월 레포트도 함께 볼까요?</div><p class="sub mt8">전문가 피드백 · 대화 가이드 · 성장 지도까지<br>매달 아이의 성장을 확인하세요.</p><div class="card mt16" style="background:var(--sky-l);box-shadow:none"><div class="between"><b>프리미엄 월 구독</b><b class="blue" style="font-size:20px">9,900원</b></div></div><button class="btn mt16">구독하고 보기</button><div class="cap mt8">언제든 해지할 수 있어요</div></div>`) }));
add('P-MOR-01', G.P1, '부모 더보기', 'new', ['자녀 관리 / 용돈 계약 / 구독 관리 / 알림 설정', '아이 모드로 전환'],
  () => L({ tab: ['parent', '더보기'], h: H('더보기', { nb: true }), b: `<div class="pad"><div class="card row" style="gap:14px"><div class="av" style="width:60px;height:60px;background:#FFF3D6">${I('p_family')}</div><div class="grow"><b style="font-size:18px">민준 엄마</b><div class="cap">자녀 1명 연결됨</div></div></div><div class="card mt12 list" style="padding:4px 18px">${['자녀 관리', '용돈 계약서', '용돈 보내기', '프리미엄 구독 관리', '알림 설정', '고객센터'].map(t => `<div class="it"><b class="grow" style="font-size:15px">${t}</b><span style="color:var(--g300)">${SV.chev}</span></div>`).join('')}</div><button class="btn dark mt16">아이 모드로 전환</button></div>` }));
