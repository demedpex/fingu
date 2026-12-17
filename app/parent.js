/* ───────── 보호자 화면: 홈 · 모으기 승인/응원 · 레포트 · 더보기 ───────── */
const kidSel = () => kidsOf().length > 1 ? `<div class="kidsel mt12">${kidsOf().map((k) => `<button class="${k.id === curKid().id ? 'sel' : ''}" data-act="pickKid" data-v="${k.id}">${I(k.avatar)}${esc(k.nickname)}</button>`).join('')}</div>` : '';
ACT.pickKid = (t) => { CUR_KID = t.dataset.v; refresh(); };
const RE_EMO = ['👍', '🤔', '❤️', '😮'];
const MISSIONS_PARENT = [['allowance', '아이에게 용돈 보내기', 'allowSend'], ['contract', '용돈 계약서 쓰기', 'contract'], ['link', '가족 코드로 연결하기', 'family'], ['time', '⏱ 시간 여행 해보기', null]];

page('p_home', {
  tab: 'p_home',
  load: async () => {
    const k = curKid(); if (!k) return { none: true };
    const [pur, goals, ct, diary] = await Promise.all([api('/purchases?kid=' + k.id), api('/goals?kid=' + k.id), api('/contract?kid=' + k.id), api('/diary?kid=' + k.id)]);
    return { k, pur, goals, ct, diary };
  },
  render: (d) => {
    if (d.none) return { h: topbar(), b: `<div class="pad">${empty('아직 연결된 아이가 없어요', 'p_family')}<button class="btn" data-go="family">가족 코드로 연결하기</button></div>` };
    const { k, pur, goals, ct, diary } = d;
    const req = goals.filter((g) => g.status === 'requested');
    const lastD = diary.diaries[0];
    const done = MISSIONS_PARENT.filter(([x]) => ME.missions.includes(x)).length;
    return {
      h: topbar(),
      b: `<div class="pad stg">${kidSel()}
        <div class="card mt12" id="kidcard" style="background:linear-gradient(135deg,#FFF6D8,#FFE9F6)"><div class="lvc"><div class="ava" style="background:#fff">${I(k.avatar)}<span class="lv">Lv.${k.level}</span></div>
          <div class="grow"><div class="cap">${esc(k.title || '')}</div><div class="h2">${esc(k.nickname)}${k.is_bot ? ' <span class="chip" style="vertical-align:middle">체험용</span>' : ''}</div><div class="mt4" style="font-weight:800">지갑 <span class="blue">${amtCount(k.balance)}원</span></div></div></div>
          <div class="allow"><button class="btn sm shine" data-act="allowSend">💸 용돈 보내기</button><button class="btn sm white" data-go="k_wallet" data-p='${P({ user: k.id })}'>내역 보기</button></div></div>
        <div class="card mt12 row"><div class="grow"><div class="cap">내 지갑</div><b style="font-size:18px">${amtCount(ME.balance)}원</b></div><button class="chip ${ct?.status === 'signed' ? 'bl' : 'ye'}" data-go="contract">📜 ${ct ? (ct.status === 'signed' ? `계약중 · ${CYC[ct.cycle]} ${won(ct.amount)}원` : ct.status === 'proposed' ? '아이 제안 도착!' : '서명 대기') : '계약서 쓰기'}</button></div>
        ${req.map((g) => `<div class="noti mt12" data-tab="p_moa"><span class="nn">${I(g.icon || 'o_piggy')}</span><div class="grow"><b>'${esc(g.name)}' 모으기 승인 요청</b><div class="cap">목표 ${won(g.target)}원 · 지원 요청 ${won(g.pending_change?.helpRequest || 0)}원</div></div>${SV.chev}</div>`).join('')}
        <div class="between mt24"><b class="h3">최근 소비</b><span class="cap">반응을 남겨주세요</span></div>
        <div class="card mt8" style="padding:4px 16px"><div class="list">${pur.slice(0, 6).map((p) => `<div class="it"><div class="ico">${I(p.image)}</div><div class="grow" style="min-width:0"><b style="font-size:14px">${esc(p.name)}</b><div class="cap">${md(p.game_date)} · <span class="${p.need_want === 'need' ? 'blue' : 'org'}">${p.need_want === 'need' ? '필요해' : '갖고 싶어'}</span> · ${won(p.price)}원</div></div>
          <div class="emo">${RE_EMO.map((e) => `<button class="${p.emoji === e ? 'sel' : ''}" data-act="pReact" data-id="${p.id}" data-v="${e}">${e}</button>`).join('')}</div></div>`).join('') || '<div class="cap center" style="padding:18px">아직 소비 내역이 없어요</div>'}</div></div>
        <button class="card tap mt12 row" style="width:100%" data-go="diary">${I('o_diary', '', 'width:46px')}<div class="grow" style="text-align:left"><b>소비일기</b><div class="cap">${lastD ? `${md(lastD.period_start)} 주 일기 · ${lastD.reactions?.length ? '답장 완료' : '답장을 기다려요'}` : '아직 쓴 일기가 없어요'}</div></div>${SV.chev}</button>
        <div class="card mt12"><div class="between"><b class="h3">체험 미션</b><span class="chip ye">${done}/${MISSIONS_PARENT.length}</span></div>
          <div class="mt8">${MISSIONS_PARENT.map(([x, t, to]) => `<div class="mis ${ME.missions.includes(x) ? 'on' : ''}" ${!to ? 'data-act="timeSheet"' : to === 'allowSend' ? 'data-act="allowSend"' : `data-go="${to}"`}><i class="ck">${SV.check}</i><span>${t}</span>${ME.missions.includes(x) ? '' : '<b class="go">하러 가기 ›</b>'}</div>`).join('')}</div></div>
        <div class="mt16">${say('오른쪽 아래 ⏱ 버튼으로 시간을 빠르게 넘기면 계약 용돈 지급, 주식 결과를 바로 볼 수 있어요.', 'p_hug')}</div></div>`,
    };
  },
});
ACT.allowSend = async () => {
  const k = curKid();
  const v = await numpadSheet({ title: `${k.nickname}에게 용돈 보내기`, sub: `내 지갑 ${won(ME.balance)}원`, max: Math.min(ME.balance, 1000000), quick: [1000, 5000, 10000], ok: '보내기', img: 'o_money' });
  if (!v) return;
  const memos = ['이번 주 용돈', '시험 잘 봤어요 🎉', '심부름 고마워', '간식 사 먹어'];
  const ov = sheet(`<div class="h3">메시지를 남길까요?</div><div class="opts mt12">${memos.map((m) => `<button class="opt" data-m="${m}">${m}</button>`).join('')}</div>`);
  const memo = await new Promise((res) => ov.addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (b) res(b.dataset.m); }));
  closeSheet(true);
  await api('/allowance', { kidId: k.id, amount: v, memo });
  const card = $('#kidcard');
  if (card) { await coinFly({ x: SCR.clientWidth / 2, y: SCR.clientHeight - 120 }, $('.ava', card), 10); floatText(rel(card).x, rel(card).y, `+${won(v)}원`, 'var(--sky)'); }
  toast(`${k.nickname}에게 ${won(v)}원을 보냈어요`, 'p_heart');
  await refresh(true); $('#kidcard')?.classList.add('bump');
};
ACT.pReact = async (t) => {
  await api(`/purchases/${t.dataset.id}/react`, { emoji: t.dataset.v });
  $$('button', t.parentNode).forEach((b) => b.classList.toggle('sel', b === t));
  const p = rel(t); floatText(p.x, p.y - 10, t.dataset.v); sparks(p.x, p.y, 8);
};

/* ── 모으기 (보호자) ── */
page('p_moa', {
  tab: 'p_moa',
  load: async () => { const k = curKid(); return { k, gs: k ? await api('/goals?kid=' + k.id) : [] }; },
  render: ({ k, gs }) => {
    const req = gs.filter((g) => g.status === 'requested'), rest = gs.filter((g) => g.status !== 'requested');
    return {
      h: topbar('모으기'),
      b: `<div class="pad stg">${kidSel()}
        ${req.map((g) => `<div class="goal mt12" style="border:2px solid var(--yellow)"><div class="gi" style="background:#FFF9D6">${I(g.icon || 'o_box')}</div><div class="gb"><span class="st requested">승인 요청</span><div class="h3 mt8">${esc(g.name)}</div>
          <div class="kv"><span>목표 금액</span><b>${won(g.target)}원</b></div><div class="kv"><span>기간</span><b>${md(g.start_date)} ~ ${md(g.end_date)}</b></div><div class="kv"><span>지원 요청</span><b class="org">${won(g.pending_change?.helpRequest || 0)}원</b></div>
          <div class="btns mt12"><button class="btn sm gray" data-act="gReject" data-v="${g.id}">거절</button><button class="btn sm" data-act="gApprove" data-v="${g.id}" data-t="${g.target}" data-h="${g.pending_change?.helpRequest || 0}">승인하기</button></div></div></div>`).join('')}
        ${rest.map(goalRow).join('') || (req.length ? '' : `<div class="mt16">${empty(`${esc(k?.nickname || '아이')}의 모으기가 아직 없어요`, 'p_coinpig')}</div>`)}</div>`,
    };
  },
});
ACT.gApprove = async (t) => {
  const max = Math.floor(+t.dataset.t / 2);
  const help = await numpadSheet({ title: '얼마를 지원할까요?', sub: `아이 요청 ${won(+t.dataset.h)}원 · 최대 ${won(max)}원`, max: Math.min(max, ME.balance), quick: [1000, 5000, 10000], initial: Math.min(+t.dataset.h, max, ME.balance), ok: '승인하고 지원하기', img: 'o_piggycoin' })
    .then((v) => v); // 0이면 지원 없이 승인 여부 확인
  if (!help && !(await confirmBox('지원금 없이 승인할까요?', '아이가 스스로 모두 모아요', '승인', 'p_think'))) return;
  await api(`/goals/${t.dataset.v}/approve`, { help: help || 0 });
  await coinFly(t, { x: SCR.clientWidth / 2, y: 80 }, 8);
  toast('승인했어요! 응원 카드도 보내보세요', 'p_cheer'); refresh(true);
};
ACT.gReject = async (t) => {
  const rs = ['기간을 다시 정해보자', '목표 금액이 너무 커', '다른 걸 먼저 모아보자', '같이 이야기해보자'];
  const ov = sheet(`<div class="h3">거절 이유</div><div class="opts mt12">${rs.map((r) => `<button class="opt" data-r="${r}">${r}</button>`).join('')}</div>
    <div class="qbox mt12"><div class="q">아이에게 한마디</div><textarea id="rjm" rows="2" maxlength="200" placeholder="다정하게 이유를 알려주세요"></textarea></div>`);
  let reason = null;
  ov.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-r]'); if (!b) return;
    reason = b.dataset.r;
    await api(`/goals/${t.dataset.v}/reject`, { reason, message: $('#rjm', ov).value });
    closeSheet(); toast('아이에게 이유를 전했어요'); refresh(true);
  });
};
const STICKERS = [['힘내!\n할 수 있어', 'p_cheer', '#FF7A5A'], ['벌써\n이만큼이나!', 'p_coinpig', '#348BFF'], ['멋지다\n우리 아이', 'p_heart', '#FFA6FF'], ['조금만\n더 힘내자', 'p_flower', '#52C17F']];
page('p_goal', {
  load: async (p) => { const gs = await api('/goals'); const g = gs.find((x) => x.id === p.id); if (!g) throw new Error('모으기를 찾을 수 없어요'); return g; },
  render: (g) => {
    const pct = Math.min(100, (g.saved + g.help_amount) / g.target * 100);
    return {
      h: H(esc(g.name)),
      b: `<div class="pad stg"><div class="center mt20"><span class="st ${g.status}">${statusLabel[g.status]}</span> <span class="cap">${esc(g.kid_name)}</span></div><div class="mt32">${jar(pct)}</div>
        <div class="center mt12"><b style="font-size:24px">${amtCount(g.saved + g.help_amount)}</b><span class="sub"> / ${won(g.target)}원</span></div>
        <div class="card mt16"><div class="kv"><span>아이가 모은 돈</span><b>${won(g.saved)}원</b></div><div class="kv"><span>내 지원</span><b>${won(g.help_amount)}원</b></div><div class="kv"><span>기한</span><b>${md(g.end_date)}</b></div></div>
        ${(g.cheers || []).length ? `<div class="h3 mt24">보낸 응원</div>${g.cheers.map((c) => `<div class="react">${I(c.sticker, '', 'width:36px')}<div><b>${esc(c.from)}</b> ${c.read ? '<span class="cap">· 읽음</span>' : ''}<div>${esc(c.message)}</div></div></div>`).join('')}` : ''}</div>`,
      f: ['active', 'requested', 'success'].includes(g.status) ? `<button class="btn shine" data-act="cheerSheet" data-v="${g.id}">💌 응원 카드 보내기</button>` : '',
    };
  },
});
ACT.cheerSheet = (t) => {
  let pick = 0;
  const ov = sheet(`<div class="h3">응원 카드 고르기</div><div class="stkp mt12">${STICKERS.map(([m, im, c], i) => `<button class="${i ? '' : 'sel'}" style="background:${c}" data-s="${i}">${m}${I(im)}</button>`).join('')}</div>
    <div class="qbox mt12"><div class="q">메시지</div><textarea id="chm" rows="2" maxlength="100">${STICKERS[0][0].replace('\n', ' ')}</textarea></div><button class="btn mt16" id="chok">보내기</button>`);
  ov.addEventListener('click', async (e) => {
    const s = e.target.closest('[data-s]');
    if (s) { pick = +s.dataset.s; $$('[data-s]', ov).forEach((x) => x.classList.toggle('sel', x === s)); $('#chm', ov).value = STICKERS[pick][0].replace('\n', ' '); }
    if (e.target.closest('#chok')) {
      await api(`/goals/${t.dataset.v}/cheer`, { sticker: STICKERS[pick][1], message: $('#chm', ov).value });
      const card = $('.sel', ov), p = rel(card); closeSheet();
      const fly = document.createElement('div'); fly.textContent = '💌'; fly.style.cssText = `position:absolute;left:${p.x}px;top:${p.y}px;font-size:44px;z-index:130`;
      fxLayer().appendChild(fly);
      fly.animate([{ transform: 'translate(-50%,-50%) scale(.5)' }, { transform: 'translate(-50%,-160px) scale(1.3) rotate(-15deg)', offset: .5 }, { transform: 'translate(-50%,-420px) scale(.4) rotate(20deg)', opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' }).onfinish = () => fly.remove();
      sparks(p.x, p.y - 80, 14, ['#FFA6FF', '#BA67EC', '#FFF061']);
      toast('응원 카드를 보냈어요!', 'o_mail'); setTimeout(() => refresh(true), 600);
    }
  });
};

/* ── 레포트 ── */
const CAT_C = ['#348BFF', '#FF7A5A', '#BA67EC', '#52C17F', '#FFC21A', '#FFA6FF', '#2EB8B8'];
page('p_report', {
  tab: 'p_report',
  load: async () => { const k = curKid(); return k ? api('/report?kid=' + k.id) : null; },
  render: (r) => {
    if (!r) return { h: topbar('레포트'), b: empty('연결된 아이가 없어요', 'p_family') };
    const s = r.spend, cats = s.cats.map((c, i) => ({ ...c, c: CAT_C[i % CAT_C.length] }));
    const wantPct = s.total ? Math.round(s.want / s.total * 100) : 0;
    const qRate = r.quiz.answers ? Math.round(r.quiz.right_answers / r.quiz.answers * 100) : 0;
    const tips = [
      ['x_kim', '김 선생님 · 소비 코치', s.total ? (wantPct > 60 ? `'갖고 싶어' 소비가 ${wantPct}%예요. 사기 전에 하루 기다려보기 약속을 추천해요.` : `필요한 소비 위주로 잘 쓰고 있어요. 칭찬 리액션을 남겨주세요!`) : '아직 소비 기록이 적어요. 마켓에서 작은 물건부터 직접 사보게 해주세요.'],
      ['x_lee', '이 선생님 · 저축 코치', r.goals.total ? `모으기 ${r.goals.total}번 중 ${r.goals.success}번 성공했어요. 응원 카드가 끝까지 해내는 힘이 돼요.` : '첫 모으기 목표를 함께 정해보세요. 작고 가까운 목표가 좋아요.'],
      ['x_jung', '정 선생님 · 투자 코치', r.stock.cases ? `탐정 사건 ${r.stock.cases}건 중 ${r.stock.success}건 추리 성공! 결과보다 '이유'를 물어봐 주세요.` : '핀구탐정에서 뉴스와 가격의 관계를 놀이처럼 배울 수 있어요.'],
    ];
    return {
      h: topbar('레포트'),
      b: `${kidSel() ? `<div class="pad">${kidSel()}</div>` : ''}<div class="rp-cover mt12">${I(r.kid.avatar, 'bob', 'width:110px;margin:0 auto')}<div class="t mt8">${esc(r.kid.nickname)}의 금융 성장 레포트</div><div class="mt4" style="opacity:.9">${md(r.gameDate)} 기준 · Lv.${r.kid.level} ${esc(r.kid.title || '')}</div></div>
      <div class="pad stg" style="margin-top:-70px;position:relative">
        <div class="rp-sec"><b class="h3">어디에 썼을까?</b><div class="mt16">${donut(cats.map((c) => ({ v: c.amount, c: c.c })), 170, 28, `<div><div class="cap">총 소비</div><b style="font-size:20px">${amtCount(s.total)}원</b></div>`)}</div>
          <div class="chips mt16" style="justify-content:center">${cats.map((c) => `<span class="chip"><i style="width:8px;height:8px;border-radius:50%;background:${c.c}"></i>${esc(c.category)} ${won(c.amount)}</span>`).join('') || '<span class="cap">소비 기록이 없어요</span>'}</div></div>
        <div class="rp-sec mt12"><b class="h3">필요 vs 욕구</b><div class="hbar mt16"><i data-w="${s.total ? 100 - wantPct : 0}" style="background:var(--sky)"></i><i data-w="${wantPct}" style="background:var(--orange)"></i></div>
          <div class="between cap mt8"><span>🙋 필요해 ${won(s.need)}원</span><span>😍 갖고 싶어 ${won(s.want)}원</span></div></div>
        <div class="rp-sec mt12"><b class="h3">한눈에 보기</b><div class="statg mt12">
          <div><span class="cap">받은 용돈·수입</span><b>${amtCount(r.income)}원</b></div><div><span class="cap">모으기 성공</span><b>${r.goals.success}/${r.goals.total}</b></div>
          <div><span class="cap">퀴즈 정답률</span><b>${qRate}%</b></div><div><span class="cap">주식 손익</span><b style="color:${r.stock.pnl >= 0 ? '#FF5A5A' : '#4D8DFF'}">${r.stock.pnl >= 0 ? '+' : ''}${won(r.stock.pnl)}</b></div>
          <div><span class="cap">소비일기</span><b>${r.diaries}편</b></div><div><span class="cap">모으는 중</span><b>${won(r.goals.saved)}원</b></div></div></div>
        <div class="rp-sec mt12"><b class="h3">전문가 한마디</b>${tips.map(([im, n, t]) => `<div class="expert mt16">${I(im)}<div class="grow"><b style="font-size:13px">${n}</b><div class="mt4" style="font-size:13.5px;line-height:1.55;color:var(--g700)">${t}</div></div></div>`).join('')}</div>
      </div>`,
    };
  },
});

page('p_more', { tab: 'p_more', render: () => ({ h: topbar('더보기'), b: moreMenu() }) });
