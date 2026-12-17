/* ───────── 아이 화면: 홈 · 지갑 · 마켓 · 모으기 · 핀구탐정 · 퀴즈 · 더보기 ───────── */
let LAST_BAL = null;
const MISSIONS_KID = [['buy', '핀구 마켓에서 물건 사보기', 'market'], ['quiz', '금융 퀴즈 1개 풀기', 'k_quiz'], ['goal', '모으기 목표 만들기', 'k_moa'], ['contract', '용돈 계약서 쓰기', 'contract'], ['stock', '핀구탐정 사건 해결하기', 'k_stock'], ['time', '⏱ 시간 여행 해보기', null], ['diary', '소비일기 쓰기', 'diary']];
const QCOLORS = ['#348BFF', '#FF7A5A', '#BA67EC', '#52C17F', '#FFB020', '#F25555', '#2EB8B8', '#FF6FCF'];
const QIMG = { '저축과 목표': 'o_piggy', '돈의 역사': 'o_coins', '소비와 지출': 'o_basket', '투자와 주식': 'o_chart', '금융 사기': 'o_siren', '광고의 비밀': 'o_target', '신용과 빚': 'o_card', BONUS: 'o_star' };

function walletCard(acts) {
  const from = LAST_BAL ?? ME.balance; LAST_BAL = ME.balance;
  return `<div class="wallet" id="wal"><div class="lab">내 핀머니</div><div class="amt"><span data-count="${ME.balance}" data-from="${from}">${won(from)}</span><small>원</small></div>${I('o_coin', 'coin3d')}
    <div class="acts">${acts}</div></div>`;
}
function lvCard() {
  const L = ME.level, pct = L.next > L.cur ? (L.exp - L.cur) / (L.next - L.cur) * 100 : 100;
  return `<div class="card tap" data-go="items"><div class="lvc"><div class="ava">${I(ME.user.avatar)}<span class="lv">Lv.${L.level}</span></div>
    <div class="grow"><div class="cap">${esc(L.title || ME.user.title || '')}</div><div class="h3">${esc(ME.user.nickname)}</div>
    <div class="expbar mt8"><i data-w="${pct}"></i></div><div class="between cap mt4"><span>EXP ${won(L.exp)}</span><span>다음 레벨까지 ${won(Math.max(0, L.next - L.exp))}</span></div></div></div></div>`;
}

page('k_home', {
  tab: 'k_home',
  load: () => Promise.all([api('/quiz'), api('/goals'), api('/contract')]),
  render: ([quiz, goals, ct]) => {
    const todo = quiz.filter((q) => !q.correct);
    const act = goals.filter((g) => g.status === 'active');
    const done = MISSIONS_KID.filter(([k]) => ME.missions.includes(k)).length;
    return {
      h: topbar(),
      b: `<div class="pad stg">
        ${walletCard(`<button data-go="market">🛒 마켓</button><button data-act="allowReq">🙏 용돈 요청</button><button data-go="k_wallet">📒 내역</button>`)}
        <div class="mt12">${lvCard()}</div>
        ${ct?.status === 'sent' ? `<div class="noti mt12" data-go="contract"><span class="nn">${I('o_notes')}</span><div class="grow"><b>보호자가 용돈 계약서를 보냈어요</b><div class="cap">확인하고 서명해 주세요</div></div>${SV.chev}</div>` : ''}
        <div class="between mt24"><b class="h3">오늘의 퀴즈</b><button class="cap" data-tab="k_quiz">전체 보기 ›</button></div>
        <div class="hdeck mt8">${(todo.length ? todo : quiz).map((q, i) => `<button class="hq tap ${q.correct ? 'done' : ''}" style="background:${QCOLORS[(q.tile - 1) % 8]};animation-delay:${i * 70}ms" data-go="quiz" data-p='${P({ id: q.id })}'>
          <span class="ch">${esc(q.category)}</span>${I(QIMG[q.category] || 'o_q')}<div class="tt">${q.kind === 'ox' ? 'OX 퀴즈' : q.kind === 'essay' ? '나의 생각' : '골라봐!'}</div><div class="dd">${esc(q.question)}</div></button>`).join('')}</div>
        <div class="between mt16"><b class="h3">모으기</b><button class="cap" data-tab="k_moa">전체 ›</button></div>
        ${act.length ? act.slice(0, 2).map((g) => goalRow(g)).join('') : `<button class="card tap mt12 row" style="width:100%" data-go="goal_new">${I('o_piggycoin', '', 'width:48px')}<div class="grow" style="text-align:left"><b>갖고 싶은 게 있어?</b><div class="cap">목표를 정하고 돈을 모아봐</div></div>${SV.chev}</button>`}
        <div class="card mt24"><div class="between"><b class="h3">체험 미션</b><span class="chip ye">${done}/${MISSIONS_KID.length}</span></div>${bar(done / MISSIONS_KID.length * 100, 'var(--green)', 'mt12')}
          <div class="mt8">${MISSIONS_KID.map(([k, t, to]) => `<div class="mis ${ME.missions.includes(k) ? 'on' : ''}" ${to ? (to.startsWith('k_') ? `data-tab="${to}"` : `data-go="${to}"`) : 'data-act="timeSheet"'}><i class="ck">${SV.check}</i><span>${t}</span>${ME.missions.includes(k) ? '' : '<b class="go">하러 가기 ›</b>'}</div>`).join('')}</div></div>
        <div class="g2 mt12"><button class="card tap center" data-go="diary">${I('o_diary', '', 'width:50px;margin:0 auto')}<b class="mt8" style="display:block">소비일기</b></button><button class="card tap center" data-go="contract">${I('o_notes', '', 'width:50px;margin:0 auto')}<b class="mt8" style="display:block">용돈 계약서</b></button></div>
      </div>`,
    };
  },
});
const goalRow = (g) => {
  const pct = Math.min(100, (g.saved + g.help_amount) / g.target * 100);
  const unread = (g.cheers || []).filter((c) => !c.read).length;
  return `<div class="gcard tap mt12" data-go="${isKid() ? 'goal' : 'p_goal'}" data-p='${P({ id: g.id })}'><div class="minijar"><i data-h="${pct}"></i>${I(g.icon || 'o_box')}</div>
    <div class="info"><div class="row"><span class="st ${g.status}">${statusLabel[g.status]}</span>${g.status === 'active' ? `<span class="cap">D-${Math.max(0, dday(g.end_date, ME.family.gameDate))}</span>` : ''}${unread ? `<span class="chip" style="height:20px;background:#FFE8F8;color:#D63AB0">💌 ${unread}</span>` : ''}</div>
    <div class="nm mt4">${esc(g.name)}</div>${bar(pct, '', 'mt8')}<div class="between cap mt4"><span>${won(g.saved + g.help_amount)}원</span><span>${won(g.target)}원</span></div></div></div>`;
};
ACT.allowReq = async () => {
  const amount = await numpadSheet({ title: '얼마가 필요해?', sub: '보호자에게 용돈을 요청해요', max: 100000, quick: [1000, 3000, 5000], ok: '다음', img: 'p_think' });
  if (!amount) return;
  const reasons = ['친구 생일 선물', '준비물 사기', '간식비가 부족해요', '모으기에 보태고 싶어요'];
  const ov = sheet(`<div class="h3">왜 필요한지 알려줘</div><div class="opts mt12">${reasons.map((r) => `<button class="opt" data-r="${r}">${r}</button>`).join('')}</div>`);
  const reason = await new Promise((res) => ov.addEventListener('click', (e) => { const b = e.target.closest('[data-r]'); if (b) res(b.dataset.r); }));
  closeSheet(true);
  const r = await api('/allowance/request', { amount, reason });
  if (r.auto) {
    const w = $('#wal');
    await coinFly({ x: SCR.clientWidth / 2, y: -20 }, w, 10);
    toast(`${r.from}가 바로 보내줬어요!`, 'p_heart');
    await refresh(true); $('#wal')?.classList.add('bump');
  } else toast('요청을 보냈어요. 보호자가 확인하면 들어와요', 'o_mail');
};

/* ── 지갑 내역 ── */
const TX_IMG = { start_bonus: 'o_moneybag', allowance_in: 'o_money', allowance_out: 'o_money', purchase: 'o_basket', goal_deposit: 'o_piggycoin', goal_refund: 'o_piggy', goal_help: 'o_piggy', goal_help_refund: 'o_piggy', goal_purchase: 'o_box', stock_buy: 'o_chart', stock_sell: 'o_coinup', link_bonus: 'p_family' };
page('k_wallet', {
  load: (p) => api('/tx' + (p.user ? '?user=' + p.user : '')),
  render: (rows, p) => {
    let last = '';
    const inc = rows.filter((r) => r.amount > 0).reduce((a, b) => a + b.amount, 0), out = rows.filter((r) => r.amount < 0).reduce((a, b) => a - b.amount, 0);
    return {
      h: H(p.user ? '용돈 내역' : '내 지갑'),
      b: `<div class="pad"><div class="g2 stg"><div class="card"><div class="cap">들어온 돈</div><b class="blue" style="font-size:20px">+${amtCount(inc)}</b></div><div class="card"><div class="cap">나간 돈</div><b style="font-size:20px">${out ? "-" : ""}${amtCount(out)}</b></div></div>
        <div class="stg">${rows.map((t) => {
          const d = t.game_date !== last ? `<div class="txd">${md(t.game_date)} ${dw(t.game_date)}요일</div>` : ''; last = t.game_date;
          return `${d}<div class="txi"><div class="ico">${I(t.image || TX_IMG[t.type] || 'o_coin')}</div><div class="grow" style="min-width:0"><b style="font-size:14.5px">${esc(t.memo || t.type)}</b><div class="cap">${t.cp_call || t.cp_name ? esc(t.cp_call || t.cp_name) + ' · ' : ''}${t.category || ''}</div></div>
            <div class="a ${t.amount > 0 ? 'p' : ''}">${t.amount > 0 ? '+' : ''}${won(t.amount)}<small>잔액 ${won(t.balance_after)}</small></div></div>`;
        }).join('') || empty('아직 내역이 없어요')}</div></div>`,
    };
  },
});

/* ── 핀구 마켓 ── */
let MK_CAT = '전체';
page('market', {
  load: () => api('/products'),
  render: (ps) => {
    const list = ps.filter((p) => !p.is_goal), cats = ['전체', ...new Set(list.map((p) => p.category))];
    return {
      h: H('핀구 마켓', { r: `<span class="chip bl" id="mkbal">💰 ${won(ME.balance)}</span>` }),
      b: `<div class="pad">${say('사기 전에 <b>꼭 필요한지</b>, <b>갖고 싶은 건지</b> 생각해보자!', 'p_flower_basket')}
        <div class="chips scroll mt16">${cats.map((c) => `<button class="chip ${MK_CAT === c ? 'sel' : ''}" data-act="mkCat" data-v="${c}">${c}</button>`).join('')}</div>
        <div class="mk mt12 stg">${list.filter((p) => MK_CAT === '전체' || p.category === MK_CAT).map((p) => `<button class="tap" data-act="mkPick" data-v="${p.id}" data-n="${esc(p.name)}" data-pr="${p.price}" data-im="${p.image}">${I(p.image)}<span class="nm">${esc(p.name)}</span><span class="pr ${p.price > ME.balance ? 'no' : ''}">${won(p.price)}원</span></button>`).join('')}</div></div>`,
    };
  },
});
ACT.mkCat = (t) => { MK_CAT = t.dataset.v; refreshLocal(); };
ACT.mkPick = (t) => {
  const { v, n, pr, im } = t.dataset;
  let nw = null;
  const ov = sheet(`<div class="center">${I(im, 'pop', 'width:110px;margin:0 auto')}<div class="h2 mt8">${n}</div><div class="h3 blue mt4">${won(+pr)}원</div>
    <div class="sub mt12">이 물건은 나에게…</div></div>
    <div class="nw mt12"><button data-nw="need"><span class="e">🙋</span>꼭 필요해</button><button class="w" data-nw="want"><span class="e">😍</span>갖고 싶어</button></div>
    <div class="cap center mt12">살 후 잔액 <b>${won(ME.balance - pr)}원</b></div>
    <button class="btn mt16" id="buyok" disabled>${+pr > ME.balance ? '핀머니가 부족해요' : '살게요'}</button>`);
  ov.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-nw]');
    if (b) { nw = b.dataset.nw; $$('[data-nw]', ov).forEach((x) => x.classList.toggle('sel', x === b)); $('#buyok', ov).disabled = +pr > ME.balance; haptic(); }
    if (e.target.closest('#buyok') && nw) {
      $('#buyok', ov).disabled = true;
      try {
        const r = await api('/buy', { productId: +v, needWant: nw });
        const img = $('.pop', ov), from = rel(img);
        closeSheet();
        const fly = document.createElement('img'); fly.src = A(im); fly.style.cssText = `position:absolute;width:90px;left:${from.x - 45}px;top:${from.y - 45}px;z-index:130`;
        fxLayer().appendChild(fly);
        fly.animate([{ transform: 'scale(1)' }, { transform: 'translateY(-40px) scale(1.2) rotate(-10deg)', offset: .3 }, { transform: `translate(${SCR.clientWidth - from.x - 60}px,${-from.y + 40}px) scale(.15)`, opacity: .3 }], { duration: 800, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }).onfinish = () => fly.remove();
        floatText(from.x, from.y, `-${won(+pr)}원`, 'var(--orange)');
        ME.balance = r.balance; const mb = $('#mkbal'); if (mb) { mb.textContent = `💰 ${won(r.balance)}`; mb.classList.add('bump'); }
        await sleep(500);
        toast(nw === 'need' ? '필요한 걸 잘 샀어요!' : '갖고 싶던 걸 샀네! 소비일기에 기록돼요', 'e_smile');
        await refresh(true);
      } catch (err) { $('#buyok', ov).disabled = false; throw err; }
    }
  });
};

/* ── 모으기 ── */
page('k_moa', {
  tab: 'k_moa',
  load: () => api('/goals'),
  render: (gs) => {
    const act = gs.filter((g) => ['active', 'requested', 'success'].includes(g.status)), past = gs.filter((g) => !act.includes(g));
    const total = gs.filter((g) => g.status === 'active').reduce((a, g) => a + g.saved + g.help_amount, 0);
    return {
      h: topbar('모으기'),
      b: `<div class="pad stg"><div class="card row" style="background:linear-gradient(135deg,#E6F0FF,#F3E8FF)">${I('o_piggycoin', 'bob', 'width:70px')}<div class="grow"><div class="cap">지금 모으는 돈</div><div class="h2">${amtCount(total)}원</div></div></div>
        ${act.map(goalRow).join('') || `<div class="mt16">${empty('아직 모으기가 없어요.<br>갖고 싶은 걸 정해볼까?', 'p_coinpig')}</div>`}
        <button class="btn shine mt16" data-go="goal_new" ${gs.filter((g) => ['active', 'requested'].includes(g.status)).length >= 3 ? 'disabled' : ''}>＋ 새 모으기 만들기</button>
        ${past.length ? `<div class="h3 mt24">지난 모으기</div>${past.map(goalRow).join('')}` : ''}</div>`,
    };
  },
});
const GF = {};
page('goal_new', {
  load: () => api('/products'),
  render: (ps) => {
    const gp = ps.filter((p) => p.is_goal);
    if (!GF.init) Object.assign(GF, { init: 1, pid: gp[0].id, name: gp[0].name, target: gp[0].price, icon: gp[0].image, cat: gp[0].category, days: 30, help: 0 });
    const opts = [...gp.map((p) => ({ id: p.id, name: p.name, price: p.price, image: p.image, category: p.category })), { id: 0, name: '직접 정하기', price: 20000, image: 'o_box', category: '기타' }];
    return {
      h: H('새 모으기'),
      b: `<div class="pad stg"><div class="h2">무엇을 모아볼까?</div>
        <div class="cats mt16">${opts.map((o) => `<button class="${GF.pid === o.id ? 'sel' : ''}" data-act="gfPick" data-p='${P(o)}'>${I(o.image)}${esc(o.name.length > 6 ? o.name.slice(0, 6) + '…' : o.name)}</button>`).join('')}</div>
        <div class="card mt16 center">${I(GF.icon, 'pop', 'width:90px;margin:0 auto')}<input class="inp mt12 center" id="gfn" maxlength="30" value="${esc(GF.name)}" style="font-weight:800"></div>
        <div class="card mt12 tap" data-act="gfAmt" data-k="target"><div class="cap">목표 금액</div><div class="between mt4"><b style="font-size:24px">${won(GF.target)}원</b><span class="chip bl">변경</span></div></div>
        <div class="cap mt16" style="font-weight:700">기간</div><div class="seg mt8">${[7, 14, 30, 60].map((d) => `<button class="${GF.days === d ? 'on' : ''}" data-act="gfDays" data-v="${d}">${d}일</button>`).join('')}</div>
        <div class="card mt12 tap" data-act="gfAmt" data-k="help"><div class="cap">보호자에게 지원 요청 (최대 절반)</div><div class="between mt4"><b style="font-size:20px">${won(GF.help)}원</b><span class="chip bl">변경</span></div></div>
        <div class="mt16">${say(`하루에 <b>${won(Math.ceil(Math.max(0, GF.target - GF.help) / GF.days))}원</b>씩 모으면 ${GF.days}일 뒤에 성공!`, 'p_coin_run')}</div></div>`,
      f: `<button class="btn shine" data-act="gfSave">보호자에게 승인 요청</button>`,
    };
  },
});
const gfKeep = () => { const n = $('#gfn'); if (n) GF.name = n.value; };
ACT.gfPick = (t) => { const o = JSON.parse(t.dataset.p); Object.assign(GF, { pid: o.id, name: o.id ? o.name : '', target: o.price, icon: o.image, cat: o.category, help: 0 }); refreshLocal(); };
ACT.gfDays = (t) => { gfKeep(); GF.days = +t.dataset.v; refreshLocal(); };
ACT.gfAmt = async (t) => {
  gfKeep();
  const help = t.dataset.k === 'help';
  const v = await numpadSheet({ title: help ? '지원 요청 금액' : '목표 금액', max: help ? Math.floor(GF.target / 2) : 2000000, quick: help ? [1000, 5000, 10000] : [10000, 50000, 100000], initial: help ? GF.help : GF.target });
  if (!v && !help) return;
  if (help) GF.help = v; else { GF.target = Math.max(1000, v); GF.help = Math.min(GF.help, Math.floor(GF.target / 2)); }
  refreshLocal();
};
ACT.gfSave = async (t) => {
  gfKeep();
  if (!GF.name.trim()) return toast('목표 이름을 써줘!', 'e_sweat');
  t.disabled = true;
  const r = await api('/goals', { name: GF.name, target: GF.target, days: GF.days, help: GF.help, productId: GF.pid || null, category: GF.cat, icon: GF.icon }).finally(() => (t.disabled = false));
  Object.keys(GF).forEach((k) => delete GF[k]);
  if (r.autoApprovedBy) await celebrate({ img: 'p_cheer', title: '모으기 시작!', sub: `${esc(r.autoApprovedBy)}가 바로 승인했어요${r.help_amount ? `<br>지원금 <b>${won(r.help_amount)}원</b>이 들어왔어요` : ''}` });
  else toast('승인 요청을 보냈어요!', 'o_mail');
  back();
};
page('goal', {
  load: async (p) => { const gs = await api('/goals'); const g = gs.find((x) => x.id === p.id); if (!g) throw new Error('모으기를 찾을 수 없어요'); return g; },
  render: (g) => {
    const pct = Math.min(100, (g.saved + g.help_amount) / g.target * 100), left = g.target - g.saved - g.help_amount;
    const cheers = g.cheers || [];
    const foot = {
      active: `<div class="btns"><button class="btn gray" data-act="gAbandon" data-v="${g.id}">그만두기</button><button class="btn shine" data-act="gDeposit" data-v="${g.id}" data-left="${left}">돈 넣기</button></div>`,
      success: `<button class="btn shine green" data-act="gBuy" data-v="${g.id}">🎁 모은 돈으로 사기</button>`,
      requested: `<button class="btn gray" data-act="gAbandon" data-v="${g.id}">요청 취소</button>`,
    }[g.status] || (!g.reflected && ['fail', 'purchased'].includes(g.status) ? `<button class="btn" data-act="gReflect" data-v="${g.id}">돌아보기 쓰고 +30 EXP</button>` : '');
    return {
      h: H(esc(g.name)),
      b: `<div class="pad stg"><div class="center mt20"><span class="st ${g.status}">${statusLabel[g.status]}</span></div>
        <div class="mt32">${jar(pct)}</div>
        <div class="center mt12"><b style="font-size:26px">${amtCount(g.saved + g.help_amount)}</b><span class="sub"> / ${won(g.target)}원</span></div>
        <div class="card mt16"><div class="kv"><span>내가 모은 돈</span><b>${won(g.saved)}원</b></div><div class="kv"><span>보호자 지원</span><b>${won(g.help_amount)}원</b></div>
          <div class="kv"><span>남은 금액</span><b class="blue">${won(Math.max(0, left))}원</b></div><div class="kv"><span>기간</span><b>${md(g.start_date)} ~ ${md(g.end_date)}${g.status === 'active' ? ` (D-${Math.max(0, dday(g.end_date, ME.family.gameDate))})` : ''}</b></div></div>
        ${g.status === 'rejected' ? `<div class="mt12">${say(`<b>${esc(g.reject_reason || '')}</b><br>${esc(g.reject_message || '')}`, 'p_sad')}</div>` : ''}
        ${cheers.length ? `<div class="h3 mt24">응원 카드 ${cheers.length}</div><div class="g2 mt12">${cheers.map((c) => `<div class="flip ${c.read ? 'on' : ''}" style="height:170px" data-act="gCheer" data-g="${g.id}"><div class="in">
          <div class="fc stk" style="background:linear-gradient(135deg,#FFA6FF,#BA67EC)">💌 ${esc(c.from)}의\n응원 카드${I(c.sticker || 'p_cheer')}</div><div class="fc bk2" style="font-size:13.5px;padding:14px">${esc(c.message)}</div></div></div>`).join('')}</div>` : ''}</div>`,
      f: foot,
    };
  },
});
ACT.gDeposit = async (t) => {
  const left = +t.dataset.left;
  const v = await numpadSheet({ title: '얼마를 넣을까?', sub: `지갑 ${won(ME.balance)}원 · 남은 목표 ${won(left)}원`, max: Math.min(ME.balance, left), quick: [500, 1000, 5000], ok: '저금통에 넣기', img: 'o_piggycoin' });
  if (!v) return;
  const r = await api(`/goals/${t.dataset.v}/deposit`, { amount: v });
  await coinFly(t, $('.jar', STACK[STACK.length - 1].el), Math.min(14, 4 + Math.round(v / 2000)));
  await refresh(true);
  if (r.success) await celebrate({ img: 'p_coinpig', title: '모으기 성공!', sub: '목표 금액을 다 모았어요! 이제 살 수 있어요', btn: '야호!' });
  else gotExp(r.exp, $('.jar', STACK[STACK.length - 1].el));
};
ACT.gAbandon = async (t) => {
  if (!(await confirmBox('정말 그만둘까요?', '모은 돈은 지갑으로, 지원금은 보호자에게 돌아가요', '그만두기', 'p_sad'))) return;
  await api(`/goals/${t.dataset.v}/abandon`, {}); toast('모은 돈을 돌려받았어요', 'o_piggy'); back();
};
ACT.gBuy = async (t) => {
  await api(`/goals/${t.dataset.v}/buy`, {});
  await celebrate({ img: 'p_party', title: '드디어 샀다!', sub: '꾹 참고 모은 돈이라 더 값지지?' });
  await refresh(); ACT.gReflect(t);
};
ACT.gCheer = async (t) => {
  t.classList.toggle('on');
  if (t.classList.contains('on')) { const p = rel(t); sparks(p.x, p.y, 12, ['#FFA6FF', '#BA67EC', '#FFF061']); api(`/goals/${t.dataset.g}/cheers/read`, {}).catch(() => {}); }
};
ACT.gReflect = (t) => {
  let mood = null;
  const ov = sheet(`<div class="h3 center">모으기를 돌아보자</div><div class="fish mt16">${MOODS.map(([k, l, im]) => `<button data-m="${k}">${I(im)}${l}</button>`).join('')}</div>
    <div class="qbox mt12"><div class="q">모으면서 가장 힘들었던 점은?</div><textarea id="rq1" rows="2" maxlength="200"></textarea></div>
    <div class="qbox mt8"><div class="q">다음엔 어떻게 해볼까?</div><textarea id="rq2" rows="2" maxlength="200"></textarea></div><button class="btn mt16" id="rok">저장하기</button>`);
  ov.addEventListener('click', async (e) => {
    const m = e.target.closest('[data-m]');
    if (m) { mood = m.dataset.m; $$('[data-m]', ov).forEach((x) => x.classList.toggle('sel', x === m)); }
    if (e.target.closest('#rok')) {
      if (!mood) return toast('기분을 골라줘!', 'f_worried');
      const r = await api(`/goals/${t.dataset.v}/reflect`, { mood, answers: { hard: $('#rq1', ov).value, next: $('#rq2', ov).value } });
      closeSheet(); gotExp(r.exp); refresh(true);
    }
  });
};

/* ── 핀구탐정 (주식) ── */
page('k_stock', {
  tab: 'k_stock', dark: true,
  load: () => api('/stock'),
  render: (s) => {
    const val = s.holdings.reduce((a, h) => a + h.price * h.qty, 0);
    return {
      h: `<div class="topbar" style="color:#fff">${I('p_det_mag', '', 'width:34px')}<span class="brand" style="color:#fff">핀구탐정</span><span class="sp"></span><span class="datechip" data-act="timeSheet"><i>⏱</i><i>${md(s.gameDate)} (${dw(s.gameDate)})</i></span></div>`,
      b: `<div class="pad stg"><div class="dkcard row">${I('p_det', 'bob', 'width:76px')}<div class="grow"><div class="cap">사건 속 단서로 주가를 추리해!</div><div class="h3 mt4">탐정 지갑 ${won(s.balance)}원</div><div class="cap mt4">보유 주식 가치 ${won(val)}원</div></div></div>
        ${s.cases.map((c, i) => {
          const n = c.note, lock = i > 0 && !s.cases[i - 1].note;
          const st = !n ? (lock ? '🔒 이전 사건을 먼저 풀어요' : '수사 시작 전') : n.success === null ? `⏳ ${md(n.result_on)} 결과 발표` : n.success ? '🎉 추리 성공' : '😢 추리 실패';
          return `<div class="case tap mt16 ${lock ? 'lockd' : ''}" style="background-image:url(${A(i % 2 ? 'bg_case' : 'bg_det_room')})" ${lock ? '' : `data-go="case" data-p='${P({ id: c.id })}'`}>
            ${n ? `<span class="seal">${n.success === null ? '결과 대기' : n.success ? 'SOLVED' : 'FAILED'}</span>` : ''}<div class="ct"><span class="chip wh">CASE #${c.seq}</span><b>${esc(c.title)}</b><div class="cap" style="color:#D8DEF5">${st}</div></div></div>`;
        }).join('')}
        <div class="h3 mt24">내 주식</div>${s.holdings.length ? s.holdings.map((h) => {
          const pf = (h.price - h.avgPrice) * h.qty, pct = (h.price / h.avgPrice - 1) * 100;
          return `<div class="dkcard row mt12">${I(h.image, '', 'width:50px')}<div class="grow"><b>${esc(h.name)}</b><div class="cap">${h.qty}주 · 평균 ${won(h.avgPrice)}원</div></div>
            <div style="text-align:right"><b style="color:${pf > 0 ? '#FF5A5A' : pf < 0 ? '#4D8DFF' : '#fff'}">${pf > 0 ? '▲' : pf < 0 ? '▼' : ''} ${pct.toFixed(1)}%</b><div class="cap">${won(h.price * h.qty)}원</div>
            <button class="btn xs mt4" data-act="sell" data-v="${h.companyId}" data-n="${esc(h.name)}">팔기</button></div></div>`;
        }).join('') : `<div class="cap mt8">사건을 해결하면 주식을 살 수 있어요</div>`}</div>`,
    };
  },
});
ACT.sell = async (t) => {
  if (!(await confirmBox(`${t.dataset.n} 주식을 모두 팔까요?`, '지금 가격으로 팔고 핀머니로 받아요', '팔기', 'p_chart'))) return;
  const r = await api('/stock/sell', { companyId: +t.dataset.v });
  const p = rel(t); floatText(p.x, p.y, `${r.profit >= 0 ? '+' : ''}${won(r.profit)}원`, r.profit >= 0 ? '#FF5A5A' : '#4D8DFF');
  await coinFly(t, { x: SCR.clientWidth / 2, y: 60 }, 8);
  if (r.profit > 0) confetti(40);
  toast(`${won(r.total)}원을 받았어요`, 'o_coinup'); refresh(true);
};
const CS = {};
page('case', {
  dark: true,
  load: async (p) => { const s = await api('/stock'); return { c: s.cases.find((x) => x.id === p.id), s }; },
  render: ({ c, s }) => {
    const st = CS[c.id] || (CS[c.id] = { step: 0, flip: {}, solved: {}, co: null, pred: null, qty: 1 });
    if (c.note) return caseResult(c, s);
    const steps = ['사건 개요', '단서 수집', '회사 조사', '추리 제출'];
    const head = `<div class="stepper">${steps.map((x, i) => `${i ? `<b class="${i <= st.step ? 'on' : ''}"></b>` : ''}<i class="${i <= st.step ? 'on' : ''}">${i + 1}</i>`).join('')}</div>`;
    let b = '', f = '';
    if (st.step === 0) {
      b = `<div class="tape"></div><div class="pad mt20"><div class="paper"><div class="cap">📰 핀구 일보 · ${md(s.gameDate)}</div><div class="h2 mt8" style="color:var(--dark)">${esc(c.title)}</div><p class="typew mt12" style="font-size:15px;line-height:1.7;text-align:left">${esc(c.news)}</p></div>
        <div class="mt20" style="position:relative">${say('수상한데…? 단서를 모아서 어떤 회사 주가가 오를지 추리해보자!', 'p_det_mag')}</div></div>`;
      f = `<button class="btn shine" data-act="csNext" data-v="${c.id}">수사 시작 🔍</button>`;
    } else if (st.step === 1) {
      const all = c.clues.every((k) => st.solved[k.key]);
      b = `<div class="pad"><div class="sub">카드를 눌러 단서를 뒤집고, 퀴즈를 풀어 단서를 얻어요</div>${c.clues.map((k) => `<div class="clue3d mt16 ${st.flip[k.key] ? 'on' : ''}" data-act="csFlip" data-c="${c.id}" data-k="${k.key}"><div class="in">
        <div class="f">${I('o_q')}단서 카드 #${c.clues.indexOf(k) + 1}<div class="cap mt4">눌러서 뒤집기</div></div>
        <div class="b">${I(k.image)}<b class="h3">${esc(k.title)}</b><div class="sub mt4" style="color:var(--g700)">${esc(k.body)}</div>
          ${st.solved[k.key] ? '<span class="chip mt8" style="background:#E5F7EC;color:var(--green)">✔ 단서 획득</span>' : `<button class="btn xs mt8" data-act="csQuiz" data-c="${c.id}" data-k="${k.key}">퀴즈 풀고 단서 얻기</button>`}</div></div></div>`).join('')}</div>`;
      f = `<button class="btn ${all ? 'shine' : ''}" ${all ? '' : 'disabled'} data-act="csNext" data-v="${c.id}">${all ? '회사 조사하러 가기' : `단서 ${Object.keys(st.solved).length}/${c.clues.length}`}</button>`;
    } else if (st.step === 2) {
      const co = c.companies.find((x) => x.id === st.co);
      b = `<div class="pad"><div class="sub">사건과 관련된 회사예요. 어느 회사를 조사할까?</div>
        <div class="cpick mt12">${c.companies.map((x) => `<button class="${st.co === x.id ? 'sel' : ''}" data-act="csCo" data-c="${c.id}" data-v="${x.id}">${I(x.image)}${esc(x.name)}<span class="cap">${won(x.price)}원</span></button>`).join('')}</div>
        ${co ? `<div class="ccard mt16" style="animation:pop .4s">${I(co.image)}<div class="h2">${esc(co.name)}</div><div class="def">${esc(co.info.desc)}</div>
          <div class="g3 mt12"><div class="metric"><b style="background:#348BFF">${esc(co.info.sector[0])}</b>업종<br>${esc(co.info.sector)}</div><div class="metric"><b style="background:#52C17F">${esc(co.info.fin)}</b>재무 건강</div><div class="metric"><b style="background:#FF7A5A">${co.info.grow === '높음' ? '↑' : '→'}</b>성장성<br>${esc(co.info.grow)}</div></div>
          <div class="cap mt12">3개월 평균 ${won(co.info.avg3m)}원 → 지금 ${won(co.price)}원</div></div>` : ''}</div>`;
      f = `<button class="btn" ${co ? '' : 'disabled'} data-act="csNext" data-v="${c.id}">이 회사로 추리하기</button>`;
    } else {
      const co = c.companies.find((x) => x.id === st.co);
      b = `<div class="pad"><div class="dkcard row">${I(co.image, '', 'width:56px')}<div class="grow"><b>${esc(co.name)}</b><div class="cap">1주 ${won(co.price)}원</div></div></div>
        <div class="h3 mt20">내일 주가는?</div><div class="updown mt12"><button class="u ${st.pred === 'up' ? 'sel' : ''}" data-act="csPred" data-c="${c.id}" data-v="up">▲ 오른다</button><button class="d ${st.pred === 'down' ? 'sel' : ''}" data-act="csPred" data-c="${c.id}" data-v="down">▼ 내린다</button></div>
        <div class="h3 mt20">몇 주 살까?</div><div class="dkcard mt12"><div class="qty"><button data-act="csQty" data-c="${c.id}" data-v="-1">−</button><span>${st.qty}주</span><button data-act="csQty" data-c="${c.id}" data-v="1">＋</button></div>
          <div class="cap center mt8">총 ${won(co.price * st.qty)}원 · 지갑 ${won(s.balance)}원</div></div>
        <div class="h3 mt20">추리 이유</div><textarea class="dkinp mt12" id="csr" maxlength="200" placeholder="단서를 바탕으로 이유를 적어봐">${esc(st.reason || '')}</textarea></div>`;
      f = `<button class="btn shine" ${st.pred && co.price * st.qty <= s.balance ? '' : 'disabled'} data-act="csSubmit" data-v="${c.id}">추리 제출하고 주식 사기</button>`;
    }
    return { h: H(`CASE #${c.seq}`, { st: 'color:#fff' }) + head, b, f };
  },
});
function caseResult(c, s) {
  const n = c.note, co = c.companies.find((x) => x.id === n.company_id);
  if (n.success === null) {
    return {
      h: H(`CASE #${c.seq}`, { st: 'color:#fff' }),
      b: `<div class="pad center stg" style="padding-top:30px">${I('p_sleep', 'bob', 'width:170px;margin:0 auto')}<div class="h2 mt16">결과를 기다리는 중…</div>
        <div class="sub mt8">${esc(co.name)} 주가가 <b style="color:${n.prediction === 'up' ? '#FF5A5A' : '#4D8DFF'}">${n.prediction === 'up' ? '오른다' : '내린다'}</b>고 추리했어요<br>결과는 <b>${md(n.result_on)}</b>에 나와요</div>
        <div class="dkcard mt24">${say('⏱ 시간 여행으로 하루를 넘겨봐!', 'p_det_mag', 'color:var(--g900)')}</div></div>`,
      f: `<button class="btn shine" data-act="timeSheet">⏱ 시간 여행 하기</button>`,
    };
  }
  const pct = +n.result_pct, up = pct >= 0, to = Math.round(co.price * (1 + pct / 100));
  const pts = [co.price, co.price * (1 + pct * .15 / 100), co.price * (1 - pct * .1 / 100), co.price * (1 + pct * .5 / 100), co.price * (1 + pct * .4 / 100), to];
  const mn = Math.min(...pts), mx = Math.max(...pts), y = (v) => 110 - (v - mn) / (mx - mn || 1) * 90;
  const d = pts.map((v, i) => `${i ? 'L' : 'M'}${i * 60} ${y(v).toFixed(1)}`).join(' ');
  return {
    h: H(`CASE #${c.seq}`, { st: 'color:#fff' }),
    b: `<div class="pad center stg"><div class="cap mt8">${esc(c.title)}</div>${I(n.success ? 'p_cheer' : 'p_sad', 'pop', 'width:130px;margin:10px auto 0')}
      <div class="h2 mt8">${n.success ? '추리 성공! 🎉' : '아쉽게 빗나갔어 😢'}</div>
      <div class="dkcard mt16"><div class="row">${I(co.image, '', 'width:40px')}<b class="grow" style="text-align:left">${esc(co.name)}</b><span class="cap">${won(co.price)} → ${won(to)}원</span></div>
        <div class="ticker ${up ? 'up' : 'down'} mt8">${up ? '▲' : '▼'} <span data-count="${Math.abs(pct)}">0</span>%</div>
        <svg class="chart mt8" viewBox="-5 0 310 120" width="100%" height="120"><path class="ar" d="${d} L300 120 L0 120Z" fill="${up ? 'rgba(255,90,90,.15)' : 'rgba(77,141,255,.15)'}"/><path class="ln" d="${d}" fill="none" stroke="${up ? '#FF5A5A' : '#4D8DFF'}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
      <div class="dkcard mt12" style="text-align:left"><div class="cap">나의 추리</div><div class="mt4">${n.prediction === 'up' ? '▲ 오른다' : '▼ 내린다'} · ${esc(n.reason || '이유 없음')}</div></div>
      ${c.bonus_quiz ? `<div class="dkcard mt12" style="text-align:left"><div class="cap">🔎 탐정 노트</div><div class="mt4" style="font-size:14px;line-height:1.6">${up ? '사람들이 많이 찾는 물건을 만드는 회사는 주가가 오르기 쉬워요.' : '찾는 사람이 줄어들면 주가도 내려가기 쉬워요.'} 수요와 공급이 가격을 움직여요!</div></div>` : ''}</div>`,
    f: `<button class="btn" data-tab="k_stock">내 주식 보러 가기</button>`,
  };
}
const csRe = (id) => refreshLocal();
ACT.csNext = (t) => { const st = CS[t.dataset.v]; const r = $('#csr'); if (r) st.reason = r.value; st.step++; refreshLocal(); $('.body', STACK[STACK.length - 1].el).scrollTop = 0; };
ACT.csFlip = (t, e) => { if (e.target.closest('button')) return; const st = CS[t.dataset.c]; st.flip[t.dataset.k] = !st.flip[t.dataset.k]; t.classList.toggle('on'); };
ACT.csCo = (t) => { CS[t.dataset.c].co = +t.dataset.v; csRe(); };
ACT.csPred = (t) => { const st = CS[t.dataset.c]; st.reason = $('#csr')?.value; st.pred = t.dataset.v; csRe(); };
ACT.csQty = (t) => { const st = CS[t.dataset.c]; st.reason = $('#csr')?.value; st.qty = Math.max(1, Math.min(50, st.qty + +t.dataset.v)); csRe(); };
ACT.csQuiz = (t) => {
  const top = STACK[STACK.length - 1], c = top.data.c, k = c.clues.find((x) => x.key === t.dataset.k), q = k.quiz;
  const opts = q.kind === 'ox' ? ['O', 'X'] : q.options;
  const ov = sheet(`<div class="center">${I(k.image, 'pop', 'width:70px;margin:0 auto')}<div class="cap mt8">단서 퀴즈 · ${esc(k.title)}</div><div class="h3 mt8">${esc(q.q)}</div>${q.hint ? `<div class="chip ye mt8">힌트: ${esc(q.hint)}</div>` : ''}</div>
    ${q.kind === 'ox' ? `<div class="oxbig mt16" style="padding:0 30px"><button class="o" data-a="O">O</button><button class="x" data-a="X">X</button></div>` : `<div class="opts mt16">${opts.map((o, i) => `<button class="gopt" data-a="${q.kind === 'choice' ? i : esc(o)}">${esc(o)}</button>`).join('')}</div>`}`, { center: true });
  ov.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const ok = String(b.dataset.a) === String(q.answer);
    const s = document.createElement('div'); s.className = 'stamp ' + (ok ? 'o' : 'x'); s.textContent = ok ? 'O' : 'X'; SCR.appendChild(s); haptic(ok ? 20 : [30, 30, 30]);
    if (!ok) { b.classList.add('shake'); setTimeout(() => s.remove(), 700); return; }
    await sleep(700); s.remove(); closeSheet();
    CS[c.id].solved[k.key] = 1; refreshLocal();
    const card = $(`.clue3d[data-k="${k.key}"]`); if (card) { const p = rel(card); sparks(p.x, p.y, 18); floatText(p.x, p.y, '단서 획득!'); }
  });
};
ACT.csSubmit = async (t) => {
  const id = +t.dataset.v, st = CS[id]; st.reason = $('#csr')?.value || '';
  t.disabled = true;
  const r = await api('/stock/submit', { caseId: id, companyId: st.co, prediction: st.pred, qty: st.qty, reason: st.reason, clues: Object.keys(st.solved), quizScore: Object.keys(st.solved).length }).finally(() => (t.disabled = false));
  delete CS[id];
  await celebrate({ img: 'p_det_mag', title: '추리 제출 완료!', sub: `주식을 샀어요. 결과는 <b>${md(r.resultOn)}</b>에 나와요<br>⏱ 시간 여행으로 내일로 가봐!`, btn: '확인' });
  await refresh(); gotExp(r.exp);
};

/* ── 퀴즈 보드 ── */
page('k_quiz', {
  tab: 'k_quiz',
  load: () => api('/quiz'),
  render: (qs) => {
    const cur = qs.find((q) => !q.correct);
    const solved = qs.filter((q) => q.correct).length;
    const tile = (q) => q ? `<button class="tile ${q.correct ? 'done' : ''} ${q === cur ? 'cur' : ''} ${q.category === 'BONUS' ? 'bonus' : ''} ${q.correct === false ? 'wrong' : ''}" data-go="quiz" data-p='${P({ id: q.id })}'>${I(QIMG[q.category] || 'o_q')}${esc(q.category)}</button>` : '';
    const s = (t) => `<div class="tile start">${t}</div>`;
    // 뱀 모양 보드: START → 1..4 / 8..5 ←
    const cells = [s('🚩<br>START'), tile(qs[0]), tile(qs[1]), tile(qs[2]), tile(qs[3]), s('🏁<br>GOAL'), tile(qs[7]), tile(qs[6]), tile(qs[5]), tile(qs[4])];
    return {
      h: topbar('퀴즈'),
      bodyCls: 'quizbg',
      b: `<div class="pad stg"><div class="card row">${I('p_book', 'bob', 'width:64px')}<div class="grow"><div class="cap">5월 금융 보드게임</div><div class="h3">${solved}/${qs.length} 칸 완료</div>${bar(solved / qs.length * 100, 'var(--yellow)', 'mt8')}</div></div>
        <div class="card mt12" style="position:relative;padding:14px"><div class="board" id="board">${cells.join('')}</div>${I(ME.user.avatar, 'pawn', 'opacity:0')}</div>
        ${cur ? `<button class="btn shine mt16" data-go="quiz" data-p='${P({ id: cur.id })}'>${esc(cur.category)} 퀴즈 풀기</button>` : `<div class="mt16">${say('이번 달 퀴즈를 모두 풀었어! 정말 대단해 🎉', 'p_cheer')}</div>`}
        <div class="sub mt16 center">한 칸 정답마다 +30 EXP · 틀려도 다시 도전할 수 있어요</div></div>`,
    };
  },
  mount: (el, qs) => setTimeout(() => {
    const cur = $('.tile.cur', el) || $$('.tile.start', el)[1], pawn = $('.pawn', el), box = $('#board', el);
    if (!cur || !pawn) return;
    const b = box.getBoundingClientRect(), r = cur.getBoundingClientRect();
    pawn.style.left = r.left - b.left + 14 + r.width / 2 - 20 + 'px'; pawn.style.top = r.top - b.top + 14 - 26 + 'px'; pawn.style.opacity = 1;
  }, 120),
});
page('quiz', {
  load: async (p) => (await api('/quiz')).find((q) => q.id === p.id),
  render: (q) => {
    const col = QCOLORS[(q.tile - 1) % 8];
    const opts = q.kind === 'ox' ? '' : q.kind === 'choice' ? `<div class="opts mt16">${q.options.map((o, i) => `<button class="gopt" data-act="qAns" data-q="${q.id}" data-v="${i}">${esc(o)}</button>`).join('')}</div>` : '';
    return {
      h: H(`${q.tile}번 칸 · ${esc(q.category)}`),
      bodyCls: 'quizbg',
      b: `<div class="pad stg"><div class="center">${I(QIMG[q.category] || 'o_q', 'bob', 'width:90px;margin:8px auto')}</div>
        <div class="qplay" style="background:${col}"><div class="qq ${q.kind === 'essay' ? 'sm' : ''}">${esc(q.question)}</div></div>
        ${q.correct ? `<div class="explain mt16">${I('p_cheer')}<div><b class="grn">이미 맞힌 문제예요!</b><div class="mt4" style="font-size:14px;line-height:1.55">${esc(q.explanation)}</div></div></div>` : ''}
        ${q.kind === 'ox' ? `<div class="oxbig mt20"><button class="o" data-act="qAns" data-q="${q.id}" data-v="O">O</button><button class="x" data-act="qAns" data-q="${q.id}" data-v="X">X</button></div>` : opts}
        ${q.kind === 'essay' ? `<textarea class="inp mt16" id="qe" maxlength="300" placeholder="5글자 이상 자유롭게 써봐">${esc(q.my_answer || '')}</textarea><button class="btn mt12" data-act="qAns" data-q="${q.id}">제출하기</button>` : ''}
        <div id="qres"></div></div>`,
    };
  },
});
ACT.qAns = async (t) => {
  const id = +t.dataset.q, v = t.dataset.v ?? $('#qe')?.value.trim();
  if (!v) return;
  $$('[data-act="qAns"]').forEach((b) => (b.disabled = true));
  t.classList.add('sel');
  const r = await api(`/quiz/${id}/answer`, { answer: v });
  const s = document.createElement('div'); s.className = 'stamp ' + (r.correct ? 'o' : 'x'); s.textContent = r.correct ? 'O' : 'X'; SCR.appendChild(s);
  haptic(r.correct ? [20, 40, 20] : [40, 30, 40]);
  if (r.correct) { confetti(40); $$('.gopt').forEach((b) => b.dataset.v === r.answer && b.classList.add('ok')); }
  else { t.classList.add('no', 'shake'); $$('.gopt').forEach((b) => b.dataset.v === r.answer && b.classList.add('ok')); }
  setTimeout(() => s.remove(), 900);
  $('#qres').innerHTML = `<div class="explain mt16">${I(r.correct ? 'p_cheer' : 'p_think')}<div><b class="${r.correct ? 'grn' : 'org'}">${r.correct ? '정답!' : `아쉬워! 정답은 ${t.closest('.oxbig') ? r.answer : esc(($$('.gopt').find((b) => b.dataset.v === r.answer) || {}).textContent || r.answer)}`}</b><div class="mt4" style="font-size:14px;line-height:1.55">${esc(r.explanation)}</div></div></div>
    <div class="btns mt16">${r.correct ? '' : `<button class="btn gray" data-act="qRetry">다시 풀기</button>`}<button class="btn" data-back>보드로 돌아가기</button></div>`;
  gotExp(r.exp, t);
};
ACT.qRetry = () => refresh();

/* ── 더보기 ── */
page('k_more', { tab: 'k_more', render: () => ({ h: topbar('더보기'), b: moreMenu() }) });
