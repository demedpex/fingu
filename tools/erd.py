# 핀구 ERD + 메타데이터 — tools/db_meta.json(실제 DB에서 뽑은 구조)으로 화면설계서용 HTML을 만들어요
import json, os, html
E = html.escape
R = os.path.dirname(os.path.abspath(__file__))
M = json.load(open(os.path.join(R, 'db_meta.json')))

# ── 영역(도메인): (키, 이름, 색, [테이블]) ──
DOM = [
 ('acc', '가족·계정', '#06194D', ['families', 'users', 'invite_codes', 'link_requests']),
 ('wal', '지갑·마켓', '#348BFF', ['wallets', 'transactions', 'products', 'purchases', 'purchase_reactions']),
 ('con', '용돈 계약·일기', '#2CB5C0', ['contracts', 'contract_versions', 'diaries', 'diary_reactions']),
 ('moa', '모으기', '#52C17F', ['goals', 'goal_deposits', 'cheer_cards', 'reflections']),
 ('stk', '핀구탐정', '#FF7A5A', ['mock_requests', 'detective_notes', 'trades', 'stock_holdings', 'stock_cases', 'case_companies', 'companies']),
 ('quz', '퀴즈·성장', '#BA67EC', ['quizzes', 'quiz_answers', 'exp_events', 'levels', 'items']),
 ('sys', '알림·시스템', '#F2A93B', ['notifications', 'time_jumps', 'demo_missions']),
 ('etc', '예비 (아직 안 씀)', '#A8B1BD', ['goal_rooms', 'friendships', 'user_items', 'daily_missions', 'attendance', 'reports', 'subscriptions']),
]

TBL = {
 'families': ('가족', '모든 사용자는 한 가족에 속해요. 시간 여행 날짜를 가족 단위로 가져요'),
 'users': ('사용자', '아이와 보호자 계정. 레벨, 경험치, 모의투자금도 여기 있어요'),
 'invite_codes': ('가족 코드', '6자리 연결 코드, 24시간 유효'),
 'link_requests': ('가족 연결 요청', '아이의 합류 요청(join)과 보호자의 초대(invite)'),
 'wallets': ('지갑', '사용자마다 하나, 핀머니 잔액'),
 'transactions': ('거래 내역', '핀머니가 움직인 모든 기록'),
 'products': ('마켓 상품', '핀구마켓에서 파는 상품'),
 'purchases': ('구매 내역', '아이가 마켓에서 산 기록, 필요/갖고 싶음 포함'),
 'purchase_reactions': ('소비 반응', '보호자가 소비에 남긴 이모지'),
 'contracts': ('용돈 계약', '금액, 주기, 약속, 서명 상태'),
 'contract_versions': ('계약 버전', '수정 제안 전후를 비교하는 스냅샷'),
 'diaries': ('일기', '소비일기와 투자 일기'),
 'diary_reactions': ('일기 반응', '보호자의 이모지와 한마디'),
 'goals': ('모으기', '목표 금액, 기간, 지원금, 진행 상태'),
 'goal_deposits': ('모으기 입출금', '넣은 돈, 지원금, 반환 기록'),
 'cheer_cards': ('응원 카드', '보호자가 보낸 스티커와 메시지'),
 'reflections': ('돌아보기', '모으기가 끝난 뒤 아이와 보호자의 회고'),
 'mock_requests': ('모의투자금 요청', '처음 허락 요청(start)과 투자 일기를 쓴 충전 요청(refill)'),
 'detective_notes': ('탐정 노트', '사건·회사별 예측, 이유, 결과 (한 사건에 여러 회사)'),
 'trades': ('주식 거래', '모의투자 사고판 기록'),
 'stock_holdings': ('보유 주식', '회사별 보유 수량과 평균 단가'),
 'stock_cases': ('사건', '핀구탐정 사건, 단서, 결과 등락률'),
 'case_companies': ('사건 후보 회사', '사건마다 고를 수 있는 회사'),
 'companies': ('회사', '모의투자 대상 회사'),
 'quizzes': ('퀴즈', '월별 퀴즈판 문제'),
 'quiz_answers': ('퀴즈 답안', '푼 기록과 복습 여부'),
 'exp_events': ('경험치 기록', '경험치를 받은 이유와 양'),
 'levels': ('레벨', '레벨별 필요 경험치와 칭호'),
 'items': ('꾸미기 아이템', '레벨로 열리는 모자, 안경, 배경'),
 'notifications': ('알림', '알림함에 보이는 소식'),
 'time_jumps': ('시간 여행 기록', '넘긴 날짜와 그동안 생긴 일'),
 'demo_missions': ('체험 미션', '체험 체크리스트 완료 기록'),
 'goal_rooms': ('친구 모으기 방', '친구와 함께 모으기 (예정)'),
 'friendships': ('친구 관계', '친구 기능 (예정)'),
 'user_items': ('보유 아이템', '아이템 보유 (현재는 레벨로 계산)'),
 'daily_missions': ('오늘의 미션', '미션 완료 저장 (현재는 실시간 계산)'),
 'attendance': ('출석', '출석 체크 (예정)'),
 'reports': ('월간 레포트', '레포트 저장 (현재는 실시간 계산)'),
 'subscriptions': ('구독', '프리미엄 구독 (예정)'),
}

G = {
 'id': '고유번호', 'created_at': '만든 일시', 'game_date': '게임 날짜', 'family_id': '가족 ID', 'kid_id': '아이 ID', 'user_id': '사용자 ID',
 'parent_id': '보호자 ID', 'amount': '금액', 'status': '상태', 'name': '이름', 'category': '카테고리', 'image': '이미지 키', 'price': '가격',
 'kind': '종류', 'type': '유형', 'memo': '메모', 'message': '메시지', 'title': '제목', 'mood': '기분', 'answers': '답변', 'emoji': '이모지',
 'comment': '한마디', 'read_at': '읽은 일시', 'ref_id': '참조 ID', 'decided_by': '처리한 보호자', 'decided_at': '처리 일시', 'company_id': '회사 ID',
 'case_id': '사건 ID', 'goal_id': '모으기 ID', 'product_id': '상품 ID', 'quiz_id': '퀴즈 ID', 'item_id': '아이템 ID', 'month': '기준 월',
 'target': '목표 금액', 'icon': '아이콘', 'qty': '수량', 'exp': '경험치', 'level': '레벨', 'done_at': '완료 일시', 'mission_key': '미션 키',
 'contract_id': '계약 ID', 'version': '버전', 'wallet_id': '지갑 ID', 'owner_id': '소유자 ID', 'balance': '잔액', 'answer': '답', 'sticker': '스티커',
 'from_id': '보낸 사람 ID', 'code': '가족 코드', 'data': '데이터', 'asset': '에셋 키', 'info': '회사 정보', 'reason': '이유', 'snapshot': '스냅샷',
}
C = {  # 테이블.컬럼: (한글명, 설명)
 'families.game_date': ('게임 날짜', '시간 여행 기준 날짜'), 'families.is_demo': ('체험 가족 여부', ''),
 'users.role': ('역할', ''), 'users.nickname': ('닉네임', '중복 불가'), 'users.avatar': ('캐릭터', '에셋 키'), 'users.age_band': ('나이대', '아이만'),
 'users.relation': ('관계', '보호자만'), 'users.call_name': ('부르는 이름', '엄마, 아빠'), 'users.is_owner': ('대표 보호자', ''), 'users.is_bot': ('체험용 NPC', ''),
 'users.friend_code': ('친구 코드', ''), 'users.title': ('칭호', ''), 'users.settings': ('설정', '알림, 소리'), 'users.login_id': ('아이디', '중복 불가'),
 'users.pw_hash': ('비밀번호 해시', 'scrypt, 원문은 저장하지 않아요'), 'users.mock_balance': ('모의투자금', '핀머니와 별개'), 'users.stock_ok': ('주식 허락 여부', '보호자가 허락하면 true'),
 'invite_codes.created_by': ('만든 보호자', ''), 'invite_codes.expires_at': ('만료 일시', ''), 'invite_codes.used_at': ('사용 일시', ''),
 'link_requests.family_id': ('합류할 가족', ''), 'link_requests.requester_id': ('대상 아이', '요청한 아이 또는 초대받은 아이'), 'link_requests.kind': ('요청 종류', 'join 아이 요청 / invite 보호자 초대'),
 'link_requests.invited_by': ('초대한 보호자', 'invite일 때'), 'link_requests.code': ('가족 코드', '코드로 요청했을 때만'),
 'wallets.owner_id': ('소유자 ID', '사용자당 1개'), 'wallets.balance': ('핀머니 잔액', '0 미만 불가'),
 'transactions.amount': ('금액', '+ 입금 / − 출금'), 'transactions.balance_after': ('거래 후 잔액', ''), 'transactions.counterparty': ('상대방', '용돈 보낸·받은 사람'),
 'transactions.ref_table': ('참조 테이블', ''), 'transactions.type': ('거래 유형', ''),
 'products.is_goal': ('모으기용 상품', ''), 'products.active': ('판매 중', ''),
 'purchases.need_want': ('필요/갖고 싶음', ''), 'purchases.place': ('구매처', ''), 'purchases.price': ('결제 금액', ''), 'purchase_reactions.purchase_id': ('구매 ID', ''),
 'contracts.cycle': ('지급 주기', ''), 'contracts.pay_dow': ('지급 요일', '0 일요일 ~ 6 토요일'), 'contracts.rules': ('약속', '문장 목록'), 'contracts.bonus_rule': ('보너스 규칙', ''),
 'contracts.auto_send': ('자동 지급', ''), 'contracts.message': ('수정 제안 이유', ''), 'contracts.last_by': ('마지막 수정자', ''), 'contracts.kid_signed_at': ('아이 서명 일시', ''),
 'contracts.parent_signed_at': ('보호자 서명 일시', ''), 'contracts.next_pay_date': ('다음 지급일', ''), 'contract_versions.author_id': ('작성자', ''),
 'diaries.period_start': ('기간 시작일', '그 주 월요일'), 'diaries.summary': ('소비 요약', '작성 시점 집계'), 'diaries.type': ('일기 종류', ''),
 'goals.with_type': ('함께하는 사람', ''), 'goals.room_id': ('친구 방 ID', ''), 'goals.help_amount': ('보호자 지원금', '목표의 절반까지'), 'goals.saved': ('아이가 넣은 돈', ''),
 'goals.start_date': ('시작일', ''), 'goals.end_date': ('마감일', ''), 'goals.reject_reason': ('거절 이유', ''), 'goals.reject_message': ('거절 한마디', ''), 'goals.pending_change': ('변경 요청', '연장, 금액 변경'),
 'goal_deposits.amount': ('금액', '+ 넣기 / − 반환'), 'goal_deposits.kind': ('종류', 'own 아이 / help 지원 / refund 반환'),
 'mock_requests.kind': ('요청 종류', 'start 처음 허락 / refill 다시 채우기'), 'mock_requests.feeling': ('느낀 점', '투자 일기, 10자 이상'), 'mock_requests.plan': ('다음 계획', '투자 일기, 5자 이상'),
 'mock_requests.charged': ('받은 금액', ''), 'mock_requests.status': ('상태', 'pending / approved / canceled'), 'mock_requests.amount': ('요청 금액', ''),
 'detective_notes.prediction': ('예측', 'up / down'), 'detective_notes.clues_used': ('쓴 단서', ''), 'detective_notes.progress': ('진행 상태', '단계별 단서, 퀴즈'),
 'detective_notes.submitted_on': ('제출일', ''), 'detective_notes.result_on': ('결과 공개일', '제출 다음 날'), 'detective_notes.result_pct': ('등락률', '%'), 'detective_notes.success': ('예측 성공', ''),
 'trades.side': ('매수/매도', 'buy / sell'), 'trades.price': ('체결 가격', ''), 'stock_holdings.avg_price': ('평균 단가', ''),
 'stock_cases.seq': ('순서', ''), 'stock_cases.news': ('사건 기사', ''), 'stock_cases.clues': ('단서', '단서와 단서 퀴즈'), 'stock_cases.bonus_quiz': ('보너스 퀴즈', ''), 'stock_cases.results': ('결과', '회사별 다음 날 등락률'), 'stock_cases.unlock_level': ('해금 레벨', '이 레벨이 되면 열리는 사건'), 'stock_cases.lesson': ('탐정 노트', '결과 화면의 왜 이렇게 됐을까 설명'),
 'companies.base_price': ('기준 가격', ''),
 'quizzes.tile': ('칸 번호', ''), 'quizzes.question': ('문제', ''), 'quizzes.options': ('보기', '객관식'), 'quizzes.explanation': ('해설', ''), 'quizzes.hint': ('힌트', '처음 틀렸을 때'), 'quizzes.exp': ('보상 경험치', ''),
 'quiz_answers.correct': ('정답 여부', ''), 'quiz_answers.in_review': ('복습 목록', '틀린 문제'),
 'exp_events.source': ('받은 이유', 'quiz, diary, goal, stock …'), 'levels.need_exp': ('필요 경험치', '누적'), 'levels.reward_item': ('보상 아이템', ''), 'items.unlock_level': ('열리는 레벨', ''),
 'notifications.body': ('내용', ''), 'notifications.link': ('이동할 화면', ''), 'notifications.type': ('알림 종류', '알림함 카테고리 기준'),
 'time_jumps.from_date': ('넘기기 전 날짜', ''), 'time_jumps.to_date': ('넘긴 날짜', ''), 'time_jumps.events': ('생긴 일', ''),
 'goal_rooms.max_members': ('최대 인원', ''), 'goal_rooms.period_days': ('기간(일)', ''), 'goal_rooms.is_open': ('공개 여부', ''), 'friendships.friend_id': ('친구 ID', ''),
 'user_items.equipped': ('착용 중', ''), 'user_items.acquired_at': ('얻은 일시', ''), 'reports.opened_at': ('열어본 일시', ''), 'reports.data': ('레포트 내용', ''),
 'subscriptions.next_bill_date': ('다음 결제일', ''), 'subscriptions.canceled_at': ('해지 일시', ''),
}

TY = {'uuid': 'uuid', 'integer': 'int', 'bigint': 'bigint', 'smallint': 'smallint', 'boolean': 'bool', 'date': 'date', 'text': 'text', 'jsonb': 'jsonb',
      'timestamp with time zone': 'timestamptz', 'numeric': 'numeric', '_text': 'text[]'}
EN = {e['t']: (e['v'] if isinstance(e['v'], list) else e['v'].strip('{}').split(',')) for e in M['en']}
cols = {}
for c in M['cols']: cols.setdefault(c['t'], []).append(c)
PK = {(p['t'], p['c']) for p in M['pk']}
FK = {(f['t'], f['c']): f['rt'] for f in M['fk']}
HUB = {'users': '#06194D', 'families': '#5B6B8C'}
dom_of = {t: d for d in DOM for t in d[3]}

def ty(c):
    t = c['ty']
    if t == 'character varying': return f"varchar({c['len']})"
    if t == 'character': return f"char({c['len']})"
    return TY.get(t, t)
def kname(t, c):
    return C.get(f'{t}.{c}', (G.get(c, c), ''))[0]
def kdesc(t, col):
    d = C.get(f"{t}.{col['c']}", ('', ''))[1]
    if col['ty'] in EN: d = (d + ' · ' if d else '') + ' / '.join(EN[col['ty']])
    return d

# ── 배치 ──
W, HH, RH, GAP, CG = 232, 44, 19, 22, 70
pos = {}
for i, d in enumerate(DOM):
    x, y = 20 + i * (W + CG), 64
    for t in d[3]:
        h = HH + RH * len(cols[t]) + 8
        pos[t] = (x, y, h); y += h + GAP
CW = 20 + len(DOM) * (W + CG) - CG + 20
CH = max(p[1] + p[2] for p in pos.values()) + 30

boxes, lines = [], []
for i, d in enumerate(DOM):
    x = 20 + i * (W + CG)
    boxes.append(f'<div class="ed" style="left:{x}px;width:{W}px;--c:{d[2]}">{E(d[1])}</div>')
for t, (x, y, h) in pos.items():
    d = dom_of[t]; kt = TBL[t][0]
    rows = []
    for c in cols[t]:
        k = c['c']; pk, fk = (t, k) in PK, FK.get((t, k))
        mark = '<i class="pk">PK</i>' if pk else ('<i class="fk">FK</i>' if fk else '<i></i>')
        tag = f'<em style="background:{HUB[fk]}">{E(TBL[fk][0])}</em>' if fk in HUB else ''
        rows.append(f'<div class="er" data-c="{k}">{mark}<span class="en">{E(k)}</span><span class="kn">{E(kname(t, k))}</span>{tag}</div>')
    boxes.append(f'<div class="eb2{" etc" if d[0] == "etc" else ""}" id="e-{t}" data-t="{t}" style="left:{x}px;top:{y}px;width:{W}px;--c:{d[2]}"><div class="eh"><b>{E(kt)}</b><span>{t}</span></div>{"".join(rows)}</div>')
for (t, k), rt in FK.items():
    if rt in HUB or t not in pos or rt not in pos: continue
    x1, y1, _ = pos[t]; x2, y2, _ = pos[rt]
    ry = y1 + HH + RH * [c['c'] for c in cols[t]].index(k) + RH / 2 + 4
    ty2 = y2 + HH / 2
    if x1 == x2:
        sx = ex = x1 + W; bend = 46
        dpath = f'M{sx},{ry} C{sx + bend},{ry} {ex + bend},{ty2} {ex},{ty2}'
    else:
        right = x2 > x1
        sx = x1 + W if right else x1; ex = x2 if right else x2 + W
        m = (sx + ex) / 2
        dpath = f'M{sx},{ry} C{m},{ry} {m},{ty2} {ex},{ty2}'
    lines.append(f'<path d="{dpath}" data-a="{t}" data-b="{rt}" style="--c:{dom_of[rt][2]}" marker-start="url(#many)" marker-end="url(#one)"/>')

svg = f'''<svg class="el" width="{CW}" height="{CH}" viewBox="0 0 {CW} {CH}"><defs>
<marker id="many" viewBox="0 0 12 12" refX="1" refY="6" markerWidth="12" markerHeight="12" orient="auto-start-reverse"><path d="M12,6 L1,1 M12,6 L1,6 M12,6 L1,11" fill="none" stroke="context-stroke" stroke-width="1.4"/></marker>
<marker id="one" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" orient="auto"><path d="M8,1 L8,11 M11,1 L11,11" fill="none" stroke="context-stroke" stroke-width="1.4"/></marker></defs>{"".join(lines)}</svg>'''

n_used = sum(len(d[3]) for d in DOM if d[0] != 'etc')
n_etc = len(DOM[-1][3])
legend = (f'<div class="elg"><span><i class="pk">PK</i>기본키</span><span><i class="fk">FK</i>외래키</span>'
          f'<span><svg width="44" height="12"><path d="M2,6 H42" stroke="#8B95A1" stroke-width="1.4" marker-start="url(#many)" marker-end="url(#one)"/></svg>여러 개 → 하나</span>'
          f'<span><em style="background:{HUB["users"]}">사용자</em><em style="background:{HUB["families"]}">가족</em>선 대신 표시한 연결</span></div>')

ERD_HTML = f'''<div class="etool">{legend}<div class="ezb"><button data-z="fit">한눈에</button><button data-z="-">−</button><b id="ezv">100%</b><button data-z="+">+</button></div></div>
<div class="ew" id="ew"><div class="ec" id="ec" style="width:{CW}px;height:{CH}px">{svg}{"".join(boxes)}</div></div>
<div class="note">사용자(users)와 가족(families)은 거의 모든 테이블이 연결돼 있어서 선 대신 컬럼 옆 표시로 보여줘요. 테이블에 마우스를 올리면 연결된 테이블만 강조돼요. 누르면 아래 메타데이터로 이동해요.</div>'''

# ── 메타데이터 표 ──
meta = []
for d in DOM:
    meta.append(f'<h3 class="mh" style="--c:{d[2]}"><i></i>{E(d[1])}<span>{len(d[3])}개 테이블</span></h3><div class="mg">')
    for t in d[3]:
        kt, desc = TBL[t]
        rows = []
        for c in cols[t]:
            k = c['c']; pk, fk = (t, k) in PK, FK.get((t, k))
            key = 'PK' if pk else ''
            if fk: key = (key + ' ' if key else '') + 'FK'
            ref = f'<small>→ {E(TBL[fk][0])}</small>' if fk else ''
            rows.append(f'<tr><td><code>{E(k)}</code></td><td><b>{E(kname(t, k))}</b>{ref}</td><td class="mt">{E(ty(c))}</td><td class="mk">{key}</td><td class="mn2">{"" if c["n"] == "YES" else "필수"}</td><td class="md">{E(kdesc(t, c))}</td></tr>')
        meta.append(f'''<details class="mc" id="m-{t}" style="--c:{d[2]}"><summary><b>{E(kt)}</b><code>{t}</code><span>{len(cols[t])}개 컬럼</span><p>{E(desc)}</p></summary>
<table><colgroup><col style="width:21%"><col style="width:19%"><col style="width:14%"><col style="width:7%"><col style="width:7%"><col></colgroup><thead><tr><th>컬럼</th><th>한글명</th><th>타입</th><th>키</th><th>필수</th><th>설명</th></tr></thead><tbody>{"".join(rows)}</tbody></table></details>''')
    meta.append('</div>')
META_HTML = f'''<div class="msr"><input id="msq" placeholder="컬럼이나 한글명으로 찾기 (예: 잔액, stock_ok)" autocomplete="off"><button id="mopen">모두 펼치기</button></div>{"".join(meta)}'''

ERD_STATS = (n_used, n_etc, len(M['cols']), len(FK))

ERD_CSS = '''
.etool{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-top:22px}
.elg{display:flex;gap:16px;flex-wrap:wrap;font-size:13px;color:var(--g700);font-weight:600}.elg span{display:flex;align-items:center;gap:6px}
.elg em,.er em{font-style:normal;color:#fff;font-size:10px;font-weight:700;border-radius:5px;padding:1px 5px}
.ezb{display:flex;align-items:center;gap:4px}.ezb button{border:1px solid var(--g200);background:#fff;border-radius:9px;height:32px;min-width:32px;padding:0 10px;font:inherit;font-weight:700;font-size:13px;cursor:pointer}.ezb button:hover{background:var(--g50)}.ezb b{font-size:13px;width:44px;text-align:center;color:var(--g700)}
.ew{margin-top:12px;border:1px solid var(--g200);border-radius:20px;background:var(--g50) radial-gradient(circle,#D9DEE6 1px,transparent 1px) 0 0/18px 18px;overflow:auto;height:72vh;cursor:grab;position:relative}
.ew.drag{cursor:grabbing;user-select:none}
.ec{position:relative;transform-origin:0 0}
.el{position:absolute;inset:0;pointer-events:none;overflow:visible}
.el path{fill:none;stroke:var(--c);stroke-width:1.4;opacity:.5;transition:opacity .15s,stroke-width .15s}
.ed{position:absolute;top:10px;height:38px;border-radius:12px;background:var(--c);color:#fff;font-weight:800;font-size:17px;display:flex;align-items:center;padding:0 12px}
.eb2{position:absolute;background:#fff;border-radius:12px;border:1.5px solid color-mix(in srgb,var(--c) 45%,#fff);box-shadow:0 4px 14px rgba(6,25,77,.07);font-size:11.5px;overflow:hidden;cursor:pointer;transition:box-shadow .15s,opacity .15s,border-color .15s}
.eb2.etc{opacity:.75;border-style:dashed}
.eh{height:44px;padding:6px 10px;background:color-mix(in srgb,var(--c) 10%,#fff);border-bottom:1px solid color-mix(in srgb,var(--c) 25%,#fff)}
.eh b{display:block;font-size:13.5px;line-height:1.3;color:var(--g900)}.eh span{font-family:ui-monospace,Menlo,monospace;font-size:11px;color:var(--c);font-weight:700}
.er{height:19px;display:flex;align-items:center;gap:5px;padding:0 8px;white-space:nowrap}.er:first-of-type{margin-top:4px}
.er i,.elg i{font-style:normal;width:20px;flex:none;font-size:9px;font-weight:800;text-align:center;border-radius:4px;line-height:14px}
.pk{background:#FFF061;color:#06194D}.fk{background:#E4EEFF;color:#348BFF}
.er .en{font-family:ui-monospace,Menlo,monospace;font-size:10.5px;color:var(--g700);overflow:hidden;text-overflow:ellipsis;max-width:108px}
.er .kn{color:var(--g500);font-size:11px;overflow:hidden;text-overflow:ellipsis;flex:1;min-width:0}
.ec.hov .eb2{opacity:.28}.ec.hov .eb2.on{opacity:1;box-shadow:0 8px 26px rgba(6,25,77,.16);border-color:var(--c)}
.ec.hov .el path{opacity:.06}.ec.hov .el path.on{opacity:1;stroke-width:2.4}
.msr{display:flex;gap:8px;margin-top:22px}.msr input{flex:1;height:44px;border:1.5px solid var(--g200);border-radius:12px;padding:0 14px;font:inherit;font-size:15px;outline:none}.msr input:focus{border-color:var(--sky)}
.msr button{border:0;background:var(--g100);border-radius:12px;padding:0 16px;font:inherit;font-weight:700;cursor:pointer}
.mh{display:flex;align-items:center;gap:10px;font-size:19px;margin-top:34px}.mh i{width:12px;height:12px;border-radius:4px;background:var(--c)}.mh span{font-size:13px;color:var(--g500);font-weight:600}
.mg{display:flex;flex-direction:column;gap:8px;margin-top:12px}
.mc{border:1px solid var(--g200);border-left:4px solid var(--c);border-radius:14px;background:#fff;scroll-margin-top:80px}
.mc summary{list-style:none;cursor:pointer;padding:13px 16px;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.mc summary::-webkit-details-marker{display:none}
.mc summary b{font-size:16px}.mc summary span{font-size:12.5px;color:var(--g500);font-weight:600}.mc summary p{flex-basis:100%;font-size:13.5px;color:var(--g700);margin-top:-2px}
.mc summary::after{content:'';margin-left:auto;width:8px;height:8px;border-right:2px solid var(--g500);border-bottom:2px solid var(--g500);transform:rotate(45deg);align-self:center;order:3}
.mc[open] summary::after{transform:rotate(-135deg)}.mc.hit{box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 30%,#fff)}
.mc table{table-layout:fixed;font-size:13.5px;border-top:1px solid var(--g100)}.mc th{text-align:left;font-size:12px;color:var(--g500);padding:8px 12px;background:var(--g50)}
.mc td{padding:7px 12px;border-top:1px solid var(--g100);vertical-align:top}.mc td small{display:block;color:var(--sky);font-weight:700;font-size:11.5px}
.mc .mt{font-family:ui-monospace,Menlo,monospace;font-size:12px;color:var(--g700);overflow-wrap:anywhere}.mc td code{overflow-wrap:anywhere}.mc .mk{font-weight:800;font-size:11.5px;color:#348BFF;white-space:nowrap}.mc .mn2{font-size:12px;color:var(--g500);white-space:nowrap}.mc .md{color:var(--g700);font-size:13px}
.mc tr.hl td{background:#FFFBE0}
@media(max-width:820px){.ew{height:60vh}.mc .md,.mc th:last-child{display:none}.mc .mn2,.mc th:nth-child(5){display:none}}
'''

ERD_JS = '''
(()=>{const ew=document.getElementById('ew'),ec=document.getElementById('ec'),zv=document.getElementById('ezv');if(!ew)return;
const W0=ec.offsetWidth,H0=ec.offsetHeight;let z=1;
const setZ=v=>{z=Math.max(.25,Math.min(1.6,v));ec.style.transform=`scale(${z})`;ec.parentElement.style.setProperty('--z',z);ec.style.marginRight=(W0*z-W0)+'px';ec.style.marginBottom=(H0*z-H0)+'px';zv.textContent=Math.round(z*100)+'%'};
const fit=()=>setZ(Math.min((ew.clientWidth-4)/W0,(ew.clientHeight-4)/H0));fit();
document.querySelectorAll('.ezb button').forEach(b=>b.onclick=()=>{const k=b.dataset.z;k==='fit'?fit():setZ(z+(k==='+'?.15:-.15))});
let d=null,moved=false;ew.addEventListener('mousedown',e=>{d={x:e.clientX,y:e.clientY,l:ew.scrollLeft,t:ew.scrollTop};moved=false;ew.classList.add('drag')});
addEventListener('mousemove',e=>{if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.abs(dx)+Math.abs(dy)>4)moved=true;ew.scrollLeft=d.l-dx;ew.scrollTop=d.t-dy});
addEventListener('mouseup',()=>{d=null;ew.classList.remove('drag')});
const paths=[...ec.querySelectorAll('.el path')];
ec.querySelectorAll('.eb2').forEach(b=>{const t=b.dataset.t;
 b.onmouseenter=()=>{ec.classList.add('hov');b.classList.add('on');paths.forEach(p=>{if(p.dataset.a===t||p.dataset.b===t){p.classList.add('on');document.getElementById('e-'+(p.dataset.a===t?p.dataset.b:p.dataset.a))?.classList.add('on')}})};
 b.onmouseleave=()=>{ec.classList.remove('hov');ec.querySelectorAll('.on').forEach(x=>x.classList.remove('on'))};
 b.onclick=()=>{if(moved)return;const m=document.getElementById('m-'+t);if(!m)return;m.open=true;m.scrollIntoView({behavior:'smooth',block:'start'});m.classList.add('hit');setTimeout(()=>m.classList.remove('hit'),1600)}});
const q=document.getElementById('msq'),mc=[...document.querySelectorAll('.mc')];
q.oninput=()=>{const v=q.value.trim().toLowerCase();mc.forEach(m=>{let any=false;m.querySelectorAll('tbody tr').forEach(r=>{const h=v&&r.textContent.toLowerCase().includes(v);r.classList.toggle('hl',!!h);any=any||h});
 const tn=v&&m.querySelector('summary').textContent.toLowerCase().includes(v);m.style.display=!v||any||tn?'':'none';if(v)m.open=any||tn});document.querySelectorAll('.mg').forEach(g=>{const sh=[...g.children].some(m=>m.style.display!=='none');g.style.display=sh?'':'none';g.previousElementSibling.style.display=sh?'':'none'})};
const mo=document.getElementById('mopen');mo.onclick=()=>{const o=mo.textContent==='모두 펼치기';mc.forEach(m=>m.open=o);mo.textContent=o?'모두 접기':'모두 펼치기'};
})();
'''
