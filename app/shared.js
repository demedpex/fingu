/* ───────── 공통 화면: 온보딩 · 시간여행 · 알림 · 가족 · 계약 · 아이템 · 일기 ───────── */

/* ── 온보딩 ── */
page('splash', {
  render: () => ({ b: `<div class="splash"><div class="snow">${Array.from({ length: 18 }, (_, i) => `<i style="left:${Math.random() * 100}%;animation-duration:${4 + Math.random() * 5}s;animation-delay:-${Math.random() * 6}s;--dx:${(Math.random() - .5) * 80}px;width:${4 + Math.random() * 6}px;height:${4 + Math.random() * 6}px"></i>`).join('')}</div>
    ${I('o_logo', 'lg')}<h1>핀구</h1><p>우리 가족 첫 금융 놀이터</p>${I('p_wave', 'mascot')}</div>` }),
  mount: () => setTimeout(() => go('intro', {}, 'root'), 2300),
});
const INTRO = [
  { bg: 'bg_snow', ch: 'p_coin_run', o: ['o_coin', 'o_piggy'], t: '용돈을 똑똑하게', d: '핀구 마켓에서 사고, 모으고,\n필요한지 갖고 싶은지 생각해봐요' },
  { bg: 'bg_det_room', ch: 'p_det_mag', o: ['o_chart', 'o_notes'], t: '핀구탐정이 되어 주식 공부', d: '사건 속 단서를 모아\n주가가 오를지 내릴지 추리해요' },
  { bg: 'bg_igloo_fire', ch: 'p_family', o: ['o_mail', 'o_star'], t: '가족과 함께 성장해요', d: '계약서로 약속하고, 응원 카드를 주고받고\n시간 여행으로 하루를 빠르게!' },
];
page('intro', {
  render: (_, p) => {
    const i = p.i || 0, s = INTRO[i];
    return {
      b: `<div class="intro" style="height:100%;display:flex;flex-direction:column"><div class="vis">${I(s.bg, 'bg')}${I(s.o[0], 'obj', 'left:24px;top:40px')}${I(s.o[1], 'obj', 'right:24px;top:90px;animation-delay:-3s')}${I(s.ch, 'ch')}</div>
        <div class="pad center stg" style="padding-top:30px"><div class="dots">${INTRO.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div><div class="h1 mt20">${s.t}</div><div class="sub mt12" style="white-space:pre-line;font-size:15px">${s.d}</div></div></div>`,
      f: `<div class="btns">${i < 2 ? '<button class="btn gray" data-go="role" data-mode="root">건너뛰기</button>' : ''}<button class="btn ${i === 2 ? 'shine' : ''}" ${i < 2 ? `data-go="intro" data-p='${P({ i: i + 1 })}' data-mode="root"` : 'data-go="role"'}>${i < 2 ? '다음' : '체험 시작하기'}</button></div>`,
    };
  },
  mount: (el, _, p) => {
    let x0 = null;
    el.addEventListener('pointerdown', (e) => (x0 = e.clientX));
    el.addEventListener('pointerup', (e) => {
      if (x0 === null) return; const dx = e.clientX - x0; x0 = null;
      const i = p.i || 0;
      if (dx < -50 && i < 2) go('intro', { i: i + 1 }, 'root');
      if (dx > 50 && i > 0) go('intro', { i: i - 1 }, 'root');
    });
  },
});
const OB = { role: null };
page('role', {
  render: () => ({
    h: H(''),
    b: `<div class="pad stg"><div class="h1">누구로 체험할까요?</div><div class="sub mt8">회원가입·인증 없이 바로 시작해요.<br>가족 구성원은 자동으로 만들어져요.</div>
      <div class="who mt24">
        <button class="${OB.role === 'kid' ? 'sel' : ''}" data-act="pickRole" data-v="kid"><div class="ci" style="background:#E6F0FF">${I('p_main')}</div><b class="h3">아이</b><div class="cap mt4">용돈 관리·모으기<br>주식·퀴즈</div></button>
        <button class="${OB.role === 'parent' ? 'sel' : ''}" data-act="pickRole" data-v="parent"><div class="ci" style="background:#FFF3D6">${I('p_family')}</div><b class="h3">보호자</b><div class="cap mt4">용돈 보내기·승인<br>레포트</div></button>
      </div>
      <div class="mt24">${say(OB.role === 'parent' ? '보호자로 시작하면 체험용 아이 <b>민준</b>이가 함께 만들어져요!' : OB.role === 'kid' ? '아이로 시작하면 체험용 <b>엄마</b>가 함께 만들어져요. 엄마는 요청을 자동으로 승인해줘요!' : '역할을 골라봐! 나중에 더보기에서 바꿀 수도 있어.', OB.role === 'parent' ? 'p_hug' : 'p_wave')}</div></div>`,
    f: `<button class="btn" ${OB.role ? '' : 'disabled'} data-go="profile">다음</button>`,
  }),
});
ACT.pickRole = (t) => { OB.role = t.dataset.v; refreshLocal(); };
function refreshLocal() { const top = STACK[STACK.length - 1]; paint(top.el, PAGES[top.name], top.data, top.p); top.el.classList.remove('in-r'); }
const KID_AV = ['p_main', 'p_flower', 'p_plain', 'p_redhat'];
page('profile', {
  render: () => {
    const kid = OB.role === 'kid';
    OB.avatar = OB.avatar && (kid ? KID_AV : ['p_family']).includes(OB.avatar) ? OB.avatar : kid ? 'p_main' : 'p_family';
    return {
      h: H(''),
      b: `<div class="pad stg"><div class="h1">${kid ? '나를 소개해줘!' : '보호자 정보'}</div>
        <div style="width:130px;height:130px;margin:20px auto 0;border-radius:50%;background:var(--sky-l);display:grid;place-items:center;overflow:hidden" id="avp">${I(OB.avatar, 'pop', 'width:92%;margin-top:18%')}</div>
        ${kid ? `<div class="avs mt16">${KID_AV.map((a) => `<button class="${a === OB.avatar ? 'sel' : ''}" data-act="pickAv" data-v="${a}">${I(a)}</button>`).join('')}</div>` : ''}
        <div class="cap mt20" style="font-weight:700">닉네임</div><input class="inp mt8" id="nick" maxlength="12" placeholder="${kid ? '예) 핀구왕' : '예) 민준맘'}" value="${esc(OB.nick || '')}">
        <div class="cap mt20" style="font-weight:700">${kid ? '나이대' : '아이와의 관계'}</div>
        <div class="seg mt8">${(kid ? [['elem_low', '초등 저학년'], ['elem_high', '초등 고학년'], ['middle', '중학생']] : [['mom', '엄마'], ['dad', '아빠'], ['guardian', '보호자']])
          .map(([k, l]) => `<button class="${(kid ? OB.age || 'elem_high' : OB.rel || 'mom') === k ? 'on' : ''}" data-act="pickSeg" data-v="${k}">${l}</button>`).join('')}</div></div>`,
      f: `<button class="btn shine" data-act="startDemo">핀구 시작하기</button>`,
    };
  },
});
ACT.pickAv = (t) => { OB.avatar = t.dataset.v; OB.nick = $('#nick').value; refreshLocal(); };
ACT.pickSeg = (t) => { OB.role === 'kid' ? (OB.age = t.dataset.v) : (OB.rel = t.dataset.v); OB.nick = $('#nick').value; refreshLocal(); };
ACT.startDemo = async (t) => {
  const nick = $('#nick').value.trim();
  if (!nick) { $('#nick').classList.add('shake'); setTimeout(() => $('#nick').classList.remove('shake'), 500); return toast('닉네임을 입력해 주세요', 'e_sweat'); }
  t.disabled = true; t.textContent = '가족을 만드는 중…';
  try {
    const r = await api('/demo/start', { role: OB.role, nickname: nick, avatar: OB.avatar, ageBand: OB.age, relation: OB.rel });
    setUid(r.userId);
    await loadMe();
    await celebrate({ img: OB.role === 'kid' ? 'p_coin_run' : 'p_family_coin', title: `${won(ME.balance)} 핀머니 도착!`, sub: `${esc(nick)}님, 환영해요!<br>체험용 가상 머니로 마음껏 써보세요.`, btn: '출발!' });
    go(isKid() ? 'k_home' : 'p_home', {}, 'root');
  } catch (e) { t.disabled = false; t.textContent = '핀구 시작하기'; throw e; }
};

/* ── ⏱ 시간 여행 ── */
ACT.timeSheet = () => sheet(`<div class="center">${I('p_sleep', 'pop', 'width:110px;margin:0 auto')}<div class="h2 mt8">시간 여행</div>
  <div class="sub mt8">지금은 <b>${md(ME.family.gameDate)} (${dw(ME.family.gameDate)})</b>이에요.<br>시간을 넘기면 용돈·주식 결과·모으기 기한이 처리돼요.</div></div>
  <div class="g2 mt20"><button class="card tap center" data-act="warp" data-v="1" style="padding:20px 10px"><div style="font-size:34px">☀️</div><b class="h3">하루 넘기기</b><div class="cap mt4">주식 결과 확인</div></button>
  <button class="card tap center" data-act="warp" data-v="7" style="padding:20px 10px"><div style="font-size:34px">📅</div><b class="h3">일주일 넘기기</b><div class="cap mt4">용돈 · 소비일기</div></button></div>`);
ACT.warp = async (t) => {
  const days = +t.dataset.v; closeSheet(true);
  const from = ME.family.gameDate;
  const w = document.createElement('div'); w.className = 'warp';
  w.innerHTML = `<div class="stars"></div><div class="clock"><span style="left:50%;top:8px;transform:translateX(-50%)">12</span><span style="right:12px;top:50%;transform:translateY(-50%)">3</span><span style="left:50%;bottom:8px;transform:translateX(-50%)">6</span><span style="left:14px;top:50%;transform:translateY(-50%)">9</span><i class="h"></i><i class="m"></i><b></b></div>
    <div class="dd" id="wd">${md(from)}</div><div class="lbl" id="wl">시간이 빠르게 흐르는 중…</div><div class="evs" id="we"></div>`;
  SCR.appendChild(w); haptic([10, 30, 10, 30, 10]);
  const req = api('/time', { days });
  // 날짜 롤링
  const d0 = new Date(from + 'T00:00:00Z');
  for (let i = 1; i <= days; i++) {
    await sleep(days === 1 ? 900 : 260);
    const d = new Date(d0); d.setUTCDate(d.getUTCDate() + i);
    const ds = d.toISOString().slice(0, 10);
    const el = $('#wd', w); el.textContent = `${md(ds)} (${dw(ds)})`; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }
  let r;
  try { r = await req; } catch (e) { w.remove(); throw e; }
  w.classList.add('done');
  await sleep(350);
  $('.clock', w).style.display = 'none';
  $('#wl', w).textContent = r.events.length ? `${r.events.length}개의 일이 있었어요` : '조용히 지나갔어요';
  $('#we', w).innerHTML = (r.events.length ? r.events : [{ icon: 'p_sleep', text: '특별한 일이 없었어요. 핀구 마켓이나 퀴즈를 해볼까?', date: r.to }])
    .map((e, i) => `<div class="ev" style="animation-delay:${i * 160}ms">${I(e.icon)}<div>${esc(e.text)}<small>${md(e.date)}</small></div></div>`).join('') + `<button class="btn mt8" style="animation:pop .4s ${r.events.length * 160 + 200}ms both">확인</button>`;
  if (r.events.some((e) => e.type === 'stock' || e.type === 'allowance')) setTimeout(() => confetti(40), 300);
  $('#we .btn', w).onclick = async () => {
    w.style.animation = 'fade .3s reverse forwards'; setTimeout(() => w.remove(), 300);
    await refresh(true);
    $$('.datechip', SCR).forEach((c) => c.classList.add('dflip'));
  };
};

/* ── 알림 ── */
const LINK = { wallet: 'k_wallet', moa: () => (isKid() ? 'k_moa' : 'p_moa'), stock: 'k_stock', diary: 'diary', contract: 'contract', family: 'family', kid: 'p_home', quiz: 'k_quiz', more: 'items', spend: 'k_wallet' };
const NOTI_IMG = { welcome: 'p_wave', allowance: 'o_money', allow_req: 'o_money', purchase: 'o_basket', reaction: 'p_heart', contract: 'o_notes', goal: 'o_piggy', goal_req: 'o_piggy', cheer: 'o_mail', stock_result: 'o_chart', diary_due: 'o_diary', diary: 'o_diary', level_up: 'o_exp', link: 'p_family', link_request: 'p_family' };
page('noti', {
  load: () => api('/noti'),
  render: (list) => ({
    h: H('알림'),
    b: `<div class="pad">${list.length ? `<div class="stg">${list.map((n) => `<div class="noti mt8 tap" data-act="notiGo" data-v="${n.link || ''}" style="${n.read_at ? 'opacity:.6;box-shadow:none' : ''}">
      <span class="${n.read_at ? '' : 'nn'}">${I(NOTI_IMG[n.type] || 'o_mail')}</span><div class="grow"><b style="font-size:14px">${esc(n.title)}</b>${n.body ? `<div class="cap mt4">${esc(n.body)}</div>` : ''}</div><span class="cap">${md(n.game_date)}</span></div>`).join('')}</div>` : empty('아직 알림이 없어요', 'p_sleep')}</div>`,
  }),
  mount: () => { if (ME.unread) api('/noti/read', {}).then(() => (ME.unread = 0)); },
});
ACT.notiGo = (t) => {
  let l = LINK[t.dataset.v]; if (typeof l === 'function') l = l();
  if (!l) return;
  if (['k_moa', 'p_moa', 'k_stock', 'k_quiz', 'p_home'].includes(l)) return go(l, {}, 'tab');
  go(l);
};

/* ── 가족 연결 ── */
page('family', {
  load: () => api('/family'),
  render: (f) => {
    const parent = !isKid();
    return {
      h: H('가족 연결'),
      b: `<div class="pad stg">
        <div class="card"><div class="h3">우리 가족</div><div class="mt12">${ME.members.map((m) => `<div class="row" style="padding:8px 0"><div class="av" style="width:44px;height:44px;background:${m.role === 'kid' ? 'var(--sky-l)' : '#FFF3D6'}">${I(m.avatar)}</div><b class="grow">${esc(m.nickname)}${m.id === ME.user.id ? ' <span class="chip bl" style="height:22px">나</span>' : ''}</b>${m.is_bot ? '<span class="chip">체험용</span>' : ''}<span class="cap">${m.role === 'kid' ? '아이' : '보호자'}</span></div>`).join('')}</div></div>
        <div class="card mt12 center"><div class="h3">가족 코드 보내기</div><div class="sub mt4">${parent ? '아이에게 코드를 알려주면 우리 가족으로 연결돼요' : '다른 보호자·형제에게 코드를 알려주세요'}</div>
          <div id="codebox" class="mt16"><button class="btn sm" data-act="makeCode">코드 만들기</button></div></div>
        <div class="card mt12"><div class="h3">코드로 연결하기</div><div class="sub mt4">다른 가족에게 받은 6자리 코드를 입력해요</div>
          <input class="codein mt12" id="codein" maxlength="6" placeholder="······" autocomplete="off"><button class="btn mt12" data-act="joinCode">연결 요청</button>
          ${f.myRequest?.status === 'pending' ? '<div class="cap center mt8" style="color:var(--orange)">⏳ 보호자의 승인을 기다리는 중이에요</div>' : ''}</div>
        ${parent && f.requests.length ? `<div class="card mt12" style="border:2px solid var(--sky)"><div class="h3">연결 요청 ${f.requests.length}</div>${f.requests.map((r) => `<div class="row mt12"><div class="av" style="width:44px;height:44px;background:var(--sky-l)">${I(r.avatar)}</div><b class="grow">${esc(r.nickname)}</b>
          <button class="btn xs gray" data-act="decideLink" data-v="${r.id}" data-ok="0">거절</button><button class="btn xs" data-act="decideLink" data-v="${r.id}" data-ok="1">승인</button></div>`).join('')}</div>` : ''}
      </div>`,
    };
  },
});
ACT.makeCode = async () => {
  const r = await api('/family/code', {});
  $('#codebox').innerHTML = `<div class="code6">${r.code.split('').map((c, i) => `<span style="animation-delay:${i * 80}ms">${c}</span>`).join('')}</div><div class="cap mt12">24시간 동안 쓸 수 있어요</div>`;
  navigator.clipboard?.writeText(r.code).then(() => toast('코드를 복사했어요', 'o_mail')).catch(() => {});
};
ACT.joinCode = async () => {
  const code = $('#codein').value.trim().toUpperCase();
  if (code.length !== 6) { $('#codein').classList.add('shake'); setTimeout(() => $('#codein').classList.remove('shake'), 500); return; }
  const r = await api('/family/join', { code });
  if (r.status === 'approved') { await celebrate({ img: 'p_family', title: '가족 연결 완료!', sub: '연결 보너스 10,000 핀머니를 받았어요' }); await loadMe(); go(isKid() ? 'k_home' : 'p_home', {}, 'root'); }
  else { toast('연결 요청을 보냈어요. 보호자가 승인하면 연결돼요', 'o_mail'); refresh(); }
};
ACT.decideLink = async (t) => {
  await api('/family/requests/' + t.dataset.v, { approve: t.dataset.ok === '1' });
  if (t.dataset.ok === '1') { confetti(50); toast('가족이 되었어요!', 'p_family'); } else toast('요청을 거절했어요');
  refresh();
};

/* ── 용돈 계약서 ── */
const CYC = { weekly: '매주', biweekly: '2주마다', monthly: '매달' };
const RULES = ['용돈의 30%는 먼저 저축하기', '5,000원 넘는 물건은 하루 고민하기', '일주일에 한 번 소비일기 쓰기', '용돈 계약은 한 달마다 다시 이야기하기'];
let CF = null;
page('contract', {
  load: async () => {
    const kid = isKid() ? ME.user : curKid();
    const c = await api('/contract' + (isKid() ? '' : '?kid=' + kid.id));
    return { c, kid };
  },
  render: ({ c, kid }) => {
    const kidMe = isKid();
    if (!CF || CF.kid !== kid.id) CF = { kid: kid.id, edit: !c, amount: c?.amount || 10000, cycle: c?.cycle || 'weekly', payDow: c?.pay_dow ?? 1, rules: c?.rules || [RULES[0]] };
    const canSign = c && ((kidMe && c.status === 'sent') || (!kidMe && c.status === 'proposed'));
    const stLabel = { sent: '보호자가 보냄 · 아이 서명 대기', proposed: '아이가 제안 · 보호자 서명 대기', signed: '서명 완료' }[c?.status] || '';
    if (CF.edit) {
      return {
        h: H(c ? '계약서 수정' : '용돈 계약서 만들기'),
        b: `<div class="pad stg">${say(kidMe ? '용돈을 얼마나, 언제 받을지 제안해봐! 보호자가 서명하면 계약 완료!' : `${esc(kid.nickname)}와(과) 용돈 약속을 정해보세요. 아이가 서명하면 자동으로 지급돼요.`, kidMe ? 'p_think' : 'p_hug')}
          <div class="card mt16 tap" data-act="ctrAmt"><div class="cap">용돈 금액</div><div class="between mt4"><b style="font-size:26px">${won(CF.amount)}원</b><span class="chip bl">변경</span></div></div>
          <div class="cap mt16" style="font-weight:700">주기</div><div class="seg mt8">${Object.entries(CYC).map(([k, l]) => `<button class="${CF.cycle === k ? 'on' : ''}" data-act="ctrSet" data-k="cycle" data-v="${k}">${l}</button>`).join('')}</div>
          <div class="cap mt16" style="font-weight:700">받는 요일</div><div class="chips mt8">${DOW.map((d, i) => `<button class="chip ${CF.payDow === i ? 'sel' : ''}" data-act="ctrSet" data-k="payDow" data-v="${i}">${d}</button>`).join('')}</div>
          <div class="cap mt16" style="font-weight:700">우리의 약속</div><div class="opts mt8">${RULES.map((r) => `<button class="opt ${CF.rules.includes(r) ? 'sel' : ''}" data-act="ctrRule" data-v="${esc(r)}">${CF.rules.includes(r) ? '✅' : '⬜️'} ${r}</button>`).join('')}</div></div>`,
        f: `<button class="btn shine" data-act="ctrSave">${kidMe ? '보호자에게 제안하기' : '아이에게 보내기'}</button>`,
      };
    }
    return {
      h: H('용돈 계약서'),
      b: `<div class="pad stg"><div class="ctr"><h3>용 돈 계 약 서</h3><div class="cap center mt4">v${c.version} · ${stLabel}</div>
        <div class="mt16"><div class="ln"><span>받는 사람</span><b>${esc(kid.nickname)}</b></div><div class="ln"><span>금액</span><b>${won(c.amount)}원</b></div>
        <div class="ln"><span>주기</span><b>${CYC[c.cycle]} ${DOW[c.pay_dow]}요일</b></div>${c.next_pay_date ? `<div class="ln"><span>다음 지급일</span><b>${md(c.next_pay_date)}</b></div>` : ''}</div>
        <div class="cap mt16" style="font-weight:800">우리의 약속</div>${(c.rules || []).map((r, i) => `<div style="font-size:14px;margin-top:8px">${i + 1}. ${esc(r)}</div>`).join('') || '<div class="cap mt8">-</div>'}
        <div style="height:70px"></div>${c.status === 'signed' ? '<div class="seal2">계약<br>완료</div>' : ''}</div>
        ${c.status === 'signed' ? `<div class="mt16">${say('⏱ 시간 여행으로 지급일을 넘기면 용돈이 자동으로 들어와요!', 'p_coin_run')}</div>` : ''}</div>`,
      f: canSign ? `<div class="btns"><button class="btn gray" data-act="ctrEdit">수정 제안</button><button class="btn shine" data-act="ctrSign">서명하기</button></div>` : `<button class="btn gray" data-act="ctrEdit">${c.status === 'signed' ? '계약 다시 쓰기' : '수정하기'}</button>`,
    };
  },
});
ACT.ctrAmt = async () => { const v = await numpadSheet({ title: '용돈 금액', max: 200000, quick: [1000, 5000, 10000], initial: CF.amount, img: 'o_money' }); if (v) { CF.amount = Math.max(1000, v); refreshLocal(); } };
ACT.ctrSet = (t) => { CF[t.dataset.k] = t.dataset.k === 'payDow' ? +t.dataset.v : t.dataset.v; refreshLocal(); };
ACT.ctrRule = (t) => { const r = t.dataset.v; CF.rules = CF.rules.includes(r) ? CF.rules.filter((x) => x !== r) : [...CF.rules, r]; refreshLocal(); };
ACT.ctrEdit = () => { CF.edit = true; refreshLocal(); };
ACT.ctrSave = async (t) => {
  t.disabled = true;
  const r = await api('/contract', { kidId: CF.kid, amount: CF.amount, cycle: CF.cycle, payDow: CF.payDow, rules: CF.rules }).finally(() => (t.disabled = false));
  CF = null;
  if (r.status === 'signed') { await refresh(); stampSeal(); toast(`${r.autoSignedBy || '상대'}가 바로 서명했어요!`, 'p_heart'); }
  else { toast('계약서를 보냈어요. 서명을 기다려요', 'o_mail'); refresh(); }
};
ACT.ctrSign = async () => { await api('/contract/sign', {}); CF = null; await refresh(); stampSeal(); };
function stampSeal() {
  const s = $('.seal2', STACK[STACK.length - 1].el); if (!s) return;
  s.classList.add('anim'); haptic([30, 20, 60]);
  setTimeout(() => { const p = rel(s); sparks(p.x, p.y, 18, ['#F25555', '#FFC21A']); confetti(40); }, 350);
}

/* ── 아이템 꾸미기 ── */
page('items', {
  load: () => api('/items'),
  render: (items) => {
    const av = items.filter((i) => i.kind !== 'title'), ti = items.filter((i) => i.kind === 'title');
    return {
      h: H('캐릭터 꾸미기'),
      b: `<div class="pad"><div class="center"><div style="width:150px;height:150px;margin:0 auto;border-radius:50%;background:radial-gradient(circle,#fff,var(--sky-l));display:grid;place-items:center;overflow:hidden">${I(ME.user.avatar, 'bob', 'width:92%;margin-top:18%')}</div>
        <div class="chip ye mt12">🏅 ${esc(ME.user.title)}</div><div class="cap mt8">Lv.${ME.level.level} · 레벨이 오르면 새 아이템이 열려요</div></div>
        <div class="h3 mt24">캐릭터</div><div class="g3 mt12 stg">${av.map((i) => `<button class="card tap center" style="padding:12px 6px;${i.equipped ? 'box-shadow:0 0 0 2.5px var(--sky)' : ''}${i.unlocked ? '' : ';opacity:.5'}" ${i.unlocked ? `data-act="equip" data-v="${i.id}"` : `data-act="lockedItem" data-v="${i.unlock_level}"`}>
          ${I(i.asset, '', 'width:70px;height:70px;object-fit:contain;margin:0 auto')}<b style="font-size:12px;display:block;margin-top:4px">${esc(i.name)}</b><span class="cap">${i.unlocked ? (i.equipped ? '착용 중' : '착용하기') : `🔒 Lv.${i.unlock_level}`}</span></button>`).join('')}</div>
        <div class="h3 mt24">칭호</div><div class="opts mt12 stg">${ti.map((i) => `<button class="opt ${i.equipped ? 'sel' : ''}" ${i.unlocked ? `data-act="equip" data-v="${i.id}"` : `data-act="lockedItem" data-v="${i.unlock_level}"`} style="${i.unlocked ? '' : 'opacity:.5'}">🏅 ${esc(i.name)}<span class="cap" style="margin-left:auto">${i.unlocked ? (i.equipped ? '사용 중' : '') : `🔒 Lv.${i.unlock_level}`}</span></button>`).join('')}</div></div>`,
    };
  },
});
ACT.equip = async (t) => { await api('/items/equip', { itemId: +t.dataset.v }); const p = rel(t); sparks(p.x, p.y, 14); await refresh(); };
ACT.lockedItem = (t) => { t.classList.add('shake'); setTimeout(() => t.classList.remove('shake'), 450); toast(`Lv.${t.dataset.v}이 되면 열려요!`, 'o_exp'); };

/* ── 더보기 (공통) ── */
function moreMenu() {
  const kid = isKid();
  const row = (img, t, attr, extra = '') => `<button class="mrow tap" style="width:100%" ${attr}>${I(img)}<span>${t}</span>${extra}<span class="chev">${SV.chev}</span></button>`;
  return `<div class="pad stg">
    <div class="card"><div class="lvc"><div class="ava">${I(ME.user.avatar)}<span class="lv">Lv.${ME.level.level}</span></div><div class="grow"><div class="cap">${kid ? '아이' : '보호자'} · ${esc(ME.user.title)}</div><div class="h2">${esc(ME.user.nickname)}</div>${kid ? `<div class="cap mt4">친구 코드 ${ME.user.friendCode}</div>` : ''}</div><button class="btn xs gray" data-act="editNick">수정</button></div></div>
    <div class="card mt12" style="padding:4px 16px">
      ${kid ? row('o_diary', '소비일기', 'data-go="diary"') : row('o_diary', '아이 소비일기', 'data-go="diary"')}
      ${row('o_notes', '용돈 계약서', 'data-go="contract"')}
      ${kid ? row('p_glass_smile', '캐릭터 꾸미기', 'data-go="items"') : ''}
      ${row('p_family', '가족 연결', 'data-go="family"', ME.pendingLinks ? `<span class="chip" style="background:var(--orange);color:#fff;margin-left:6px">${ME.pendingLinks}</span>` : '')}
      ${row('o_mail', '알림', 'data-go="noti"', ME.unread ? `<span class="chip" style="background:var(--orange);color:#fff;margin-left:6px">${ME.unread}</span>` : '')}
    </div>
    <div class="h3 mt24">체험 모드</div>
    <div class="card mt12" style="padding:4px 16px">
      ${row('p_hug', '다른 가족 입장으로 보기', 'data-act="switchRole"')}
      ${row('o_calendar', '시간 여행', 'data-act="timeSheet"')}
      ${row('o_report', '화면설계서 보기', 'data-act="openSpec"')}
      ${row('o_siren', '체험 처음부터 다시하기', 'data-act="resetDemo"')}
    </div>
    <div class="cap center mt24">핀구 체험판 · 모든 돈은 가상 핀머니예요</div></div>`;
}
ACT.editNick = () => {
  const ov = sheet(`<div class="h3">닉네임 바꾸기</div><input class="inp mt12" id="nn" maxlength="12" value="${esc(ME.user.nickname)}"><button class="btn mt16" id="nnok">저장</button>`);
  $('#nnok', ov).onclick = async () => { await api('/me', { nickname: $('#nn', ov).value }); closeSheet(); refresh(); toast('바꿨어요!', 'p_wave'); };
};
ACT.switchRole = () => {
  const others = ME.members.filter((m) => m.id !== ME.user.id);
  sheet(`<div class="h3">누구의 입장으로 볼까요?</div><div class="sub mt4">체험용으로 가족 구성원 화면을 바로 볼 수 있어요</div>
    <div class="opts mt16">${others.map((m) => `<button class="opt" data-act="switchTo" data-v="${m.id}">${I(m.avatar)}${esc(m.nickname)} <span class="cap">(${m.role === 'kid' ? '아이' : '보호자'}${m.is_bot ? ' · 체험용' : ''})</span></button>`).join('')}</div>`);
};
ACT.switchTo = async (t) => {
  closeSheet(true);
  const w = document.createElement('div'); w.className = 'cele'; w.innerHTML = `<div class="rays"></div><div class="box">${I('p_wave', 'hero')}<div class="big mt16">입장 바꾸는 중…</div></div>`;
  SCR.appendChild(w);
  setUid(t.dataset.v); await loadMe(); await sleep(700);
  w.remove(); go(isKid() ? 'k_home' : 'p_home', {}, 'root');
};
ACT.openSpec = () => window.open('/spec', '_blank');
ACT.resetDemo = async () => {
  if (!(await confirmBox('처음부터 다시 할까요?', '새 가족으로 체험을 다시 시작해요.<br>지금 데이터는 이 기기에서 연결이 끊겨요.', '다시 시작', 'p_sad'))) return;
  setUid(null); OB.role = null; OB.nick = ''; go('splash', {}, 'root');
};

/* ── 소비일기 (아이 작성 · 보호자 열람/리액션) ── */
const DQ = [['q1', '이번 주 가장 잘한 소비는?'], ['q2', '다음 주에는 어떻게 쓰고 싶어?']];
const MOODS = [['happy', '기뻤어', 'f_happy'], ['worried', '걱정됐어', 'f_worried'], ['proud', '뿌듯했어', 'f_proud'], ['meh', '그냥 그랬어', 'f_meh']];
const DF = { mood: null };
page('diary', {
  load: async () => {
    const kid = isKid() ? ME.user : curKid();
    return { kid, d: await api('/diary' + (isKid() ? '' : '?kid=' + kid.id)) };
  },
  render: ({ kid, d }) => {
    const kidMe = isKid();
    const total = d.items.reduce((a, b) => a + b.price, 0), need = d.items.filter((i) => i.need_want === 'need').reduce((a, b) => a + b.price, 0);
    const days = Array.from({ length: 7 }, (_, i) => { const x = new Date(d.weekStart + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + i); return x.toISOString().slice(0, 10); });
    const write = kidMe && !d.written;
    return {
      h: H(kidMe ? '소비일기' : `${esc(kid.nickname)}의 소비일기`),
      b: `<div class="pad stg">
        <div class="card"><div class="between"><b class="h3">${md(d.weekStart)} ~ ${md(d.weekEnd)}</b><span class="chip bl">${d.items.length}건</span></div>
          <div class="wk mt12">${days.map((x, i) => `<div class="${d.items.some((it) => it.game_date === x) ? 'has' : ''}" style="animation-delay:${i * 60}ms">${DOW[(i + 1) % 7]}</div>`).join('')}</div>
          <div class="mt16 between"><span class="sub">이번 주 쓴 돈</span><b style="font-size:22px">${amtCount(total)}원</b></div>
          ${total ? `<div class="hbar mt12"><i data-w="${need / total * 100}" style="background:var(--sky)"></i><i data-w="${(total - need) / total * 100}" style="background:var(--orange)"></i></div><div class="between cap mt8"><span>🙋 필요해 ${won(need)}원</span><span>😍 갖고 싶어 ${won(total - need)}원</span></div>` : ''}
          <div class="list mt8">${d.items.map((it) => `<div class="it">${`<div class="ico">${I(it.image)}</div>`}<div class="grow"><b style="font-size:14px">${esc(it.name)}</b><div class="cap">${md(it.game_date)} · ${it.need_want === 'need' ? '필요해' : '갖고 싶어'}</div></div><b>-${won(it.price)}</b></div>`).join('') || '<div class="cap center" style="padding:16px">이번 주에는 아직 쓴 돈이 없어요</div>'}</div></div>
        ${write ? `<div class="h3 mt24">이번 주 기분은?</div><div class="fish mt12">${MOODS.map(([k, l, im]) => `<button class="${DF.mood === k ? 'sel' : ''}" data-act="dMood" data-v="${k}">${I(im)}${l}</button>`).join('')}</div>
          ${DQ.map(([k, q]) => `<div class="qbox mt12"><div class="q">${q}</div><textarea id="${k}" rows="2" maxlength="300" placeholder="자유롭게 적어봐">${esc(DF[k] || '')}</textarea></div>`).join('')}` : ''}
        ${kidMe && d.written ? `<div class="mt16">${say('이번 주 일기는 다 썼어! ⏱ 시간 여행으로 다음 주로 가보자', 'p_book')}</div>` : ''}
        <div class="h3 mt24">지난 일기</div>${d.diaries.length ? d.diaries.map((x) => `<div class="card mt12"><div class="row">${I((MOODS.find((m) => m[0] === x.mood) || MOODS[3])[2], '', 'width:48px')}<div class="grow"><b>${md(x.period_start)} 주</b><div class="cap">${won(x.summary.total || 0)}원 · ${x.summary.count || 0}건</div></div></div>
          ${Object.entries(x.answers || {}).map(([k, v]) => `<div class="mt8" style="font-size:13.5px"><span class="cap">${(DQ.find((q) => q[0] === k) || [0, k])[1]}</span><div>${esc(v)}</div></div>`).join('')}
          ${(x.reactions || []).map((r) => `<div class="react"><span class="em">${r.emoji}</span><div><b>${esc(r.from)}</b><div>${esc(r.comment || '')}</div></div></div>`).join('')}
          ${!kidMe ? `<div class="emo mt12">${['❤️', '👍', '👏', '🤗'].map((e) => `<button data-act="dReact" data-id="${x.id}" data-v="${e}">${e}</button>`).join('')}</div>` : ''}</div>`).join('') : `<div class="cap mt8">아직 쓴 일기가 없어요</div>`}
      </div>`,
      f: write ? `<button class="btn shine" data-act="dSave">일기 저장하고 +40 EXP</button>` : '',
    };
  },
});
ACT.dMood = (t) => { DQ.forEach(([k]) => (DF[k] = $('#' + k)?.value)); DF.mood = t.dataset.v; refreshLocal(); };
ACT.dSave = async (t) => {
  DQ.forEach(([k]) => (DF[k] = $('#' + k)?.value || ''));
  if (!DF.mood) return toast('이번 주 기분을 골라줘!', 'f_worried');
  const r = await api('/diary', { mood: DF.mood, answers: { q1: DF.q1, q2: DF.q2 } });
  DF.mood = null; DF.q1 = DF.q2 = '';
  await gotExp(r.exp, t);
  await celebrate({ img: 'p_book', title: '소비일기 완성!', sub: '솔직하게 돌아본 너, 정말 멋져!', confettiN: 50 });
  refresh();
};
ACT.dReact = async (t) => {
  const comment = { '❤️': '솔직하게 써줘서 고마워!', '👍': '잘 하고 있어!', '👏': '대단해! 칭찬해', '🤗': '다음 주도 같이 계획해보자' }[t.dataset.v];
  await api(`/diary/${t.dataset.id}/react`, { emoji: t.dataset.v, comment });
  const p = rel(t); floatText(p.x, p.y, t.dataset.v); sparks(p.x, p.y);
  setTimeout(refresh, 500);
};
