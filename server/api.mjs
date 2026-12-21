// 핀구 체험판 API — 인증 없음(x-user 헤더의 users.id로 식별), 가상 머니, 가족 단위 가상 날짜(game_date)
import { pool, tx } from './db.mjs';
import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto';

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const bad = (m) => { throw new HttpError(400, m); };
const q1 = async (c, sql, p) => (await c.query(sql, p)).rows[0];
const qa = async (c, sql, p) => (await c.query(sql, p)).rows;
const int = (v, min, max, name) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) bad(`${name} 값을 확인해 주세요`);
  return n;
};
const str = (v, max, def = '') => String(v ?? def).trim().slice(0, max);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MOCK_START = 50000;   // 보호자가 주식 탐정을 허락할 때 기본 투자금
const REFILL_UNDER = 10000; // 모의투자금이 이 아래로 떨어지면 다시 채워달라고 할 수 있어요
const CYCLE_DAYS = { weekly: 7, biweekly: 14, monthly: 30 };
const AVATARS = ['p_main', 'p_plain', 'p_redhat', 'p_sun', 'p_glass_smile', 'p_det', 'p_party', 'p_flower', 'p_family'];
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/* ───────── 공통 ───────── */
async function ctx(c, uid, lock = false) {
  if (!uid || !UUID.test(uid)) throw new HttpError(401, '체험 정보가 없어요');
  const u = await q1(c, `SELECT u.*, f.game_date, f.name AS family_name, f.is_demo
    FROM users u JOIN families f ON f.id = u.family_id WHERE u.id = $1 ${lock ? 'FOR UPDATE OF f' : ''}`, [uid]);
  if (!u) throw new HttpError(401, '체험 정보가 없어요');
  seen(u.id);
  return u;
}
// 마지막 접속 시각 (관리자 통계용) — 5분에 한 번만 기록
const SEEN = new Map();
function seen(id) {
  const now = Date.now();
  if (now - (SEEN.get(id) || 0) < 300000) return;
  SEEN.set(id, now);
  if (SEEN.size > 5000) SEEN.clear();
  pool.query('UPDATE users SET last_seen_at = now() WHERE id = $1', [id]).catch(() => {});
}
async function member(c, me, id) {
  if (!id || id === me.id) return me;
  if (!UUID.test(id)) bad('잘못된 사용자');
  if (me.role === 'kid') throw new HttpError(403, '다른 사람의 정보는 볼 수 없어요'); // 형제 지갑 엿보기 방지
  const u = await q1(c, 'SELECT * FROM users WHERE id = $1 AND family_id = $2', [id, me.family_id]);
  if (!u) throw new HttpError(403, '우리 가족이 아니에요');
  return u;
}
const needRole = (u, role) => { if (u.role !== role) throw new HttpError(403, role === 'kid' ? '아이만 할 수 있어요' : '보호자만 할 수 있어요'); };
const parentsOf = (c, fid) => qa(c, `SELECT * FROM users WHERE family_id = $1 AND role = 'parent' ORDER BY is_bot, created_at`, [fid]);
const kidsOf = (c, fid) => qa(c, `SELECT * FROM users WHERE family_id = $1 AND role = 'kid' ORDER BY is_bot, created_at`, [fid]);
const nm = (u) => u.call_name || u.nickname;
// 받침에 맞는 조사 (이/가, 을/를, 과/와)
const pp = (w, a, b) => { const ch = String(w).trim().slice(-1), c = ch.charCodeAt(0); const has = c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 !== 0 : /[0-9]/.test(ch) ? '013678'.includes(ch) : /[lmnr]/i.test(ch); return has ? a : b; };
const ga = (w) => w + pp(w, '이', '가'), eul = (w) => w + pp(w, '을', '를');

// 모의투자금: 주식 탐정 전용 가짜 돈 (용돈기입장과 따로)
async function mockMove(c, uid, amount) {
  const r = await q1(c, 'UPDATE users SET mock_balance = mock_balance + $2 WHERE id = $1 AND mock_balance + $2 >= 0 RETURNING mock_balance', [uid, amount]);
  if (!r) bad('모의투자금이 부족해요');
  return r.mock_balance;
}
const notify = (c, uid, type, title, body, link, gd) =>
  c.query('INSERT INTO notifications (user_id, type, title, body, link, game_date) VALUES ($1,$2,$3,$4,$5,$6)',
    [uid, type, title.slice(0, 60), body ? body.slice(0, 120) : null, link || null, gd]);
async function notifyParents(c, fid, ...a) {
  for (const p of await parentsOf(c, fid)) if (!p.is_bot) await notify(c, p.id, ...a);
}
const mission = (c, fid, key) => c.query('INSERT INTO demo_missions (family_id, mission_key) VALUES ($1,$2) ON CONFLICT DO NOTHING', [fid, key]);

async function addExp(c, u, amount, source, gd) {
  if (!amount) return { exp: 0, levelUp: false };
  const r = await q1(c, 'UPDATE users SET exp = exp + $2 WHERE id = $1 RETURNING exp, level', [u.id, amount]);
  await c.query('INSERT INTO exp_events (user_id, source, amount, game_date) VALUES ($1,$2,$3,$4)', [u.id, source, amount, gd]);
  const lv = (await q1(c, 'SELECT max(level)::int AS l FROM levels WHERE need_exp <= $1', [r.exp])).l;
  if (lv <= r.level) return { exp: amount, levelUp: false, level: r.level };
  const t = await q1(c, 'SELECT title FROM levels WHERE level <= $1 AND title IS NOT NULL ORDER BY level DESC LIMIT 1', [lv]);
  await c.query('UPDATE users SET level = $2, title = COALESCE($3, title) WHERE id = $1', [u.id, lv, t?.title || null]);
  const unlocked = await qa(c, `SELECT name, asset, kind FROM items WHERE kind <> 'title' AND unlock_level > $1 AND unlock_level <= $2`, [r.level, lv]);
  const cases = u.role === 'kid' ? await qa(c, `SELECT id, title FROM stock_cases WHERE unlock_level > $1 AND unlock_level <= $2 ORDER BY seq`, [r.level, lv]) : [];
  const body = [unlocked.length && `새 아이템: ${unlocked.map((i) => i.name).join(', ')}`, cases.length && `새 사건: ${cases.map((x) => x.title).join(', ')}`].filter(Boolean).join(', ');
  await notify(c, u.id, 'level_up', `레벨 업! Lv.${lv} 달성`, (body || '계속 성장하고 있어요').slice(0, 120), 'more', gd);
  return { exp: amount, levelUp: true, level: lv, unlocked, cases };
}
async function levelInfo(c, u) {
  const r = await q1(c, `SELECT (SELECT need_exp FROM levels WHERE level = $1) AS cur, (SELECT need_exp FROM levels WHERE level = $1 + 1) AS nxt`, [u.level]);
  const reward = await q1(c, `SELECT name, asset, unlock_level AS level FROM items WHERE kind <> 'title' AND unlock_level > $1 ORDER BY unlock_level, id LIMIT 1`, [u.level]);
  return { level: u.level, exp: u.exp, cur: r.cur ?? 0, next: r.nxt ?? r.cur ?? 0, title: u.title, reward: reward || null };
}

/* ───────── 주간 랭킹 ───────── */
// [점수, 하루 최대, 이름, 그림] — 돈 금액은 점수에 넣지 않아요. 하루 최대가 있어서 몰아서 하기보다 매일 조금씩 하게 돼요
export const RANK_RULES = {
  attend: [5, 5, '출석하기', 'o_calendar'],
  quiz: [20, 100, '퀴즈 처음 맞히기', 'o_q'],
  quiz_re: [3, 15, '맞힌 퀴즈 다시 맞히기', 'r_medal'],
  quiz_try: [2, 10, '퀴즈 도전하기 (틀려도)', 'e_think'],
  ledger: [5, 15, '용돈기입장 적기', 'o_notes'],
  diary: [30, 30, '주간 일기 쓰기', 'o_diary'],
  goal: [5, 15, '모았어요 기록하기', 'o_piggycoin'],
  goal_done: [30, 60, '모으기 목표 성공', 'r_gift'],
  case: [15, 45, '사건 추리하기', 'p_det_mag'],
  case_win: [20, 60, '추리 성공', 'r_trophy'],
};
const KST_DAY = `(now() AT TIME ZONE 'Asia/Seoul')::date`;
const KST_WEEK = `date_trunc('week', now() AT TIME ZONE 'Asia/Seoul')::date`;
// 보호자가 끈 아이(rankOff), 운영자가 숨긴 아이(rankHidden)는 순위에서 빠져요
export const RANK_OK = `u.role = 'kid' AND NOT u.is_bot AND NOT COALESCE((u.settings->>'rankOff')::bool, false) AND NOT COALESCE((u.settings->>'rankHidden')::bool, false)`;
const TROPHY_EXP = [150, 100, 70];
async function rankPt(c, u, kind) {
  if (u.role !== 'kid' || u.is_bot) return 0;
  const [pt, cap] = RANK_RULES[kind];
  // 같은 아이·활동의 동시 요청이 하루 최대를 넘지 않게 트랜잭션 잠금 (자동 커밋 연결이면 바로 풀려서 짧은 트랜잭션으로 감싸요)
  const own = !c.__tx;
  if (own) await c.query('BEGIN');
  try {
    await c.query('SELECT pg_advisory_xact_lock(hashtext($1))', ['rank:' + u.id + ':' + kind]);
    const used = (await q1(c, `SELECT COALESCE(sum(points), 0)::int n FROM rank_events WHERE user_id = $1 AND day = ${KST_DAY} AND kind = $2`, [u.id, kind])).n;
    const add = Math.min(pt, cap - used);
    if (add > 0) await c.query('INSERT INTO rank_events (user_id, kind, points) VALUES ($1,$2,$3)', [u.id, kind, add]);
    if (own) await c.query('COMMIT');
    return Math.max(add, 0);
  } catch (e) { if (own) await c.query('ROLLBACK'); throw e; }
}
// 지난주 순위 확정 (주가 바뀐 뒤 첫 랭킹 조회 때 한 번). 1~3등은 트로피 + 경험치
// 한 주 내내 아무도 랭킹을 안 열었어도 빠짐없이 확정되게, 아직 확정 안 된 지난 주를 모두 처리해요
async function settleRank(c) {
  const weeks = await qa(c, `SELECT DISTINCT week::text w FROM rank_events e WHERE week < ${KST_WEEK} AND NOT EXISTS (SELECT 1 FROM rank_settled s WHERE s.week = e.week) ORDER BY 1`);
  const last = (await q1(c, `SELECT (${KST_WEEK} - 7)::text w`)).w;
  for (const { w } of weeks) await settleWeek(c, w, w === last);
}
const md = (d) => `${+d.slice(5, 7)}월 ${+d.slice(8, 10)}일`;
async function settleWeek(c, last, isLast) {
  if (!(await c.query('INSERT INTO rank_settled (week) VALUES ($1) ON CONFLICT DO NOTHING', [last])).rowCount) return;
  const rows = await qa(c, `WITH p AS (SELECT user_id, sum(points)::int pts FROM rank_events WHERE week = $1 GROUP BY 1)
    INSERT INTO rank_weeks (week, user_id, rank, points)
    SELECT $1, u.id, RANK() OVER (ORDER BY p.pts DESC), p.pts FROM p JOIN users u ON u.id = p.user_id WHERE ${RANK_OK} AND p.pts > 0
    RETURNING user_id, rank, points`, [last]);
  for (const w of rows.filter((x) => x.rank <= 3)) {
    const kid = await q1(c, `SELECT u.*, COALESCE(f.game_date, ${KST_DAY}) game_date FROM users u LEFT JOIN families f ON f.id = u.family_id WHERE u.id = $1`, [w.user_id]);
    if (!kid) continue;
    const bonus = TROPHY_EXP[w.rank - 1];
    await addExp(c, kid, bonus, 'rank', kid.game_date);
    await notify(c, kid.id, 'rank', `${isLast ? '지난주' : md(last) + ' 주'} 랭킹 ${w.rank}등! 트로피를 받았어요`, `${w.points}점을 모았어요. 경험치 ${bonus}도 선물로 받았어요`, 'rank', kid.game_date);
    if (kid.family_id) await notifyParents(c, kid.family_id, 'rank', `${ga(kid.nickname)} ${isLast ? '지난주' : md(last) + ' 주'} 랭킹 ${w.rank}등을 했어요`, `${w.points}점을 모았어요`, 'kid', kid.game_date);
  }
}
async function rankBoard(uid, qs) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'kid');
    await settleRank(c);
    const sq = qs?.get ? qs.get('scope') : qs?.scope;
    const scope = ['age', 'family'].includes(sq) ? sq : 'all';
    const t = await q1(c, `SELECT ${KST_WEEK}::text w, ${KST_DAY}::text d`);
    const mine = await qa(c, `SELECT kind, sum(points)::int pts, COALESCE(sum(points) FILTER (WHERE day = ${KST_DAY}), 0)::int today
      FROM rank_events WHERE user_id = $1 AND week = ${KST_WEEK} GROUP BY 1`, [me.id]);
    const rules = Object.entries(RANK_RULES).map(([k, [pt, cap, name, img]]) => { const m = mine.find((x) => x.kind === k); return { k, pt, cap, name, img, week: m?.pts || 0, today: m?.today || 0 }; });
    const points = rules.reduce((s, r) => s + r.week, 0);
    const trophies = await qa(c, 'SELECT week::text, rank, points FROM rank_weeks WHERE user_id = $1 AND rank <= 3 ORDER BY week DESC', [me.id]);
    const offBy = me.settings?.rankHidden ? 'admin' : me.settings?.rankOff ? 'parent' : null, off = !!offBy;
    const base = { off, offBy, scope, week: t.w, today: t.d, rules, points, trophies, ageBand: me.age_band };
    if (off) return base;
    const [cond, params] = scope === 'age' ? ['AND u.age_band = $1', [me.age_band]] : scope === 'family' ? ['AND u.family_id = $1', [me.family_id]] : ['', []];
    const board = await qa(c, `WITH p AS (SELECT user_id, sum(points)::int pts, max(created_at) t FROM rank_events WHERE week = ${KST_WEEK} GROUP BY 1)
      SELECT u.id, u.nickname, u.avatar, u.level, p.pts, (RANK() OVER (ORDER BY p.pts DESC))::int rk FROM p JOIN users u ON u.id = p.user_id
      WHERE ${RANK_OK} AND p.pts > 0 ${cond} ORDER BY p.pts DESC, p.t`, params);
    // 아이 정보는 닉네임 · 캐릭터 · 레벨만 내려줘요 (id 미노출)
    const row = (r) => ({ nickname: r.nickname, avatar: r.avatar, level: r.level, pts: r.pts, rk: r.rk, me: r.id === me.id });
    const my = board.find((r) => r.id === me.id);
    const above = my ? board.filter((r) => r.pts > my.pts).pop() : board[board.length - 1];
    const next = above ? { rk: above.rk, need: above.pts - points + 1 } : null;
    const prev = await q1(c, `SELECT rank, points, (SELECT count(*)::int FROM rank_weeks x WHERE x.week = w.week) total FROM rank_weeks w WHERE user_id = $1 AND week = (${KST_WEEK} - 7)`, [me.id]);
    return { ...base, top: board.slice(0, 10).map(row), me: my ? row(my) : null, total: board.length, next, prev: prev || null };
  });
}
async function rankSetting(uid, b) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'parent');
    const kid = await member(c, me, b.kidId);
    if (kid.role !== 'kid') bad('아이만 설정할 수 있어요');
    const on = !!b.on;
    await c.query(`UPDATE users SET settings = jsonb_set(settings, '{rankOff}', to_jsonb($2::bool)) WHERE id = $1`, [kid.id, !on]);
    if (!kid.is_bot) await notify(c, kid.id, 'rank', on ? '보호자가 랭킹을 켰어요' : '보호자가 랭킹을 껐어요', on ? '이번 주 랭킹에 참여할 수 있어요' : '다른 친구들에게 내 순위가 보이지 않아요', 'rank', me.game_date);
    return { ok: true, on };
  });
}
async function newUser(c, fid, o) {
  const fc = o.role === 'kid' ? 'PG-' + Array.from({ length: 5 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('') : null;
  const u = await q1(c, `INSERT INTO users (family_id, role, nickname, avatar, age_band, relation, call_name, is_owner, is_bot, friend_code)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
  [fid, o.role, o.nickname, o.avatar, o.role === 'kid' ? o.ageBand : null, o.role === 'parent' ? o.relation : null,
    o.callName || null, !!o.owner, !!o.bot, fc]);
  return u;
}
const addDays = (d, n) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const dow = (d) => new Date(d + 'T00:00:00Z').getUTCDay();
const monday = (d) => addDays(d, -((dow(d) + 6) % 7));
const nextDow = (d, w) => { let x = addDays(d, 1); while (dow(x) !== w) x = addDays(x, 1); return x; };

/* ───────── 체험 계정 (아이디 · 비밀번호만) ───────── */
const ID_RE = /^[a-z0-9_]{4,16}$/;
const normId = (v) => String(v ?? '').trim().toLowerCase();
const idErr = (id) => (!id ? '아이디를 입력해 주세요' : ID_RE.test(id) ? null : '영문 소문자, 숫자, _ 로 4~16자');
const pwErr = (pw) => (typeof pw !== 'string' || pw.length < 4 ? '비밀번호는 4자 이상이에요' : pw.length > 32 ? '비밀번호는 32자까지예요' : null);
const nickErr = (n) => (!n ? '닉네임을 입력해 주세요' : n.length > 12 ? '닉네임은 12자까지예요' : null);
export const hashPw = (pw) => { const salt = randomBytes(16); return salt.toString('hex') + ':' + scryptSync(pw, salt, 32).toString('hex'); };
export const checkPw = (pw, h) => {
  const [salt, key] = String(h || '').split(':');
  if (!salt || !key) return false;
  const a = scryptSync(pw, Buffer.from(salt, 'hex'), 32), b = Buffer.from(key, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
};
const idTaken = async (c, id) => !!(await q1(c, 'SELECT 1 FROM users WHERE login_id = $1', [id]));
const nickTaken = async (c, n, except) => !!(await q1(c, 'SELECT 1 FROM users WHERE lower(nickname) = lower($1) AND NOT is_bot AND id IS DISTINCT FROM $2', [n, except || null]));
async function authCheck(uid, qs) {
  const c = await pool.connect();
  try {
    if (qs.has('loginId')) {
      const id = normId(qs.get('loginId')), e = idErr(id);
      if (e) return { ok: false, msg: e };
      return (await idTaken(c, id)) ? { ok: false, msg: '이미 사용 중인 아이디예요' } : { ok: true, msg: '사용할 수 있는 아이디예요' };
    }
    const n = str(qs.get('nickname'), 13), e = nickErr(n);
    if (e) return { ok: false, msg: e };
    const self = uid && UUID.test(uid) ? uid : null;
    return (await nickTaken(c, n, self)) ? { ok: false, msg: '이미 사용 중인 닉네임이에요' } : { ok: true, msg: '사용할 수 있는 닉네임이에요' };
  } finally { c.release(); }
}
const FAILS = new Map(); // 로그인 실패 횟수 (아이디별, 메모리)
async function login(_, b) {
  const id = normId(b.loginId), pw = String(b.password ?? '');
  if (!id || !pw) bad('아이디와 비밀번호를 입력해 주세요');
  const f = FAILS.get(id);
  if (f && f.n >= 5 && Date.now() - f.t < 60000) bad('잠시 후 다시 시도해 주세요 (1분)');
  const u = await q1(pool, 'SELECT id, pw_hash, nickname FROM users WHERE login_id = $1', [id]);
  if (!u || !checkPw(pw, u.pw_hash)) {
    FAILS.set(id, { n: (f && Date.now() - f.t < 60000 ? f.n : 0) + 1, t: Date.now() });
    bad('아이디 또는 비밀번호가 맞지 않아요');
  }
  FAILS.delete(id);
  return { userId: u.id, nickname: u.nickname };
}

/* ───────── 체험 시작 / 내 정보 ───────── */
async function demoStart(_, b) {
  const role = b.role === 'parent' ? 'parent' : 'kid';
  const nickname = str(b.nickname, 12, role === 'kid' ? '핀구' : '보호자') || '핀구';
  const avatar = AVATARS.includes(b.avatar) ? b.avatar : role === 'kid' ? 'p_main' : 'p_family';
  const ageBand = ['elem_low', 'elem_high', 'middle'].includes(b.ageBand) ? b.ageBand : 'elem_high';
  const relation = ['mom', 'dad', 'guardian'].includes(b.relation) ? b.relation : 'mom';
  const loginId = normId(b.loginId), password = String(b.password ?? '');
  const ie = idErr(loginId) || pwErr(password) || nickErr(str(b.nickname, 13));
  if (ie) bad(ie);
  const pwHash = hashPw(password);
  return tx(async (c) => {
    if (await idTaken(c, loginId)) bad('이미 사용 중인 아이디예요');
    if (await nickTaken(c, nickname)) bad('이미 사용 중인 닉네임이에요');
    const f = await q1(c, 'INSERT INTO families (is_demo) VALUES (false) RETURNING id, game_date');
    const gd = f.game_date;
    const me = await newUser(c, f.id, { role, nickname, avatar, ageBand, relation, owner: role === 'parent', callName: role === 'parent' ? { mom: '엄마', dad: '아빠', guardian: '보호자' }[relation] : null });
    await c.query('UPDATE users SET login_id = $2, pw_hash = $3 WHERE id = $1', [me.id, loginId, pwHash]);
    await notify(c, me.id, 'welcome', '핀구에 온 걸 환영해요!', role === 'kid' ? '오늘 쓴 돈, 받은 돈을 용돈기입장에 적어봐요' : '아이와 가족 연결을 하면 기입장을 함께 볼 수 있어요', role === 'kid' ? 'ledger' : 'family', gd);
    return { userId: me.id };
  });
}

async function getMe(uid) {
  const c = await pool.connect();
  try {
    const me = await ctx(c, uid);
    const members = await qa(c, `SELECT u.id, u.role, u.nickname, u.call_name, u.avatar, u.is_bot, u.level, u.title, u.mock_balance, u.stock_ok, COALESCE((u.settings->>'rankOff')::bool, false) AS rank_off,
        (SELECT row_to_json(r) FROM (SELECT id, kind, amount, feeling, plan, created_at FROM mock_requests WHERE kid_id = u.id AND status = 'pending' ORDER BY id DESC LIMIT 1) r) AS mock_req
      FROM users u WHERE u.family_id = $1 ORDER BY u.role DESC, u.is_bot, u.created_at`, [me.family_id]);
    if (me.role === 'kid') await rankPt(c, me, 'attend'); // 랭킹 출석 (하루 1번)
    const unread = (await q1(c, 'SELECT count(*)::int n FROM notifications WHERE user_id = $1 AND read_at IS NULL', [me.id])).n;
    let missions = (await qa(c, 'SELECT mission_key FROM demo_missions WHERE family_id = $1', [me.family_id])).map((r) => r.mission_key);
    if (me.role === 'kid') { // 아이 미션·배지는 형제끼리 섞이지 않게 내 활동 기준으로 (시간 여행만 가족 공통)
      const k = await q1(c, `SELECT EXISTS (SELECT 1 FROM ledger_entries WHERE kid_id = $1) ledger, EXISTS (SELECT 1 FROM quiz_answers WHERE user_id = $1) quiz,
        EXISTS (SELECT 1 FROM goals WHERE kid_id = $1) goal, EXISTS (SELECT 1 FROM contracts WHERE kid_id = $1 AND status IN ('signed','ended') AND parent_signed_at IS NOT NULL) contract,
        EXISTS (SELECT 1 FROM detective_notes WHERE user_id = $1) stock, EXISTS (SELECT 1 FROM diaries WHERE kid_id = $1) diary`, [me.id]);
      missions = [...missions.filter((x) => x === 'time'), ...Object.keys(k).filter((x) => k[x])];
      if (await streakOf(c, me.id, me.game_date) >= 7) missions.push('streak7');
    }
    const pendingLinks = me.role === 'parent'
      ? (await q1(c, `SELECT count(*)::int n FROM link_requests WHERE family_id = $1 AND status = 'pending'`, [me.family_id])).n : 0;
    return {
      user: { id: me.id, loginId: me.login_id || null, role: me.role, nickname: me.nickname, avatar: me.avatar, callName: me.call_name, ageBand: me.age_band, relation: me.relation, friendCode: me.friend_code, title: me.title, isOwner: me.is_owner },
      family: { id: me.family_id, name: me.family_name, gameDate: me.game_date, isDemo: me.is_demo },
      level: await levelInfo(c, me), members, unread, missions, pendingLinks,
    };
  } finally { c.release(); }
}
async function updateMe(uid, b) {
  return tx(async (c) => {
    const me = await ctx(c, uid);
    const nick = b.nickname !== undefined ? str(b.nickname, 12) : me.nickname;
    if (!nick) bad('닉네임을 입력해 주세요');
    const av = AVATARS.includes(b.avatar) ? b.avatar : me.avatar;
    if (!nick) bad('닉네임을 입력해 주세요');
    if (nick.toLowerCase() !== me.nickname.toLowerCase() && !me.is_bot && await nickTaken(c, nick, me.id)) bad('이미 사용 중인 닉네임이에요');
    await c.query('UPDATE users SET nickname = $2, avatar = $3 WHERE id = $1', [me.id, nick, av]);
    return { ok: true };
  });
}

/* ───────── 용돈기입장 (실제 돈 없음 · 아이가 직접 적는 장부) ───────── */
const products = () => pool.query('SELECT id, name, price, category, image, is_goal FROM products WHERE active ORDER BY is_goal, category, price').then((r) => r.rows);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const L_MOODS = ['happy', 'proud', 'love', 'wow', 'meh', 'worried', 'sad'];
const L_ICON = /^[a-z]_[a-z0-9_]{1,30}$/;
const kidOf = async (c, me, id) => { const k = me.role === 'kid' ? me : await member(c, me, id); needRole(k, 'kid'); return k; };
async function streakOf(c, kidId, gd) { // 오늘(또는 어제)까지 며칠 연속으로 적었는지
  const days = new Set((await qa(c, `SELECT DISTINCT entry_date::text d FROM ledger_entries WHERE kid_id = $1 AND entry_date > $2::date - 60 AND entry_date <= $2`, [kidId, gd])).map((r) => r.d));
  let d = days.has(gd) ? gd : addDays(gd, -1), n = 0;
  while (days.has(d)) { n++; d = addDays(d, -1); }
  return n;
}
const sumSql = `COALESCE(sum(amount) FILTER (WHERE kind = 'income'), 0)::int income,
  COALESCE(sum(amount) FILTER (WHERE kind = 'spend' AND NOT from_goal), 0)::int spend,
  COALESCE(sum(amount) FILTER (WHERE kind = 'spend' AND from_goal), 0)::int goal_spend,
  COALESCE(sum(amount) FILTER (WHERE kind = 'save'), 0)::int save, count(*)::int n`;
async function ledgerList(uid, qs) {
  const c = await pool.connect();
  try {
    const me = await ctx(c, uid); const kid = await kidOf(c, me, qs.get('kid'));
    const gd = me.game_date, base = DATE_RE.test(qs.get('date') || '') ? qs.get('date') : gd;
    const month = qs.get('range') === 'month';
    const from = month ? base.slice(0, 8) + '01' : monday(base);
    const to = month ? addDays(addDays(from, 32).slice(0, 8) + '01', -1) : addDays(from, 6);
    const entries = await qa(c, `SELECT e.id, e.kind, e.category, e.item, e.icon, e.amount, e.need_want, e.source, e.mood, e.memo, e.tags, e.photo_id, e.goal_id, e.from_goal,
        e.entry_date::text AS date, e.created_at, r.emoji
      FROM ledger_entries e LEFT JOIN ledger_reactions r ON r.entry_id = e.id
      WHERE e.kid_id = $1 AND e.entry_date BETWEEN $2 AND $3 ORDER BY e.entry_date DESC, e.created_at DESC`, [kid.id, from, to]);
    const sum = await q1(c, `SELECT ${sumSql} FROM ledger_entries WHERE kid_id = $1 AND entry_date BETWEEN $2 AND $3`, [kid.id, from, to]);
    const all = await q1(c, `SELECT ${sumSql} FROM ledger_entries WHERE kid_id = $1 AND entry_date <= $2`, [kid.id, gd]);
    const cats = await qa(c, `SELECT category, sum(amount)::int amount, count(*)::int n FROM ledger_entries WHERE kid_id = $1 AND kind = 'spend' AND NOT from_goal AND entry_date BETWEEN $2 AND $3 GROUP BY 1 ORDER BY 2 DESC`, [kid.id, from, to]);
    const gives = await qa(c, `SELECT g.id, g.amount, g.source, g.memo, g.game_date::text AS date, COALESCE(u.call_name, u.nickname) AS from_name, g.request_id
      FROM allowance_gives g JOIN users u ON u.id = g.parent_id WHERE g.kid_id = $1 AND g.recorded_at IS NULL ORDER BY g.created_at DESC LIMIT 5`, [kid.id]);
    return { kid: { id: kid.id, nickname: kid.nickname }, gameDate: gd, from, to, range: month ? 'month' : 'week', entries, sum, cats, gives,
      left: all.income - all.spend - all.save, streak: await streakOf(c, kid.id, gd), total: all.n };
  } finally { c.release(); }
}
// 모았어요 기록 → 모으기 저금통에 반영
async function saveToGoal(c, me, g, amount, gd) {
  if (g.status !== 'active') bad('진행 중인 모으기가 아니에요');
  const left = g.target - g.saved - g.help_amount;
  if (left <= 0) bad('이미 목표를 다 모았어요');
  const amt = Math.min(amount, left);
  await c.query(`INSERT INTO goal_deposits (goal_id, user_id, amount, kind, game_date) VALUES ($1,$2,$3,'own',$4)`, [g.id, me.id, amt, gd]);
  const ng = await q1(c, 'UPDATE goals SET saved = saved + $2 WHERE id = $1 RETURNING *', [g.id, amt]);
  await rankPt(c, me, 'goal');
  const done = await checkGoal(c, ng, gd);
  return { goal: { ...ng, status: done ? 'success' : ng.status }, amt, done };
}
const LEDGER_EXP_DAY = 25;
async function ledgerCreate(uid, b) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'kid');
    const kind = ['spend', 'income', 'save'].includes(b.kind) ? b.kind : bad('기록 종류를 골라 주세요');
    let amount = int(b.amount, 1, 1000000, '금액');
    const gd = me.game_date;
    const date = DATE_RE.test(b.date || '') ? b.date : gd;
    if (date > gd || date < addDays(gd, -30)) bad('오늘부터 30일 전까지만 적을 수 있어요');
    let item = str(b.item, 30), category = str(b.category, 10) || (kind === 'income' ? '용돈' : kind === 'save' ? '저금' : '기타');
    let icon = L_ICON.test(b.icon || '') ? b.icon : null;
    const tags = (Array.isArray(b.tags) ? b.tags : []).map((t) => str(t, 12)).filter(Boolean).slice(0, 5);
    const mood = L_MOODS.includes(b.mood) ? b.mood : null;
    let photo = null, goal = null, give = null, saved = null;
    if (b.photoId) {
      if (!UUID.test(b.photoId)) bad('사진을 다시 올려 주세요');
      photo = await q1(c, 'SELECT id FROM ledger_photos WHERE id = $1 AND kid_id = $2', [b.photoId, me.id]);
      if (!photo) bad('사진을 다시 올려 주세요');
    }
    if (kind === 'save' && b.goalId) {
      if (!UUID.test(b.goalId)) bad('없는 모으기예요');
      goal = await lockGoal(c, me, b.goalId);
      if (goal.kid_id !== me.id) bad('내 모으기가 아니에요');
      saved = await saveToGoal(c, me, goal, amount, date);
      amount = saved.amt;
      item = item || goal.name; icon = icon || goal.icon;
    }
    if (kind === 'income' && b.giveId) {
      if (!UUID.test(b.giveId)) bad('없는 기록이에요');
      give = await q1(c, 'SELECT * FROM allowance_gives WHERE id = $1 AND kid_id = $2 AND recorded_at IS NULL FOR UPDATE', [b.giveId, me.id]);
      if (!give) bad('이미 적은 용돈이에요');
      await c.query('UPDATE allowance_gives SET recorded_at = now() WHERE id = $1', [give.id]);
      if (give.request_id) await c.query(`UPDATE allowance_requests SET status = 'received' WHERE id = $1`, [give.request_id]);
    }
    if (!item) item = kind === 'income' ? (str(b.source, 20) || '용돈') : kind === 'save' ? '저금' : '';
    if (!item) bad('무엇을 샀는지 골라 주세요');
    const e = await q1(c, `INSERT INTO ledger_entries (kid_id, kind, category, item, icon, amount, need_want, source, mood, memo, tags, photo_id, goal_id, give_id, entry_date)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`,
    [me.id, kind, category, item, icon, amount, kind === 'spend' ? (b.needWant === 'need' ? 'need' : 'want') : null,
      kind === 'income' ? str(b.source, 20) || null : null, mood, str(b.memo, 60) || null, tags, photo?.id || null, goal?.id || null, give?.id || null, date]);
    // 오늘 첫 기록에 경험치를 더 줘요 (금액과 상관없이). 지난 날짜 몰아 적기·반복 적기로 쌓지 못하게 하루 25까지만
    const first = date === gd && (await q1(c, 'SELECT count(*)::int n FROM ledger_entries WHERE kid_id = $1 AND entry_date = $2', [me.id, date])).n === 1;
    const today = (await q1(c, `SELECT COALESCE(sum(amount), 0)::int n FROM exp_events WHERE user_id = $1 AND source = 'ledger' AND game_date = $2`, [me.id, gd])).n;
    const exp = await addExp(c, me, Math.max(0, Math.min(first ? 10 : 3, LEDGER_EXP_DAY - today)), 'ledger', gd);
    await rankPt(c, me, 'ledger');
    await mission(c, me.family_id, 'ledger');
    const verb = { spend: '썼어요', income: '받았어요', save: '모았어요' }[kind];
    await notifyParents(c, me.family_id, 'ledger', `${ga(me.nickname)} 기입장에 적었어요`, `${item} ${amount.toLocaleString()}원 ${verb}`, 'ledger', gd);
    return { entry: e, exp, streak: await streakOf(c, me.id, gd), goal: saved?.goal || null, success: !!saved?.done };
  });
}
async function ledgerDelete(uid, _b, id) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'kid');
    const e = await q1(c, 'SELECT * FROM ledger_entries WHERE id = $1 AND kid_id = $2 FOR UPDATE', [id, me.id]);
    if (!e) bad('없는 기록이에요');
    if (e.goal_id) {
      // 끝난 모으기(성공·구매·그만둠)에 들어간 기록은 지우면 모은 금액과 기입장이 어긋나요
      const g = await q1(c, 'SELECT status FROM goals WHERE id = $1 FOR UPDATE', [e.goal_id]);
      if (g && (e.from_goal || g.status !== 'active')) bad('끝난 모으기 기록은 지울 수 없어요');
      if (g && e.kind === 'save') {
        await c.query(`UPDATE goals SET saved = GREATEST(saved - $2, 0) WHERE id = $1`, [e.goal_id, e.amount]);
        await c.query(`DELETE FROM goal_deposits WHERE id = (SELECT id FROM goal_deposits WHERE goal_id = $1 AND user_id = $2 AND kind = 'own' AND amount = $3 ORDER BY created_at DESC LIMIT 1)`, [e.goal_id, me.id, e.amount]);
      }
    }
    if (e.give_id) {
      const g = await q1(c, 'UPDATE allowance_gives SET recorded_at = NULL WHERE id = $1 RETURNING request_id', [e.give_id]);
      if (g?.request_id) await c.query(`UPDATE allowance_requests SET status = CASE WHEN answer_amount IS NULL THEN 'approved' ELSE 'adjusted' END::areq_status WHERE id = $1 AND status = 'received'`, [g.request_id]);
    }
    await c.query('DELETE FROM ledger_entries WHERE id = $1', [e.id]);
    if (e.photo_id) await c.query('DELETE FROM ledger_photos WHERE id = $1', [e.photo_id]);
    return { ok: true };
  });
}
async function ledgerReact(uid, b, id) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'parent');
    const emoji = ['👍', '❤️', '👏', '🤔', '😮'].includes(b.emoji) ? b.emoji : '👍';
    const e = await q1(c, `SELECT e.id, e.kid_id, e.item FROM ledger_entries e JOIN users u ON u.id = e.kid_id WHERE e.id = $1 AND u.family_id = $2`, [id, me.family_id]);
    if (!e) bad('없는 기록이에요');
    await c.query(`INSERT INTO ledger_reactions (entry_id, parent_id, emoji) VALUES ($1,$2,$3)
      ON CONFLICT (entry_id) DO UPDATE SET emoji = EXCLUDED.emoji, parent_id = EXCLUDED.parent_id`, [e.id, me.id, emoji]);
    await notify(c, e.kid_id, 'reaction', `${ga(nm(me))} '${e.item}' 기록에 ${emoji}를 남겼어요`, null, 'ledger', me.game_date);
    return { ok: true };
  });
}
// 물건 사진: 브라우저에서 줄이고(EXIF 제거) JPEG/PNG/WebP 로만 받아요. 가족만 볼 수 있어요
const PHOTO_MAX = 700 * 1024;
const PHOTO_MAGIC = { 'image/jpeg': [0xff, 0xd8, 0xff], 'image/png': [0x89, 0x50, 0x4e, 0x47], 'image/webp': [0x52, 0x49, 0x46, 0x46] };
async function photoUpload(uid, b) {
  const m = String(b.data || '').match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) bad('사진 파일만 올릴 수 있어요');
  const buf = Buffer.from(m[2], 'base64');
  if (!buf.length || buf.length > PHOTO_MAX) bad('사진이 너무 커요');
  if (!PHOTO_MAGIC[m[1]].every((x, i) => buf[i] === x)) bad('사진 파일만 올릴 수 있어요');
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'kid');
    const n = (await q1(c, `SELECT count(*)::int n FROM ledger_photos WHERE kid_id = $1 AND created_at > now() - interval '1 day'`, [me.id])).n;
    if (n >= 30) bad('오늘은 사진을 너무 많이 올렸어요. 내일 다시 올려 주세요');
    const r = await q1(c, 'INSERT INTO ledger_photos (kid_id, mime, data, size) VALUES ($1,$2,$3,$4) RETURNING id', [me.id, m[1], buf, buf.length]);
    return { id: r.id };
  });
}
async function photoGet(uid, id) {
  const c = await pool.connect();
  try {
    const me = await ctx(c, uid);
    const p = await q1(c, 'SELECT p.mime, p.data FROM ledger_photos p JOIN users u ON u.id = p.kid_id WHERE p.id = $1 AND u.family_id = $2 AND (p.kid_id = $3 OR $4)', [id, me.family_id, me.id, me.role === 'parent']); // 사진은 본인과 보호자만 (형제끼리는 못 봐요)
    if (!p) throw new HttpError(404, '없는 사진이에요');
    return { src: `data:${p.mime};base64,${p.data.toString('base64')}` };
  } finally { c.release(); }
}

/* ───────── 용돈 부탁 카드 (용돈 요청 · 정보 전달용) / 용돈 줬어요 기록 ───────── */
async function areqList(uid, qs) {
  const c = await pool.connect();
  try {
    const me = await ctx(c, uid);
    const kidId = me.role === 'kid' ? me.id : qs.get('kid') ? (await kidOf(c, me, qs.get('kid'))).id : null;
    return qa(c, `SELECT r.*, r.need_by::text AS need_by, r.game_date::text AS date, u.nickname AS kid_name, u.avatar AS kid_avatar, COALESCE(d.call_name, d.nickname) AS decided_name
      FROM allowance_requests r JOIN users u ON u.id = r.kid_id LEFT JOIN users d ON d.id = r.decided_by
      WHERE r.family_id = $1 AND ($2::uuid IS NULL OR r.kid_id = $2) ORDER BY (r.status = 'pending') DESC, r.created_at DESC LIMIT 30`, [me.family_id, kidId]);
  } finally { c.release(); }
}
async function giveRow(c, parent, kid, amount, source, memo, gd, requestId = null) {
  return q1(c, `INSERT INTO allowance_gives (kid_id, parent_id, amount, source, memo, request_id, game_date) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [kid.id, parent.id, amount, source, memo || null, requestId, gd]);
}
async function areqCreate(uid, b) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'kid');
    const amount = int(b.amount, 100, 500000, '금액');
    const reason = str(b.reason, 30); if (!reason) bad('왜 필요한지 골라 주세요');
    const needBy = DATE_RE.test(b.needBy || '') ? b.needBy : null;
    if (needBy && needBy < me.game_date) bad('필요한 날은 오늘 이후로 골라 주세요');
    const ps = await parentsOf(c, me.family_id);
    if (!ps.length) bad('보호자와 연결해야 용돈 부탁 카드를 보낼 수 있어요');
    if ((await q1(c, `SELECT count(*)::int n FROM allowance_requests WHERE kid_id = $1 AND status = 'pending'`, [me.id])).n >= 3) bad('답을 기다리는 카드가 3장 있어요. 답이 오면 다시 보내요');
    const r = await q1(c, `INSERT INTO allowance_requests (kid_id, family_id, amount, reason, memo, need_by, game_date) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [me.id, me.family_id, amount, reason, str(b.memo, 100) || null, needBy, me.game_date]);
    if (!ps.some((p) => !p.is_bot)) { // 체험용 자동 보호자: 바로 들어줘요
      await c.query(`UPDATE allowance_requests SET status = 'approved', decided_by = $2, decided_at = now(), reply = $3 WHERE id = $1`, [r.id, ps[0].id, '좋아, 잘 쓰고 기입장에 꼭 적어줘!']);
      await giveRow(c, ps[0], me, amount, '부탁한 용돈', reason, me.game_date, r.id);
      return { auto: true, from: nm(ps[0]) };
    }
    await notifyParents(c, me.family_id, 'allow_req', `${ga(me.nickname)} 용돈 부탁 카드를 보냈어요`, `${reason}, ${amount.toLocaleString()}원`, 'requests', me.game_date);
    return { auto: false, id: r.id };
  });
}
const REQ_REJECT = ['받은 용돈으로 사 보자', '지금 꼭 필요한 건 아닌 것 같아', '같이 모아서 사 보자', '비슷한 게 이미 있어', '조금 더 생각해 보고 다시 얘기하자'];
async function areqDecide(uid, b, id) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'parent');
    const r = await q1(c, `SELECT * FROM allowance_requests WHERE id = $1 AND family_id = $2 FOR UPDATE`, [id, me.family_id]);
    if (!r) bad('없는 카드예요'); if (r.status !== 'pending') bad('이미 답한 카드예요');
    const act = ['approve', 'adjust', 'reject'].includes(b.action) ? b.action : bad('답을 골라 주세요');
    const reply = str(b.reply, 200) || null;
    const kid = await q1(c, 'SELECT * FROM users WHERE id = $1', [r.kid_id]);
    if (act === 'reject') {
      const reason = str(b.reason, 30) || '조금 더 생각해 보고 다시 얘기하자';
      await c.query(`UPDATE allowance_requests SET status = 'rejected', reject_reason = $2, reply = $3, decided_by = $4, decided_at = now() WHERE id = $1`, [r.id, reason, reply, me.id]);
      await notify(c, kid.id, 'allow_req', `${ga(nm(me))} 용돈 부탁 카드에 답했어요`, `${reason}${reply ? ', ' + reply : ''}`, 'requests', me.game_date);
    } else {
      const amt = act === 'adjust' ? int(b.amount, 100, r.amount, '금액') : r.amount;
      await c.query(`UPDATE allowance_requests SET status = $2, answer_amount = $3, reply = $4, decided_by = $5, decided_at = now() WHERE id = $1`,
        [r.id, act === 'adjust' ? 'adjusted' : 'approved', act === 'adjust' ? amt : null, reply, me.id]);
      await giveRow(c, me, kid, amt, '부탁한 용돈', r.reason, me.game_date, r.id);
      await notify(c, kid.id, 'allow_req', act === 'adjust' ? `${ga(nm(me))} ${amt.toLocaleString()}원만 준대요` : `${ga(nm(me))} 용돈 부탁 카드를 들어줬어요`, '받으면 기입장에 적어요', 'ledger', me.game_date);
    }
    await mission(c, me.family_id, 'reply');
    return { ok: true };
  });
}
async function areqCancel(uid, _b, id) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'kid');
    const r = await q1(c, `UPDATE allowance_requests SET status = 'canceled' WHERE id = $1 AND kid_id = $2 AND status = 'pending' RETURNING id`, [id, me.id]);
    if (!r) bad('취소할 수 없는 카드예요');
    return { ok: true };
  });
}
// 보호자: "용돈 줬어요" 기록 (돈은 실제로 직접 주고, 앱에는 기록만)
async function giveCreate(uid, b) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'parent');
    const kid = await kidOf(c, me, b.kidId);
    const amount = int(b.amount, 100, 1000000, '금액');
    const source = str(b.source, 20) || '용돈';
    await giveRow(c, me, kid, amount, source, str(b.memo, 60), me.game_date);
    await notify(c, kid.id, 'give', `${ga(nm(me))} ${source} ${amount.toLocaleString()}원을 줬대요`, '받았으면 기입장에 적어요', 'ledger', me.game_date);
    await mission(c, me.family_id, 'give');
    return { ok: true };
  });
}
async function giveDismiss(uid, _b, id) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'kid');
    const g = await q1(c, 'UPDATE allowance_gives SET recorded_at = now() WHERE id = $1 AND kid_id = $2 AND recorded_at IS NULL RETURNING parent_id, amount', [id, me.id]);
    if (!g) bad('이미 정리된 카드예요');
    await notify(c, g.parent_id, 'give', `${ga(me.nickname)} 용돈 ${g.amount.toLocaleString()}원을 아직 못 받았대요`, null, 'ledger', me.game_date);
    return { ok: true };
  });
}

/* ───────── 용돈 계약 ───────── */
async function getContract(uid, qs) {
  const c = await pool.connect();
  try {
    const me = await ctx(c, uid);
    const kid = me.role === 'kid' ? me : await member(c, me, qs.get('kid'));
    return (await q1(c, `SELECT * FROM contracts WHERE kid_id = $1 AND status <> 'ended'`, [kid.id])) || null;
  } finally { c.release(); }
}
async function saveContract(uid, b) {
  return tx(async (c) => {
    const me = await ctx(c, uid);
    const kid = me.role === 'kid' ? me : await member(c, me, b.kidId);
    needRole(kid, 'kid');
    const amount = int(b.amount, 1000, 200000, '용돈');
    const cycle = CYCLE_DAYS[b.cycle] ? b.cycle : 'weekly';
    const payDow = int(b.payDow ?? 1, 0, 6, '요일');
    const rules = (Array.isArray(b.rules) ? b.rules : []).map((r) => str(r, 60)).filter(Boolean).slice(0, 5);
    const byParent = me.role === 'parent';
    if (!byParent && !(await parentsOf(c, me.family_id)).length) bad('보호자와 연결해야 용돈 계약을 할 수 있어요');
    const old = await q1(c, `SELECT * FROM contracts WHERE kid_id = $1 AND status <> 'ended' FOR UPDATE`, [kid.id]);
    const snap = { amount, cycle, payDow, rules };
    let ct;
    if (old) {
      ct = await q1(c, `UPDATE contracts SET amount=$2, cycle=$3, pay_dow=$4, rules=$5, version=version+1, last_by=$6, message=$7,
          status=$8, kid_signed_at=$9, parent_signed_at=$10 WHERE id=$1 RETURNING *`,
      [old.id, amount, cycle, payDow, JSON.stringify(rules), me.id, str(b.message, 200) || null, byParent ? 'sent' : 'proposed', byParent ? null : new Date(), byParent ? new Date() : null]);
    } else {
      ct = await q1(c, `INSERT INTO contracts (family_id, kid_id, status, amount, cycle, pay_dow, rules, last_by, kid_signed_at, parent_signed_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [me.family_id, kid.id, byParent ? 'sent' : 'proposed', amount, cycle, payDow, JSON.stringify(rules), me.id, byParent ? null : new Date(), byParent ? new Date() : null]);
    }
    await c.query('INSERT INTO contract_versions (contract_id, version, snapshot, author_id) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING', [ct.id, ct.version, snap, me.id]);
    if (byParent) {
      if (kid.is_bot) return finishSign(c, ct, me.game_date, kid);
      await notify(c, kid.id, 'contract', `${ga(nm(me))} 용돈 계약서를 보냈어요`, '확인하고 서명해 주세요', 'contract', me.game_date);
    } else {
      const ps = await parentsOf(c, me.family_id);
      if (!ps.some((p) => !p.is_bot)) return finishSign(c, ct, me.game_date, ps[0]);
      await notifyParents(c, me.family_id, 'contract', `${ga(me.nickname)} 용돈 계약을 제안했어요`, `${amount.toLocaleString()}원, ${{ weekly: '매주', biweekly: '2주마다', monthly: '매달' }[cycle]}`, 'contract', me.game_date);
    }
    return ct;
  });
}
async function finishSign(c, ct, gd, signer) {
  const next = nextDow(gd, ct.pay_dow);
  const r = await q1(c, `UPDATE contracts SET status='signed', kid_signed_at=COALESCE(kid_signed_at, now()), parent_signed_at=COALESCE(parent_signed_at, now()), next_pay_date=$2
    WHERE id=$1 RETURNING *`, [ct.id, next]);
  await notify(c, ct.kid_id, 'contract', '용돈 계약 완료!', `${next.slice(5).replace('-', '/')}부터 용돈날마다 알려줄게요`, 'contract', gd);
  await mission(c, ct.family_id, 'contract');
  if (signer?.is_bot) r.autoSignedBy = nm(signer);
  return r;
}
async function signContract(uid) {
  return tx(async (c) => {
    const me = await ctx(c, uid);
    const ct = me.role === 'kid'
      ? await q1(c, `SELECT * FROM contracts WHERE kid_id = $1 AND status = 'sent' FOR UPDATE`, [me.id])
      : await q1(c, `SELECT * FROM contracts WHERE family_id = $1 AND status = 'proposed' ORDER BY created_at DESC LIMIT 1 FOR UPDATE`, [me.family_id]);
    if (!ct) bad('서명할 계약서가 없어요');
    const r = await finishSign(c, ct, me.game_date);
    if (me.role === 'kid') await notifyParents(c, me.family_id, 'contract', `${ga(me.nickname)} 계약서에 서명했어요`, null, 'contract', me.game_date);
    return r;
  });
}

/* ───────── 모으기 ───────── */
async function goalList(uid, qs) {
  const c = await pool.connect();
  try {
    const me = await ctx(c, uid);
    const kidFilter = me.role === 'kid' ? me.id : qs.get('kid');
    if (kidFilter) await member(c, me, kidFilter);
    return qa(c, `SELECT g.*, u.nickname AS kid_name,
        (SELECT json_agg(json_build_object('id', cc.id, 'sticker', cc.sticker, 'message', cc.message, 'read', cc.read_at IS NOT NULL, 'from', COALESCE(fu.call_name, fu.nickname)) ORDER BY cc.created_at DESC)
          FROM cheer_cards cc JOIN users fu ON fu.id = cc.from_id WHERE cc.goal_id = g.id) AS cheers,
        EXISTS (SELECT 1 FROM reflections r WHERE r.goal_id = g.id AND r.user_id = $2) AS reflected
      FROM goals g JOIN users u ON u.id = g.kid_id
      WHERE g.family_id = $1 AND ($3::uuid IS NULL OR g.kid_id = $3)
      ORDER BY (g.status IN ('active','requested','success')) DESC, g.created_at DESC`, [me.family_id, me.id, kidFilter || null]);
  } finally { c.release(); }
}
async function checkGoal(c, g, gd) {
  if (g.status !== 'active' || g.saved + g.help_amount < g.target) return null;
  await c.query(`UPDATE goals SET status = 'success' WHERE id = $1`, [g.id]);
  const kid = await q1(c, 'SELECT * FROM users WHERE id = $1', [g.kid_id]);
  const exp = await addExp(c, kid, 100, 'goal', gd);
  await rankPt(c, kid, 'goal_done');
  await notify(c, kid.id, 'goal', `모으기 성공! ${g.name}`, '목표 금액을 모두 모았어요', 'moa', gd);
  await notifyParents(c, g.family_id, 'goal', `${ga(kid.nickname)} '${g.name}' 모으기에 성공했어요`, null, 'moa', gd);
  return exp;
}
async function approveGoal(c, g, parent, help, gd) {
  help = Math.min(help, Math.floor(g.target / 2)); // 보태줄게: 약속 기록 (돈이 오가지 않아요)
  if (help > 0) await c.query(`INSERT INTO goal_deposits (goal_id, user_id, amount, kind, game_date) VALUES ($1,$2,$3,'help',$4)`, [g.id, parent.id, help, gd]);
  const ng = await q1(c, `UPDATE goals SET status='active', help_amount=$2 WHERE id=$1 RETURNING *`, [g.id, help]);
  await notify(c, g.kid_id, 'goal', `${ga(nm(parent))} '${g.name}' 모으기를 승인했어요`, help ? `${help.toLocaleString()}원을 보태준대요` : '이제 모으기를 시작해요', 'moa', gd);
  await checkGoal(c, ng, gd);
  return ng;
}
async function createGoal(uid, b) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'kid');
    const name = str(b.name, 30); if (!name) bad('목표 이름을 입력해 주세요');
    const target = int(b.target, 1000, 2000000, '목표 금액');
    const days = int(b.days, 3, 120, '기간');
    const help = int(b.help ?? 0, 0, target, '지원 요청 금액');
    const productId = b.productId ? int(b.productId, 1, 1e6, '상품') : null;
    const ps = await parentsOf(c, me.family_id);
    if (!ps.length) bad('보호자와 연결해야 모으기를 시작할 수 있어요');
    const active = (await q1(c, `SELECT count(*)::int n FROM goals WHERE kid_id=$1 AND status IN ('requested','active')`, [me.id])).n;
    if (active >= 3) bad('모으기는 최대 3개까지 진행할 수 있어요');
    const g = await q1(c, `INSERT INTO goals (kid_id, family_id, with_type, product_id, name, category, icon, target, help_amount, start_date, end_date, status, pending_change)
      VALUES ($1,$2,'parent',$3,$4,$5,$6,$7,0,$8,$9,'requested',$10) RETURNING *`,
    [me.id, me.family_id, productId, name, str(b.category, 10, '기타'), str(b.icon, 40, 'o_box'), target, me.game_date, addDays(me.game_date, days), JSON.stringify({ helpRequest: help })]);
    await mission(c, me.family_id, 'goal');
    if (!ps.some((p) => !p.is_bot)) {
      const ng = await approveGoal(c, g, ps[0], help, me.game_date);
      return { ...ng, autoApprovedBy: nm(ps[0]) };
    }
    await notifyParents(c, me.family_id, 'goal_req', `${ga(me.nickname)} '${name}' 모으기를 요청했어요`, `목표 ${target.toLocaleString()}원, 보태 줄 돈 ${help.toLocaleString()}원`, 'moa', me.game_date);
    return g;
  });
}
async function lockGoal(c, me, id) {
  const g = await q1(c, 'SELECT * FROM goals WHERE id = $1 AND family_id = $2 FOR UPDATE', [id, me.family_id]);
  if (!g) bad('없는 모으기예요');
  return g;
}
async function goalApprove(uid, b, id) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'parent');
    const g = await lockGoal(c, me, id); if (g.status !== 'requested') bad('이미 처리된 요청이에요');
    return approveGoal(c, g, me, int(b.help ?? 0, 0, g.target, '지원 금액'), me.game_date);
  });
}
async function goalReject(uid, b, id) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'parent');
    const g = await lockGoal(c, me, id); if (g.status !== 'requested') bad('이미 처리된 요청이에요');
    await c.query(`UPDATE goals SET status='rejected', reject_reason=$2, reject_message=$3 WHERE id=$1`, [g.id, str(b.reason, 30) || '다시 이야기해보자', str(b.message, 200) || null]);
    await notify(c, g.kid_id, 'goal', `'${g.name}' 모으기가 거절됐어요`, str(b.message, 100) || str(b.reason, 30), 'moa', me.game_date);
    return { ok: true };
  });
}
async function goalDeposit(uid, b, id) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'kid');
    const g = await lockGoal(c, me, id); if (g.kid_id !== me.id) bad('내 모으기가 아니에요');
    const r = await saveToGoal(c, me, g, int(b.amount, 1, 2000000, '금액'), me.game_date);
    await c.query(`INSERT INTO ledger_entries (kid_id, kind, category, item, icon, amount, mood, memo, goal_id, entry_date) VALUES ($1,'save','저금',$2,$3,$4,$5,$6,$7,$8)`,
      [me.id, g.name, g.icon, r.amt, L_MOODS.includes(b.mood) ? b.mood : null, str(b.memo, 60) || null, g.id, me.game_date]);
    const exp = await addExp(c, me, 5, 'goal', me.game_date);
    await rankPt(c, me, 'ledger');
    await mission(c, me.family_id, 'ledger');
    return { goal: r.goal, deposited: r.amt, exp: r.done || exp, success: !!r.done };
  });
}
async function goalCheer(uid, b, id) {
  return tx(async (c) => {
    const me = await ctx(c, uid);
    const g = await lockGoal(c, me, id); if (g.kid_id === me.id) bad('내 모으기에는 응원을 보낼 수 없어요');
    const msg = str(b.message, 100); if (!msg) bad('응원 메시지를 써 주세요');
    await c.query('INSERT INTO cheer_cards (goal_id, from_id, sticker, message, game_date) VALUES ($1,$2,$3,$4,$5)', [g.id, me.id, (/^c:(fire|wow|proud|almost|best|party|custom)$/.test(b.sticker) ? b.sticker : 'c:fire'), msg, me.game_date]);
    await notify(c, g.kid_id, 'cheer', `${ga(nm(me))} 응원 카드를 보냈어요`, msg, 'moa', me.game_date);
    return { ok: true };
  });
}
async function cheerRead(uid, _b, id) {
  return tx(async (c) => {
    const me = await ctx(c, uid);
    await c.query(`UPDATE cheer_cards cc SET read_at = now() FROM goals g WHERE cc.goal_id = g.id AND g.id = $1 AND g.kid_id = $2 AND cc.read_at IS NULL`, [id, me.id]);
    return { ok: true };
  });
}
async function goalAbandon(uid, _b, id) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'kid');
    const g = await lockGoal(c, me, id); if (g.kid_id !== me.id) bad('내 모으기가 아니에요'); if (!['active', 'requested'].includes(g.status)) bad('그만둘 수 없는 상태예요');
    await c.query(`UPDATE goals SET status='abandoned' WHERE id=$1`, [g.id]);
    return { ok: true, saved: g.saved };
  });
}
async function goalBuy(uid, _b, id) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'kid');
    const g = await lockGoal(c, me, id); if (g.kid_id !== me.id) bad('내 모으기가 아니에요'); if (g.status !== 'success') bad('성공한 모으기만 살 수 있어요');
    await c.query(`UPDATE goals SET status='purchased' WHERE id=$1`, [g.id]);
    // 모은 돈으로 산 것 → 기입장 '썼어요'에 따로 표시 (주간 소비 합계에는 안 넣어요)
    await c.query(`INSERT INTO ledger_entries (kid_id, kind, category, item, icon, amount, need_want, goal_id, from_goal, entry_date) VALUES ($1,'spend',$2,$3,$4,$5,'want',$6,true,$7)`,
      [me.id, g.category.slice(0, 10), g.name, g.icon, g.saved + g.help_amount, g.id, me.game_date]);
    await notifyParents(c, me.family_id, 'goal', `${ga(me.nickname)} 모은 돈으로 '${g.name}'${pp(g.name, '을', '를')} 샀어요`, null, 'moa', me.game_date);
    return { ok: true };
  });
}
async function goalReflect(uid, b, id) {
  return tx(async (c) => {
    const me = await ctx(c, uid);
    const g = await lockGoal(c, me, id);
    if (me.role === 'kid' && g.kid_id !== me.id) bad('내 모으기가 아니에요');
    if (!['success', 'fail', 'purchased'].includes(g.status)) bad('끝난 모으기만 돌아볼 수 있어요');
    const mood = ['happy', 'worried', 'proud', 'meh'].includes(b.mood) ? b.mood : 'happy';
    const r = await c.query(`INSERT INTO reflections (goal_id, user_id, mood, answers) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING`, [g.id, me.id, mood, b.answers || {}]);
    const exp = r.rowCount && me.role === 'kid' ? await addExp(c, me, 30, 'goal', me.game_date) : { exp: 0 };
    return { ok: true, exp };
  });
}

/* ───────── 퀴즈 ───────── */
// 지금 풀 퀴즈판: 가족 날짜의 달까지 발행된 판 중 가장 최근 것, 같은 달이면 내 나이대 전용 판 먼저
export const liveSetSql = `SELECT id FROM quiz_sets WHERE status = 'published' AND (age_band IS NULL OR age_band = $2)
  ORDER BY (month <= $1) DESC, CASE WHEN month <= $1 THEN month END DESC, month, (age_band IS NULL), id DESC LIMIT 1`;
async function quizBoard(uid) {
  const c = await pool.connect();
  try {
    const me = await ctx(c, uid);
    const set = await q1(c, liveSetSql, [me.game_date.slice(0, 7), me.age_band || null]);
    if (!set) return [];
    return qa(c, `SELECT q.id, q.tile, q.category, q.kind, q.question, q.options, q.exp, q.image, a.correct, a.answer AS my_answer,
        CASE WHEN a.id IS NOT NULL THEN q.answer END AS answer, CASE WHEN a.id IS NOT NULL THEN q.explanation END AS explanation
      FROM quizzes q LEFT JOIN LATERAL (SELECT * FROM quiz_answers x WHERE x.quiz_id = q.id AND x.user_id = $1 AND NOT x.retry ORDER BY x.correct DESC, x.created_at DESC LIMIT 1) a ON true
      WHERE q.set_id = $2 ORDER BY q.tile`, [me.id, set.id]);
  } finally { c.release(); }
}
async function quizAnswer(uid, b, id) {
  return tx(async (c) => {
    const me = await ctx(c, uid);
    const q = await q1(c, `SELECT q.* FROM quizzes q JOIN quiz_sets s ON s.id = q.set_id WHERE q.id = $1 AND s.status IN ('published', 'archived')`, [int(id, 1, 1e6, '퀴즈')]);
    if (!q) bad('없는 퀴즈예요');
    const ans = str(b.answer, 300); if (!ans) bad('답을 골라 주세요');
    // OX는 O/X, 객관식은 보기 번호만 받아요 (엉뚱한 값이 관리자 오답 통계에 섞이지 않게)
    if (q.kind === 'ox' && ans !== 'O' && ans !== 'X') bad('O나 X를 골라 주세요');
    if (q.kind === 'choice' && !(/^\d+$/.test(ans) && +ans < (q.options?.length || 0))) bad('보기에서 골라 주세요');
    const correct = q.kind === 'essay' ? ans.length >= 5 : ans === q.answer;
    const attempt = b.attempt === 2 ? 2 : 1;
    // 첫 오답이면 정답을 알려주지 않고 힌트만 주고 다시 고르게 해요 (힌트 효과 통계용으로 기록만 남김)
    if (!correct && q.hint && b.attempt === 1) {
      await c.query('INSERT INTO quiz_answers (user_id, quiz_id, answer, correct, game_date, attempt, retry) VALUES ($1,$2,$3,false,$4,1,true)', [me.id, q.id, ans, me.game_date]);
      return { correct: false, retry: true, hint: q.hint };
    }
    const prev = await q1(c, 'SELECT bool_or(correct) AS ok, count(*)::int n FROM quiz_answers WHERE user_id = $1 AND quiz_id = $2 AND NOT retry', [me.id, q.id]);
    await c.query('INSERT INTO quiz_answers (user_id, quiz_id, answer, correct, in_review, game_date, attempt) VALUES ($1,$2,$3,$4,$5,$6,$7)', [me.id, q.id, ans, correct, !correct, me.game_date, attempt]);
    let exp = { exp: 0 };
    if (!prev.ok) exp = await addExp(c, me, correct ? q.exp : (prev.n ? 0 : 10), 'quiz', me.game_date);
    await mission(c, me.family_id, 'quiz');
    const rank = await rankPt(c, me, correct ? (prev.ok ? 'quiz_re' : 'quiz') : 'quiz_try');
    return { correct, answer: q.answer, explanation: q.explanation, exp, rank };
  });
}

/* ───────── 핀구탐정 (주식) ───────── */
async function priceOf(c, uid, company, before = null) {
  // before(게임 날짜)를 주면 그날 전까지 나온 결과로 계산해요 → 어제 가격
  const n = await q1(c, `SELECT result_pct FROM detective_notes WHERE user_id = $1 AND company_id = $2 AND success IS NOT NULL${before ? ' AND result_on < $3' : ''} ORDER BY result_on DESC LIMIT 1`, before ? [uid, company.id, before] : [uid, company.id]);
  return n ? Math.round(company.base_price * (1 + Number(n.result_pct) / 100)) : company.base_price;
}
async function stockState(uid) {
  const c = await pool.connect();
  try {
    const me = await ctx(c, uid);
    const cases = await qa(c, `SELECT s.id, s.seq, s.unlock_level, s.title, s.news, s.clues, s.bonus_quiz, s.lesson,
        (SELECT json_agg(json_build_object('id', co.id, 'name', co.name, 'image', co.image, 'price', co.base_price, 'info', co.info) ORDER BY co.id)
          FROM case_companies cc JOIN companies co ON co.id = cc.company_id WHERE cc.case_id = s.id) AS companies,
        (SELECT json_agg(row_to_json(n) ORDER BY n.submitted_on, n.id) FROM detective_notes n WHERE n.case_id = s.id AND n.user_id = $1) AS notes
      FROM stock_cases s ORDER BY s.seq`, [me.id]);
    for (const x of cases) { x.notes ||= []; x.note = x.notes[0] || null; x.closed = x.notes.some((n) => n.success !== null); }
    const holdings = [];
    for (const h of await qa(c, `SELECT h.qty, h.avg_price, co.* FROM stock_holdings h JOIN companies co ON co.id = h.company_id WHERE h.user_id = $1 AND h.qty > 0`, [me.id])) {
      holdings.push({ companyId: h.id, name: h.name, image: h.image, qty: h.qty, avgPrice: h.avg_price, price: await priceOf(c, me.id, h), prevPrice: await priceOf(c, me.id, h, me.game_date) });
    }
    const u = await q1(c, 'SELECT mock_balance, stock_ok FROM users WHERE id = $1', [me.id]);
    const ps = await parentsOf(c, me.family_id);
    const requests = await qa(c, `SELECT id, kind, amount, feeling, plan, status, charged, game_date FROM mock_requests WHERE kid_id = $1 ORDER BY id DESC LIMIT 10`, [me.id]);
    return { cases, level: me.level, holdings, balance: u.mock_balance, allowed: u.stock_ok && ps.length > 0, refillUnder: REFILL_UNDER, requests, pending: requests.find((r) => r.status === 'pending') || null,
      mock: true, botParent: ps.length > 0 && !ps.some((p) => !p.is_bot), hasParent: ps.length > 0, gameDate: me.game_date };
  } finally { c.release(); }
}
async function stockSubmit(uid, b) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'kid');
    if (!(await q1(c, 'SELECT stock_ok FROM users WHERE id = $1', [me.id])).stock_ok || !(await parentsOf(c, me.family_id)).length) bad('보호자가 허락하면 주식 탐정을 시작할 수 있어요');
    const caseId = int(b.caseId, 1, 1e6, '사건');
    const s = await q1(c, 'SELECT * FROM stock_cases WHERE id = $1', [caseId]); if (!s) bad('없는 사건이에요');
    if (me.level < s.unlock_level) bad(`Lv.${s.unlock_level}이 되면 열리는 사건이에요`);
    const co = await q1(c, `SELECT co.* FROM companies co JOIN case_companies cc ON cc.company_id = co.id WHERE cc.case_id = $1 AND co.id = $2`, [caseId, int(b.companyId, 1, 1e6, '회사')]);
    if (!co) bad('사건과 관련 없는 회사예요');
    const qty = int(b.qty, 1, 50, '수량');
    const prediction = b.prediction === 'down' ? 'down' : 'up';
    const prev = await qa(c, 'SELECT company_id, success FROM detective_notes WHERE user_id = $1 AND case_id = $2', [me.id, caseId]);
    if (prev.some((n) => n.success !== null)) bad('결과가 나온 사건이에요. 다른 사건을 풀어 봐요');
    if (prev.some((n) => n.company_id === co.id)) bad('이미 이 회사로 추리했어요');
    const cost = co.base_price * qty;
    const bal = await mockMove(c, me.id, -cost);
    const h = await q1(c, 'SELECT qty, avg_price FROM stock_holdings WHERE user_id = $1 AND company_id = $2', [me.id, co.id]);
    const nq = (h?.qty || 0) + qty, avg = Math.round(((h?.qty || 0) * (h?.avg_price || 0) + cost) / nq);
    await c.query(`INSERT INTO stock_holdings (user_id, company_id, qty, avg_price) VALUES ($1,$2,$3,$4)
      ON CONFLICT (user_id, company_id) DO UPDATE SET qty = EXCLUDED.qty, avg_price = EXCLUDED.avg_price`, [me.id, co.id, nq, avg]);
    await c.query(`INSERT INTO trades (user_id, company_id, case_id, side, qty, price, game_date) VALUES ($1,$2,$3,'buy',$4,$5,$6)`, [me.id, co.id, caseId, qty, co.base_price, me.game_date]);
    const clues = (Array.isArray(b.clues) ? b.clues : []).map((x) => str(x, 20)).slice(0, 10);
    await c.query(`INSERT INTO detective_notes (user_id, case_id, company_id, prediction, reason, clues_used, progress, submitted_on, result_on)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`, [me.id, caseId, co.id, prediction, str(b.reason, 200) || null, clues, { quiz: b.quizScore ?? null }, me.game_date, addDays(me.game_date, 1)]);
    const exp = await addExp(c, me, prev.length ? 10 : 40, 'stock', me.game_date);
    await rankPt(c, me, 'case');
    await mission(c, me.family_id, 'stock');
    return { balance: bal, exp, resultOn: addDays(me.game_date, 1) };
  });
}
async function stockSell(uid, b) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'kid');
    const co = await q1(c, 'SELECT * FROM companies WHERE id = $1', [int(b.companyId, 1, 1e6, '회사')]);
    const h = co && await q1(c, 'SELECT * FROM stock_holdings WHERE user_id = $1 AND company_id = $2 FOR UPDATE', [me.id, co.id]);
    if (!h || h.qty < 1) bad('가지고 있는 주식이 없어요');
    const price = await priceOf(c, me.id, co);
    const total = price * h.qty;
    const bal = await mockMove(c, me.id, total);
    await c.query('UPDATE stock_holdings SET qty = 0 WHERE user_id = $1 AND company_id = $2', [me.id, co.id]);
    await c.query(`INSERT INTO trades (user_id, company_id, side, qty, price, game_date) VALUES ($1,$2,'sell',$3,$4,$5)`, [me.id, co.id, h.qty, price, me.game_date]);
    return { balance: bal, total, profit: total - h.avg_price * h.qty };
  });
}

// 보호자: 주식 탐정 허락 + 모의투자금 충전 (연습용 가짜 돈)
async function stockCharge(uid, b) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'parent');
    const kid = await q1(c, `SELECT * FROM users WHERE id = $1 AND family_id = $2 AND role = 'kid' FOR UPDATE`, [str(b.kidId, 40), me.family_id]);
    if (!kid) bad('우리 가족 아이가 아니에요');
    const amount = int(b.amount, 1000, 500000, '금액');
    const first = !kid.stock_ok;
    if (first) await c.query('UPDATE users SET stock_ok = true WHERE id = $1', [kid.id]);
    const bal = await mockMove(c, kid.id, amount);
    await c.query(`UPDATE mock_requests SET status = 'approved', charged = $2, decided_by = $3 WHERE kid_id = $1 AND status = 'pending'`, [kid.id, amount, me.id]);
    await notify(c, kid.id, 'mock_charge', first ? `${ga(nm(me))} 주식 탐정을 허락했어요` : `${ga(nm(me))} 모의투자금을 채워줬어요`,
      `모의투자금 ${amount.toLocaleString()}원으로 수사를 ${first ? '시작해요' : '이어가요'}`, 'stock', me.game_date);
    return { balance: bal, first };
  });
}
// 아이: 기다리는 요청을 보호자에게 다시 알리기 (하루 한 번)
async function stockNudge(uid) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'kid');
    const r = await q1(c, `SELECT kind FROM mock_requests WHERE kid_id = $1 AND status = 'pending' ORDER BY id DESC LIMIT 1`, [me.id]);
    if (!r) bad('기다리는 요청이 없어요');
    const ps = (await parentsOf(c, me.family_id)).filter((p) => !p.is_bot);
    if (!ps.length) bad('보호자와 연결해야 해요');
    if (await q1(c, `SELECT 1 FROM notifications WHERE type = 'mock_nudge' AND game_date = $1 AND user_id = ANY($2) AND title = ANY($3)`, [me.game_date, ps.map((p) => p.id), [`${ga(me.nickname)} 주식 탐정 허락을 기다리고 있어요`, `${ga(me.nickname)} 모의투자금을 기다리고 있어요`]]))
      bad('오늘은 이미 다시 알렸어요. 내일 또 알릴 수 있어요');
    await notifyParents(c, me.family_id, 'mock_nudge', r.kind === 'start' ? `${ga(me.nickname)} 주식 탐정 허락을 기다리고 있어요` : `${ga(me.nickname)} 모의투자금을 기다리고 있어요`,
      '홈에서 요청을 확인해 주세요', 'kid', me.game_date);
    return { ok: true };
  });
}
// 아이: 처음엔 허락 요청, 다 잃으면 투자 일기를 쓰고 다시 요청
async function stockAsk(uid, b) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'kid');
    const u = await q1(c, 'SELECT mock_balance, stock_ok FROM users WHERE id = $1 FOR UPDATE', [me.id]);
    const ps = await parentsOf(c, me.family_id);
    if (!ps.length) bad('보호자와 연결해야 주식 탐정을 할 수 있어요');
    if (await q1(c, `SELECT 1 FROM mock_requests WHERE kid_id = $1 AND status = 'pending'`, [me.id])) bad('이미 요청했어요. 보호자가 확인하면 알려줄게요');
    const kind = u.stock_ok ? 'refill' : 'start';
    let amount = MOCK_START, feeling = '', plan = '';
    if (kind === 'refill') {
      if (u.mock_balance >= REFILL_UNDER) bad(`모의투자금이 ${REFILL_UNDER.toLocaleString()}원 아래로 떨어지면 채워달라고 할 수 있어요`);
      amount = int(b.amount, 1000, 100000, '금액');
      feeling = str(b.feeling, 300); plan = str(b.plan, 200);
      if (feeling.length < 10) bad('느낀 점을 10글자 이상 써줘');
      if (plan.length < 5) bad('다음 계획을 5글자 이상 써줘');
    }
    const human = ps.some((p) => !p.is_bot);
    const r = await q1(c, `INSERT INTO mock_requests (kid_id, family_id, kind, amount, feeling, plan, game_date) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
      [me.id, me.family_id, kind, amount, feeling, plan, me.game_date]);
    if (human) {
      await notifyParents(c, me.family_id, 'mock_req',
        kind === 'start' ? `${ga(me.nickname)} 주식 탐정을 해보고 싶대요` : `${ga(me.nickname)} 투자 일기를 쓰고 모의투자금을 요청했어요`,
        kind === 'start' ? '허락하고 모의투자금을 주면 시작할 수 있어요' : `"${feeling}"`, 'kid', me.game_date);
      return { auto: false, kind };
    }
    // 체험용 자동 보호자: 바로 허락/충전
    const bot = ps[0];
    if (kind === 'start') await c.query('UPDATE users SET stock_ok = true WHERE id = $1', [me.id]);
    const bal = await mockMove(c, me.id, amount);
    await c.query(`UPDATE mock_requests SET status = 'approved', charged = $2, decided_by = $3 WHERE id = $1`, [r.id, amount, bot.id]);
    return { auto: true, kind, from: nm(bot), amount, balance: bal };
  });
}

/* ───────── 소비일기 ───────── */
// 이번 주에 소비가 없고 지난주 일기를 안 썼으면 지난주를 대상으로
async function diaryWeek(c, kidId, gd) {
  const cur = monday(gd), prev = addDays(cur, -7);
  const n = async (ws) => (await q1(c, 'SELECT count(*)::int n FROM ledger_entries WHERE kid_id = $1 AND entry_date BETWEEN $2 AND $3', [kidId, ws, addDays(ws, 6)])).n;
  if (await n(cur)) return cur;
  const wrote = await q1(c, `SELECT 1 FROM diaries WHERE kid_id = $1 AND type = 'spend' AND period_start = $2`, [kidId, prev]);
  return !wrote && await n(prev) ? prev : cur;
}
async function diaryState(uid, qs) {
  const c = await pool.connect();
  try {
    const me = await ctx(c, uid);
    const kid = me.role === 'kid' ? me : await member(c, me, qs.get('kid'));
    needRole(kid, 'kid');
    const ws = await diaryWeek(c, kid.id, me.game_date), we = addDays(ws, 6);
    const items = await qa(c, `SELECT id, amount AS price, category, need_want, entry_date AS game_date, item AS name, icon AS image, mood, memo
      FROM ledger_entries WHERE kid_id = $1 AND kind = 'spend' AND NOT from_goal AND entry_date BETWEEN $2 AND $3 ORDER BY entry_date, created_at`, [kid.id, ws, we]);
    const sum = await q1(c, `SELECT ${sumSql} FROM ledger_entries WHERE kid_id = $1 AND entry_date BETWEEN $2 AND $3`, [kid.id, ws, we]);
    const list = await qa(c, `SELECT d.*, (SELECT json_agg(json_build_object('emoji', r.emoji, 'comment', r.comment, 'from', COALESCE(u.call_name, u.nickname)))
        FROM diary_reactions r JOIN users u ON u.id = r.parent_id WHERE r.diary_id = d.id) AS reactions
      FROM diaries d WHERE d.kid_id = $1 ORDER BY d.period_start DESC, d.created_at DESC LIMIT 20`, [kid.id]);
    return { weekStart: ws, weekEnd: we, items, sum, written: list.some((d) => d.type === 'spend' && d.period_start === ws), diaries: list };
  } finally { c.release(); }
}
async function diaryWrite(uid, b) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'kid');
    const ws = await diaryWeek(c, me.id, me.game_date);
    const items = await qa(c, `SELECT amount AS price, category, need_want, item AS name FROM ledger_entries
      WHERE kid_id = $1 AND kind = 'spend' AND NOT from_goal AND entry_date BETWEEN $2 AND $3`, [me.id, ws, addDays(ws, 6)]);
    const sm = await q1(c, `SELECT ${sumSql} FROM ledger_entries WHERE kid_id = $1 AND entry_date BETWEEN $2 AND $3`, [me.id, ws, addDays(ws, 6)]);
    const byCat = {}; let need = 0, want = 0;
    for (const i of items) { byCat[i.category] = (byCat[i.category] || 0) + i.price; i.need_want === 'need' ? need += i.price : want += i.price; }
    const summary = { total: need + want, count: items.length, byCat, need, want, income: sm.income, save: sm.save, best: b.best ? str(b.best, 30) : null };
    const mood = ['happy', 'worried', 'proud', 'meh'].includes(b.mood) ? b.mood : 'meh';
    const answers = {}; for (const [k, v] of Object.entries(b.answers || {}).slice(0, 5)) answers[str(k, 10)] = str(v, 300);
    let d;
    try {
      d = await q1(c, `INSERT INTO diaries (kid_id, type, period_start, summary, answers, mood) VALUES ($1,'spend',$2,$3,$4,$5) RETURNING *`, [me.id, ws, summary, answers, mood]);
    } catch (e) { if (e.code === '23505') bad('이번 주 일기는 이미 썼어요'); throw e; }
    const exp = await addExp(c, me, 40, 'diary', me.game_date);
    await rankPt(c, me, 'diary');
    await notifyParents(c, me.family_id, 'diary', `${ga(me.nickname)} 주간 일기를 썼어요`, '읽고 리액션을 남겨주세요', 'kid', me.game_date);
    await mission(c, me.family_id, 'diary');
    const ps = await parentsOf(c, me.family_id);
    if (ps.length && !ps.some((p) => !p.is_bot)) {
      await c.query('INSERT INTO diary_reactions (diary_id, parent_id, emoji, comment) VALUES ($1,$2,$3,$4)', [d.id, ps[0].id, '❤️', '솔직하게 써줘서 고마워! 다음 주도 같이 계획해보자']);
      await notify(c, me.id, 'reaction', `${ga(nm(ps[0]))} 일기에 답장을 남겼어요`, '솔직하게 써줘서 고마워!', 'diary', me.game_date);
    }
    return { diary: d, exp };
  });
}
async function diaryReact(uid, b, id) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'parent');
    const d = await q1(c, 'SELECT d.* FROM diaries d JOIN users u ON u.id = d.kid_id WHERE d.id = $1 AND u.family_id = $2', [id, me.family_id]);
    if (!d) bad('없는 일기예요');
    const emoji = ['❤️', '👍', '👏', '🤗'].includes(b.emoji) ? b.emoji : '❤️';
    await c.query(`INSERT INTO diary_reactions (diary_id, parent_id, emoji, comment) VALUES ($1,$2,$3,$4)
      ON CONFLICT (diary_id, parent_id) DO UPDATE SET emoji = EXCLUDED.emoji, comment = EXCLUDED.comment`, [d.id, me.id, emoji, str(b.comment, 100) || null]);
    await notify(c, d.kid_id, 'reaction', `${ga(nm(me))} 일기에 답장을 남겼어요`, str(b.comment, 100) || emoji, 'diary', me.game_date);
    return { ok: true };
  });
}

/* ───────── ⏱ 시간 여행 ───────── */
async function timeTravel(uid, b) {
  return tx(async (c) => {
    const me = await ctx(c, uid, true);
    const days = int(b.days, 1, 7, '일수');
    const from = me.game_date, to = addDays(from, days);
    const events = [];
    for (let i = 1; i <= days; i++) {
      const d = addDays(from, i);
      // 1) 용돈날: 계약한 용돈을 받았는지 기입장에 적도록 알려줘요 (돈은 보호자가 직접 줘요)
      for (const ct of await qa(c, `SELECT ct.*, u.nickname, u.family_id AS fid FROM contracts ct JOIN users u ON u.id = ct.kid_id
          WHERE ct.family_id = $1 AND ct.status = 'signed' AND ct.auto_send AND ct.next_pay_date <= $2 FOR UPDATE OF ct`, [me.family_id, d])) {
        const payer = (await parentsOf(c, me.family_id))[0];
        if (payer) {
          await giveRow(c, payer, { id: ct.kid_id }, ct.amount, '약속 용돈', '용돈 계약', d);
          await notify(c, ct.kid_id, 'give', '오늘은 용돈날!', `약속한 용돈 ${ct.amount.toLocaleString()}원을 받았으면 기입장에 적어요`, 'ledger', d);
          await notifyParents(c, me.family_id, 'give', `오늘은 ${ct.nickname} 용돈날이에요`, `약속한 용돈 ${ct.amount.toLocaleString()}원`, 'ledger', d);
          events.push({ type: 'allowance', date: d, text: `${ct.nickname} 용돈날 — ${ct.amount.toLocaleString()}원 받기 알림`, icon: 'o_money' });
        }
        await c.query('UPDATE contracts SET next_pay_date = $2 WHERE id = $1', [ct.id, addDays(ct.next_pay_date, CYCLE_DAYS[ct.cycle])]);
      }
      // 2) 기한 지난 모으기 실패 처리
      for (const g of await qa(c, `SELECT * FROM goals WHERE family_id = $1 AND status = 'active' AND end_date < $2 FOR UPDATE`, [me.family_id, d])) {
        await c.query(`UPDATE goals SET status = 'fail' WHERE id = $1`, [g.id]);
        await notify(c, g.kid_id, 'goal', `'${g.name}' 모으기 기간이 끝났어요`, '모은 기록은 그대로 남아요. 함께 돌아보기를 해봐요', 'moa', d);
        events.push({ type: 'goal_fail', date: d, text: `'${g.name}' 모으기 기간 종료`, icon: 'o_piggy' });
      }
      // 3) 월요일: 소비일기 알림
      if (dow(d) === 1) {
        for (const k of await kidsOf(c, me.family_id)) await notify(c, k.id, 'diary_due', '새로운 한 주! 지난주 일기를 써볼까?', '일기를 쓰면 경험치 40을 받아요', 'diary', d);
        events.push({ type: 'diary', date: d, text: '새로운 주 시작 — 주간 일기 알림', icon: 'o_diary' });
      }
    }
    // 4) 핀구탐정 결과 공개
    for (const n of await qa(c, `SELECT n.*, s.results, co.name AS co_name, u.nickname FROM detective_notes n JOIN stock_cases s ON s.id = n.case_id
        JOIN companies co ON co.id = n.company_id JOIN users u ON u.id = n.user_id
        WHERE u.family_id = $1 AND n.success IS NULL AND n.result_on <= $2`, [me.family_id, to])) {
      const pct = Number(n.results[String(n.company_id)] ?? 0);
      const success = pct === 0 ? false : (pct > 0) === (n.prediction === 'up');
      await c.query('UPDATE detective_notes SET result_pct = $2, success = $3 WHERE id = $1', [n.id, pct, success]);
      const kid = await q1(c, 'SELECT * FROM users WHERE id = $1', [n.user_id]);
      const again = success && await q1(c, 'SELECT 1 FROM detective_notes WHERE user_id = $1 AND case_id = $2 AND success AND id <> $3', [n.user_id, n.case_id, n.id]);
      if (success) { await addExp(c, kid, again ? 20 : 50, 'stock', to); await rankPt(c, kid, 'case_win'); }
      await notify(c, n.user_id, 'stock_result', `사건 결과 발표! ${n.co_name} ${pct > 0 ? '+' : ''}${pct}%`, success ? `추리 성공! 경험치 ${again ? 20 : 50} 획득` : '이번엔 아쉬웠어. 탐정노트를 확인해봐', 'stock', to);
      events.push({ type: 'stock', date: to, text: `${n.co_name} 주가 ${pct > 0 ? '+' : ''}${pct}% — ${n.nickname} 추리 ${success ? '성공' : '실패'}`, icon: 'o_chart' });
    }
    await c.query('UPDATE families SET game_date = $2 WHERE id = $1', [me.family_id, to]);
    await c.query('INSERT INTO time_jumps (family_id, from_date, to_date, events) VALUES ($1,$2,$3,$4)', [me.family_id, from, to, JSON.stringify(events)]);
    await mission(c, me.family_id, 'time');
    return { from, to, events };
  });
}

/* ───────── 가족 연결 ───────── */
async function familyCode(uid) {
  return tx(async (c) => {
    const me = await ctx(c, uid);
    const old = await q1(c, 'SELECT code, expires_at FROM invite_codes WHERE family_id = $1 AND used_at IS NULL AND expires_at > now() ORDER BY expires_at DESC LIMIT 1', [me.family_id]);
    if (old) return old;
    for (let i = 0; i < 5; i++) {
      const code = Array.from({ length: 6 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
      const r = await c.query('INSERT INTO invite_codes (code, family_id, created_by) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING RETURNING code, expires_at', [code, me.family_id, me.id]);
      if (r.rowCount) return r.rows[0];
    }
    throw new Error('code generation failed');
  });
}
async function familyInfo(uid) {
  const c = await pool.connect();
  try {
    const me = await ctx(c, uid);
    const requests = await qa(c, `SELECT r.id, r.created_at, u.nickname, u.role, u.avatar FROM link_requests r JOIN users u ON u.id = r.requester_id
      WHERE r.family_id = $1 AND r.kind = 'join' AND r.status = 'pending' ORDER BY r.created_at`, [me.family_id]);
    const mine = await q1(c, `SELECT r.id, r.status, f.name FROM link_requests r JOIN families f ON f.id = r.family_id WHERE r.requester_id = $1 AND r.kind = 'join' ORDER BY r.created_at DESC LIMIT 1`, [me.id]);
    // 나를 초대한 요청 (아이가 수락)
    const invites = await qa(c, `SELECT r.id, r.created_at, u.nickname, u.avatar, u.call_name FROM link_requests r JOIN users u ON u.id = r.invited_by
      WHERE r.requester_id = $1 AND r.kind = 'invite' AND r.status = 'pending' ORDER BY r.created_at`, [me.id]);
    // 우리 가족이 보낸 초대 (수락 대기)
    const sent = await qa(c, `SELECT r.id, r.created_at, u.nickname, u.avatar, u.role FROM link_requests r JOIN users u ON u.id = r.requester_id
      WHERE r.family_id = $1 AND r.kind = 'invite' AND r.status = 'pending' ORDER BY r.created_at`, [me.family_id]);
    return { requests, myRequest: mine || null, invites, sent };
  } finally { c.release(); }
}
async function approveLink(c, req, decider, gd) {
  const u = await q1(c, 'SELECT * FROM users WHERE id = $1 FOR UPDATE', [req.requester_id]);
  if (u.family_id === req.family_id) bad('이미 같은 가족이에요');
  await linkGuard(c, u);
  await c.query(`UPDATE link_requests SET status='approved', decided_by=$2, decided_at=now() WHERE id=$1`, [req.id, decider.id]);
  if (req.code) await c.query('UPDATE invite_codes SET used_at = now() WHERE code = $1', [req.code]);
  await c.query(`UPDATE link_requests SET status='canceled' WHERE requester_id = $1 AND status = 'pending' AND id <> $2`, [u.id, req.id]);
  await c.query(`UPDATE contracts SET status='ended' WHERE kid_id = $1 AND status <> 'ended'`, [u.id]);
  await c.query(`UPDATE goals SET family_id = $2 WHERE kid_id = $1`, [u.id, req.family_id]);
  await c.query('UPDATE users SET family_id = $2, is_owner = false WHERE id = $1', [u.id, req.family_id]);
  await notify(c, u.id, 'link', '가족 연결 완료!', u.role === 'kid' ? '이제 보호자에게 주식 탐정을 허락받을 수 있어요' : '이제 가족과 함께해요', 'family', gd);
  await mission(c, req.family_id, 'link');
}
async function familyJoin(uid, b) {
  return tx(async (c) => {
    const me = await ctx(c, uid);
    const code = str(b.code, 6).toUpperCase();
    const ic = await q1(c, 'SELECT * FROM invite_codes WHERE code = $1', [code]);
    if (!ic || ic.used_at || new Date(ic.expires_at) < new Date()) bad('코드가 맞지 않거나 만료됐어요');
    if (ic.family_id === me.family_id) bad('이미 같은 가족이에요');
    await linkGuard(c, me);
    await c.query(`UPDATE link_requests SET status='canceled' WHERE requester_id = $1 AND kind = 'join' AND status = 'pending'`, [me.id]);
    const req = await q1(c, 'INSERT INTO link_requests (code, family_id, requester_id) VALUES ($1,$2,$3) RETURNING *', [code, ic.family_id, me.id]);
    const target = await q1(c, 'SELECT game_date FROM families WHERE id = $1', [ic.family_id]);
    const ps = await parentsOf(c, ic.family_id);
    if (me.role === 'kid' && !ps.length) bad('보호자에게 받은 코드로 연결해 주세요');
    if (!ps.some((p) => !p.is_bot)) {
      await approveLink(c, req, ps[0] || me, target.game_date);
      return { status: 'approved' };
    }
    for (const p of ps) if (!p.is_bot) await notify(c, p.id, 'link_request', `${ga(me.nickname)} 가족 연결을 요청했어요`, '승인하면 같은 가족이 돼요', 'family', target.game_date);
    return { status: 'pending' };
  });
}
// 이미 보호자와 연결된 아이는 다른 가족으로 옮기기 전에 연결을 끊어야 해요
// 아이가 있는 보호자가 다른 가족으로 옮겨 가면 아이들만 남으니 막아요
async function linkGuard(c, u) {
  if (u.role === 'kid') {
    if ((await parentsOf(c, u.family_id)).length) bad('이미 보호자와 연결돼 있어요. 연결을 끊은 뒤에 다시 시도해 주세요');
  } else if ((await kidsOf(c, u.family_id)).some((k) => !k.is_bot)) bad('우리 가족에 아이가 있어서 다른 가족으로 옮길 수 없어요. 아이를 우리 가족으로 초대해 주세요');
}
// 아이디로 계정 찾기 (정확히 일치할 때만, 닉네임과 캐릭터만 보여줘요)
async function familySearch(uid, qs) {
  const c = await pool.connect();
  try {
    const me = await ctx(c, uid);
    const id = normId(qs.get('id'));
    if (!ID_RE.test(id)) bad('아이디를 정확히 입력해 주세요');
    const u = await q1(c, 'SELECT id, role, nickname, avatar, family_id FROM users WHERE login_id = $1', [id]);
    if (!u || u.id === me.id) bad('그 아이디를 가진 계정이 없어요');
    if (me.role === 'kid' && u.role !== 'parent') bad('아이는 보호자 계정에만 요청할 수 있어요');
    if (u.family_id === me.family_id) bad('이미 같은 가족이에요');
    if (me.role === 'parent' && u.role === 'kid' && (await parentsOf(c, u.family_id)).length) bad('이미 다른 보호자와 연결된 아이예요');
    return { id: u.id, role: u.role, nickname: u.nickname, avatar: u.avatar };
  } finally { c.release(); }
}
// 아이 → 보호자에게 연결 요청 / 보호자 → 아이(또는 다른 보호자)를 초대
async function familyAsk(uid, b) {
  return tx(async (c) => {
    const me = await ctx(c, uid);
    const t = await q1(c, 'SELECT * FROM users WHERE id = $1', [str(b.userId, 40)]);
    if (!t || t.id === me.id) bad('없는 계정이에요');
    if (t.family_id === me.family_id) bad('이미 같은 가족이에요');
    if (me.role === 'kid') {
      if (t.role !== 'parent') bad('아이는 보호자 계정에만 요청할 수 있어요');
      await linkGuard(c, me);
      await c.query(`UPDATE link_requests SET status='canceled' WHERE requester_id = $1 AND kind = 'join' AND status = 'pending'`, [me.id]);
      await c.query(`INSERT INTO link_requests (family_id, requester_id, kind) VALUES ($1,$2,'join')`, [t.family_id, me.id]);
      const fam = await q1(c, 'SELECT game_date FROM families WHERE id = $1', [t.family_id]);
      for (const p of await parentsOf(c, t.family_id)) await notify(c, p.id, 'link_request', `${ga(me.nickname)} 가족 연결을 요청했어요`, '승인하면 같은 가족이 돼요', 'family', fam.game_date);
      return { status: 'pending' };
    }
    if (t.role === 'kid' && (await parentsOf(c, t.family_id)).length) bad('이미 다른 보호자와 연결된 아이예요');
    if (await q1(c, `SELECT 1 FROM link_requests WHERE requester_id = $1 AND family_id = $2 AND status = 'pending'`, [t.id, me.family_id])) bad('이미 초대를 보냈어요');
    await c.query(`INSERT INTO link_requests (family_id, requester_id, kind, invited_by) VALUES ($1,$2,'invite',$3)`, [me.family_id, t.id, me.id]);
    const tf = await q1(c, 'SELECT game_date FROM families WHERE id = $1', [t.family_id]);
    await notify(c, t.id, 'link_invite', `${ga(nm(me))} 가족으로 초대했어요`, '수락하면 같은 가족이 돼요', 'family', tf.game_date);
    return { status: 'invited' };
  });
}
// 보낸 초대 취소
async function familyCancel(uid, _b, id) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'parent');
    const r = await c.query(`UPDATE link_requests SET status='canceled', decided_by=$3, decided_at=now() WHERE id = $1 AND family_id = $2 AND kind = 'invite' AND status = 'pending'`, [id, me.family_id, me.id]);
    if (!r.rowCount) bad('취소할 초대가 없어요');
    return { ok: true };
  });
}
// 보호자가 아이와의 연결 끊기: 아이는 혼자 쓰는 가족으로 옮기고, 진행 중인 모으기·계약·주식 허락은 정리해요
async function familyUnlink(uid, b) {
  return tx(async (c) => {
    const me = await ctx(c, uid); needRole(me, 'parent');
    const kid = await q1(c, `SELECT * FROM users WHERE id = $1 AND family_id = $2 AND role = 'kid' FOR UPDATE`, [str(b.userId, 40), me.family_id]);
    if (!kid) bad('우리 가족 아이가 아니에요');
    const gd = me.game_date;
    for (const g of await qa(c, `SELECT * FROM goals WHERE kid_id = $1 AND status IN ('requested','active') FOR UPDATE`, [kid.id])) {
      await c.query(`UPDATE goals SET status='abandoned' WHERE id=$1`, [g.id]);
    }
    await c.query(`UPDATE contracts SET status='ended' WHERE kid_id = $1 AND status <> 'ended'`, [kid.id]);
    await c.query(`UPDATE mock_requests SET status='canceled' WHERE kid_id = $1 AND status = 'pending'`, [kid.id]);
    const f = await q1(c, 'INSERT INTO families (is_demo, game_date) VALUES (false, $1) RETURNING id', [gd]);
    await c.query('UPDATE users SET family_id = $2, is_owner = true, stock_ok = false WHERE id = $1', [kid.id, f.id]);
    await c.query(`UPDATE goals SET family_id = $2 WHERE kid_id = $1`, [kid.id, f.id]);
    await notify(c, kid.id, 'link', `${ga(nm(me))} 가족 연결을 해제했어요`, '진행 중이던 모으기는 끝났어요. 기입장 기록은 그대로 남아요', 'family', gd);
    return { ok: true };
  });
}
async function familyDecide(uid, b, id) {
  return tx(async (c) => {
    const me = await ctx(c, uid);
    const inv = await q1(c, `SELECT * FROM link_requests WHERE id = $1 AND requester_id = $2 AND kind = 'invite' AND status = 'pending' FOR UPDATE`, [id, me.id]);
    if (inv) {
      const fam = await q1(c, 'SELECT game_date FROM families WHERE id = $1', [inv.family_id]);
      if (b.approve) { await linkGuard(c, me); await approveLink(c, inv, me, fam.game_date); }
      else await c.query(`UPDATE link_requests SET status='rejected', decided_by=$2, decided_at=now() WHERE id=$1`, [inv.id, me.id]);
      for (const p of await parentsOf(c, inv.family_id)) await notify(c, p.id, 'link', b.approve ? `${ga(me.nickname)} 초대를 수락했어요` : `${ga(me.nickname)} 초대를 거절했어요`, b.approve ? '이제 같은 가족이에요' : null, 'family', fam.game_date);
      return { ok: true, joined: !!b.approve };
    }
    needRole(me, 'parent');
    const req = await q1(c, `SELECT * FROM link_requests WHERE id = $1 AND family_id = $2 AND kind = 'join' AND status = 'pending' FOR UPDATE`, [id, me.family_id]);
    if (!req) bad('처리할 요청이 없어요');
    if (b.approve) await approveLink(c, req, me, me.game_date);
    else {
      await c.query(`UPDATE link_requests SET status='rejected', decided_by=$2, decided_at=now() WHERE id=$1`, [req.id, me.id]);
      await notify(c, req.requester_id, 'link', '가족 연결이 거절됐어요', '코드를 다시 확인해 주세요', 'family', me.game_date);
    }
    return { ok: true };
  });
}

/* ───────── 알림 / 레포트 / 아이템 ───────── */
async function notiList(uid) {
  const c = await pool.connect();
  try {
    const me = await ctx(c, uid);
    const fix = (t) => t && t.replace(/([^\s'(]+)\(이\)가/g, (_, w) => ga(w)).replace(/([^\s'(]+)을\(를\)/g, (_, w) => eul(w)).replace(/'([^']+)'을\(를\)/g, (_, w) => `'${w}'${pp(w, '을', '를')}`);
    return (await qa(c, 'SELECT * FROM notifications WHERE user_id = $1 ORDER BY id DESC LIMIT 50', [me.id])).map((n) => ({ ...n, title: fix(n.title) })); // 예전 알림의 (이)가 표기도 바로잡아 보여줘요
  }
  finally { c.release(); }
}
async function notiRead(uid) {
  return tx(async (c) => { const me = await ctx(c, uid); await c.query('UPDATE notifications SET read_at = now() WHERE user_id = $1 AND read_at IS NULL', [me.id]); return { ok: true }; });
}
async function report(uid, qs) {
  const c = await pool.connect();
  try {
    const me = await ctx(c, uid);
    const kid = me.role === 'kid' ? me : await member(c, me, qs.get('kid'));
    needRole(kid, 'kid');
    const SP = `kid_id = $1 AND kind = 'spend' AND NOT from_goal`;
    const cats = await qa(c, `SELECT category, sum(amount)::int amount, count(*)::int n FROM ledger_entries WHERE ${SP} GROUP BY category ORDER BY 2 DESC`, [kid.id]);
    const nw = await q1(c, `SELECT COALESCE(sum(amount) FILTER (WHERE need_want='need'),0)::int need, COALESCE(sum(amount) FILTER (WHERE need_want='want'),0)::int want FROM ledger_entries WHERE ${SP}`, [kid.id]);
    const quiz = await q1(c, `SELECT count(DISTINCT quiz_id)::int tried, count(DISTINCT quiz_id) FILTER (WHERE correct)::int correct, count(*)::int answers,
      count(*) FILTER (WHERE correct)::int right_answers FROM quiz_answers WHERE user_id = $1 AND NOT retry`, [kid.id]);
    const goals = await q1(c, `SELECT count(*)::int total, count(*) FILTER (WHERE status IN ('success','purchased'))::int success, count(*) FILTER (WHERE status='active')::int active,
      COALESCE(sum(saved + help_amount) FILTER (WHERE status NOT IN ('abandoned','rejected')),0)::int saved FROM goals WHERE kid_id = $1`, [kid.id]);
    const stock = await q1(c, `SELECT count(*)::int cases, count(*) FILTER (WHERE ok)::int success FROM (SELECT case_id, bool_or(success) ok FROM detective_notes WHERE user_id = $1 GROUP BY case_id HAVING bool_or(success IS NOT NULL)) x`, [kid.id]);
    const pnl = await q1(c, `SELECT COALESCE(sum(CASE WHEN side='sell' THEN qty*price ELSE -qty*price END),0)::int v FROM trades WHERE user_id = $1`, [kid.id]);
    // 아직 안 판 주식은 지금 가격으로 평가해야 손익이 맞아요
    for (const h of await qa(c, `SELECT h.qty, co.* FROM stock_holdings h JOIN companies co ON co.id = h.company_id WHERE h.user_id = $1 AND h.qty > 0`, [kid.id])) pnl.v += h.qty * await priceOf(c, kid.id, h);
    const diaries = (await q1(c, `SELECT count(*)::int n FROM diaries WHERE kid_id = $1`, [kid.id])).n;
    const all = await q1(c, `SELECT ${sumSql} FROM ledger_entries WHERE kid_id = $1`, [kid.id]);
    const rec = await q1(c, `SELECT count(DISTINCT entry_date)::int days28, count(*) FILTER (WHERE photo_id IS NOT NULL)::int photos, count(*) FILTER (WHERE memo IS NOT NULL OR mood IS NOT NULL)::int feel
      FROM ledger_entries WHERE kid_id = $1 AND entry_date > $2::date - 28`, [kid.id, me.game_date]);
    const moods = await qa(c, `SELECT mood, count(*)::int n FROM ledger_entries WHERE kid_id = $1 AND mood IS NOT NULL GROUP BY 1 ORDER BY 2 DESC`, [kid.id]);
    const exp = await qa(c, `SELECT source, sum(amount)::int v FROM exp_events WHERE user_id = $1 GROUP BY source`, [kid.id]);
    const top = await qa(c, `SELECT item AS name, max(icon) icon, count(*)::int n, sum(amount)::int amount FROM ledger_entries WHERE ${SP} GROUP BY item ORDER BY 3 DESC, 4 DESC LIMIT 5`, [kid.id]);
    const weeks = await qa(c, `SELECT to_char(date_trunc('week', entry_date), 'YYYY-MM-DD') wk, sum(amount)::int amount FROM ledger_entries WHERE ${SP} AND entry_date > $2::date - 35 GROUP BY 1 ORDER BY 1`, [kid.id, me.game_date]);
    const qcat = await qa(c, `SELECT q.category, count(*)::int n, count(*) FILTER (WHERE a.correct)::int ok FROM quiz_answers a JOIN quizzes q ON q.id = a.quiz_id WHERE a.user_id = $1 AND NOT a.retry GROUP BY 1 ORDER BY 2 DESC`, [kid.id]);
    const qdays = (await qa(c, `SELECT DISTINCT game_date::text d FROM quiz_answers WHERE user_id = $1 AND NOT retry AND game_date > $2::date - 7`, [kid.id, me.game_date])).map((r) => r.d);
    return { kid: { id: kid.id, nickname: kid.nickname, avatar: kid.avatar, level: kid.level, title: kid.title }, gameDate: me.game_date,
      spend: { cats, ...nw, total: nw.need + nw.want, top, weeks }, quiz: { ...quiz, cats: qcat, days: qdays }, goals, stock: { ...stock, pnl: pnl.v }, diaries, income: all.income, save: all.save, record: { ...rec, total: all.n, streak: await streakOf(c, kid.id, me.game_date) }, moods, exp };
  } finally { c.release(); }
}
async function itemList(uid) {
  const c = await pool.connect();
  try {
    const me = await ctx(c, uid);
    return (await qa(c, 'SELECT * FROM items ORDER BY kind, unlock_level, id', [])).map((i) => ({
      ...i, unlocked: me.level >= i.unlock_level, equipped: i.kind === 'title' ? me.title === i.name : me.avatar === i.asset,
    }));
  } finally { c.release(); }
}
async function itemEquip(uid, b) {
  return tx(async (c) => {
    const me = await ctx(c, uid);
    const it = await q1(c, 'SELECT * FROM items WHERE id = $1', [int(b.itemId, 1, 1e6, '아이템')]);
    if (!it) bad('없는 아이템');
    if (me.level < it.unlock_level) bad(`Lv.${it.unlock_level}이 되면 받을 수 있어요`);
    if (it.kind === 'title') await c.query('UPDATE users SET title = $2 WHERE id = $1', [me.id, it.name]);
    else await c.query('UPDATE users SET avatar = $2 WHERE id = $1', [me.id, it.asset]);
    return { ok: true };
  });
}

/* ───────── 라우팅 테이블 ───────── */
export const routes = [
  ['GET', '/api/health', async () => ({ ok: true, ...(await pool.query('SELECT now() AS now, current_database() AS db')).rows[0] })],
  ['POST', '/api/demo/start', (u, b) => demoStart(u, b)],
  ['GET', '/api/auth/check', (u, b, qs) => authCheck(u, qs)],
  ['POST', '/api/auth/login', (u, b) => login(u, b)],
  ['GET', '/api/me', (u) => getMe(u)],
  ['POST', '/api/me', (u, b) => updateMe(u, b)],
  ['GET', '/api/products', () => products()],
  ['GET', '/api/ledger', (u, b, qs) => ledgerList(u, qs)],
  ['POST', '/api/ledger', (u, b) => ledgerCreate(u, b)],
  ['POST', '/api/ledger/:id/delete', (u, b, qs, id) => ledgerDelete(u, b, id)],
  ['POST', '/api/ledger/:id/react', (u, b, qs, id) => ledgerReact(u, b, id)],
  ['POST', '/api/ledger/photo', (u, b) => photoUpload(u, b)],
  ['GET', '/api/ledger/photo/:id', (u, b, qs, id) => photoGet(u, id)],
  ['GET', '/api/requests', (u, b, qs) => areqList(u, qs)],
  ['POST', '/api/requests', (u, b) => areqCreate(u, b)],
  ['POST', '/api/requests/:id/decide', (u, b, qs, id) => areqDecide(u, b, id)],
  ['POST', '/api/requests/:id/cancel', (u, b, qs, id) => areqCancel(u, b, id)],
  ['POST', '/api/gives', (u, b) => giveCreate(u, b)],
  ['POST', '/api/gives/:id/dismiss', (u, b, qs, id) => giveDismiss(u, b, id)],
  ['GET', '/api/contract', (u, b, qs) => getContract(u, qs)],
  ['POST', '/api/contract', (u, b) => saveContract(u, b)],
  ['POST', '/api/contract/sign', (u) => signContract(u)],
  ['GET', '/api/goals', (u, b, qs) => goalList(u, qs)],
  ['POST', '/api/goals', (u, b) => createGoal(u, b)],
  ['POST', '/api/goals/:id/approve', (u, b, qs, id) => goalApprove(u, b, id)],
  ['POST', '/api/goals/:id/reject', (u, b, qs, id) => goalReject(u, b, id)],
  ['POST', '/api/goals/:id/deposit', (u, b, qs, id) => goalDeposit(u, b, id)],
  ['POST', '/api/goals/:id/cheer', (u, b, qs, id) => goalCheer(u, b, id)],
  ['POST', '/api/goals/:id/cheers/read', (u, b, qs, id) => cheerRead(u, b, id)],
  ['POST', '/api/goals/:id/abandon', (u, b, qs, id) => goalAbandon(u, b, id)],
  ['POST', '/api/goals/:id/buy', (u, b, qs, id) => goalBuy(u, b, id)],
  ['POST', '/api/goals/:id/reflect', (u, b, qs, id) => goalReflect(u, b, id)],
  ['GET', '/api/quiz', (u) => quizBoard(u)],
  ['POST', '/api/quiz/:id/answer', (u, b, qs, id) => quizAnswer(u, b, id)],
  ['GET', '/api/stock', (u) => stockState(u)],
  ['POST', '/api/stock/submit', (u, b) => stockSubmit(u, b)],
  ['POST', '/api/stock/sell', (u, b) => stockSell(u, b)],
  ['POST', '/api/stock/charge', (u, b) => stockCharge(u, b)],
  ['POST', '/api/stock/ask', (u, b) => stockAsk(u, b)],
  ['POST', '/api/stock/nudge', (u) => stockNudge(u)],
  ['GET', '/api/diary', (u, b, qs) => diaryState(u, qs)],
  ['POST', '/api/diary', (u, b) => diaryWrite(u, b)],
  ['POST', '/api/diary/:id/react', (u, b, qs, id) => diaryReact(u, b, id)],
  ['POST', '/api/time', (u, b) => timeTravel(u, b)],
  ['POST', '/api/family/code', (u) => familyCode(u)],
  ['GET', '/api/family', (u) => familyInfo(u)],
  ['POST', '/api/family/join', (u, b) => familyJoin(u, b)],
  ['POST', '/api/family/requests/:id', (u, b, qs, id) => familyDecide(u, b, id)],
  ['GET', '/api/family/search', (u, b, qs) => familySearch(u, qs)],
  ['POST', '/api/family/ask', (u, b) => familyAsk(u, b)],
  ['POST', '/api/family/invites/:id/cancel', (u, b, qs, id) => familyCancel(u, b, id)],
  ['POST', '/api/family/unlink', (u, b) => familyUnlink(u, b)],
  ['GET', '/api/noti', (u) => notiList(u)],
  ['POST', '/api/noti/read', (u) => notiRead(u)],
  ['GET', '/api/report', (u, b, qs) => report(u, qs)],
  ['GET', '/api/items', (u) => itemList(u)],
  ['GET', '/api/rank', (u, b, qs) => rankBoard(u, qs)],
  ['POST', '/api/rank/setting', (u, b) => rankSetting(u, b)],
  ['POST', '/api/items/equip', (u, b) => itemEquip(u, b)],
].map(([m, p, h]) => ({ m, re: new RegExp('^' + p.replace(':id', '([0-9a-f-]{1,36})') + '$'), h }));
