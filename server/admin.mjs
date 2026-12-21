// 핀구 관리자 API — /api/admin/*  (앱 회원과 분리된 관리자 계정, 쿠키 세션, 역할 권한, 감사 로그)
import { createHmac, createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { pool, tx, DB_URL } from './db.mjs';
import { HttpError, hashPw, checkPw, RANK_RULES, RANK_OK } from './api.mjs';

const bad = (m) => { throw new HttpError(400, m); };
const q1 = async (c, sql, p) => (await c.query(sql, p)).rows[0];
const qa = async (c, sql, p) => (await c.query(sql, p)).rows;
const str = (v, max) => String(v ?? '').trim().slice(0, max);
const intIn = (v, min, max, def) => { const n = Number(v); return Number.isInteger(n) && n >= min && n <= max ? n : def; };

/* ───────── 역할 · 권한 ───────── */
export const ROLES = { super: '최고 관리자', editor: '콘텐츠 편집자', cs: '운영(CS)', analyst: '분석가' };
const PERM = {
  'quiz.read': ['super', 'editor', 'cs', 'analyst'],
  'quiz.edit': ['super', 'editor'],
  'quiz.publish': ['super'],
  'stats.read': ['super', 'editor', 'cs', 'analyst'],
  'rank.manage': ['super', 'cs'],
  'admin.manage': ['super'],
  'audit.read': ['super'],
};
const can = (a, p) => PERM[p].includes(a.role);
const need = (a, p) => { if (!can(a, p)) throw new HttpError(403, '권한이 없어요'); };

/* ───────── 세션 (서명된 쿠키, 12시간) ───────── */
const SECRET = process.env.ADMIN_SECRET || createHash('sha256').update('fingoo-admin:' + DB_URL).digest('hex');
const TTL = 12 * 3600 * 1000;
const sign = (s) => createHmac('sha256', SECRET).update(s).digest('hex').slice(0, 40);
const makeToken = (a) => { const p = `${a.id}.${a.token_ver}.${Date.now() + TTL}`; return p + '.' + sign(p); };
function readToken(req) {
  const t = (req.headers.cookie || '').split(/;\s*/).find((x) => x.startsWith('fg_admin='))?.slice(9);
  if (!t) return null;
  const [id, ver, exp, sig] = t.split('.');
  const want = sign(`${id}.${ver}.${exp}`);
  if (!sig || sig.length !== want.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null;
  if (+exp < Date.now()) return null;
  return { id: +id, ver: +ver };
}
const secure = (req) => (req.headers['x-forwarded-proto'] || '').includes('https') ? '; Secure' : '';
const setCookie = (req, res, v, age) => res.setHeader('set-cookie', `fg_admin=${v}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${secure(req)}`);
const ipOf = (req) => String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim().slice(0, 64);
// 접속 IP 제한: ADMIN_IPS="1.2.3.4,5.6.7.8" 를 넣으면 그 IP에서만 열려요 (비우면 제한 없음)
const ALLOW = (process.env.ADMIN_IPS || '').split(',').map((s) => s.trim()).filter(Boolean);
const ipAllowed = (ip) => !ALLOW.length || ALLOW.includes(ip.replace(/^::ffff:/, ''));

async function audit(c, a, action, target, detail, ip) {
  await c.query('INSERT INTO admin_audit_logs (admin_id, action, target, detail, ip) VALUES ($1,$2,$3,$4,$5)',
    [a?.id || null, action, target ? String(target).slice(0, 80) : null, detail ?? null, ip || null]);
}

/* ───────── 2단계 인증 (TOTP, Google OTP 등) ───────── */
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function b32enc(buf) {
  let bits = 0, v = 0, o = '';
  for (const b of buf) { v = ((v << 8) | b) & 0xffff; bits += 8; while (bits >= 5) { o += B32[(v >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits > 0) o += B32[(v << (5 - bits)) & 31];
  return o;
}
function b32dec(s) {
  let bits = 0, v = 0; const o = [];
  for (const ch of String(s).toUpperCase()) { const i = B32.indexOf(ch); if (i < 0) continue; v = ((v << 5) | i) & 0xffff; bits += 5; if (bits >= 8) { o.push((v >>> (bits - 8)) & 255); bits -= 8; } }
  return Buffer.from(o);
}
function totp(secret, t) {
  const b = Buffer.alloc(8); b.writeBigUInt64BE(BigInt(Math.floor(t / 30000)));
  const h = createHmac('sha1', b32dec(secret)).update(b).digest();
  const off = h[h.length - 1] & 15;
  return String((h.readUInt32BE(off) & 0x7fffffff) % 1e6).padStart(6, '0');
}
const otpOk = (sec, code) => /^\d{6}$/.test(String(code || '').trim()) && [-1, 0, 1].some((d) => totp(sec, Date.now() + d * 30000) === String(code).trim());

const pwRule = (pw) => (typeof pw !== 'string' || pw.length < 8 ? '비밀번호는 8자 이상이에요' : pw.length > 64 ? '비밀번호는 64자까지예요'
  : !/[a-zA-Z]/.test(pw) || !/\d/.test(pw) ? '영문과 숫자를 섞어 주세요' : null);
const tempPw = () => 'Fg' + randomBytes(6).toString('base64url').replace(/[-_]/g, 'x') + '7';
const pub = (a) => ({ id: a.id, loginId: a.login_id, name: a.name, role: a.role, roleName: ROLES[a.role], otp: !!a.otp_secret, mustChange: a.must_change });

/* ───────── 로그인 ───────── */
async function login(req, res, b) {
  const ip = ipOf(req);
  const id = str(b.loginId, 32).toLowerCase(), pw = String(b.password ?? '');
  if (!id || !pw) bad('아이디와 비밀번호를 입력해 주세요');
  // 실패 기록은 남기고(커밋) 에러는 트랜잭션 밖에서 던져요
  const r = await tx(async (c) => {
    const a = await q1(c, 'SELECT * FROM admin_users WHERE login_id = $1 FOR UPDATE', [id]);
    if (a?.locked_until && new Date(a.locked_until) > new Date()) return { err: '5번 틀려서 30분 동안 잠겼어요. 잠시 후 다시 시도해 주세요' };
    const fail = async (msg) => {
      if (a) {
        const n = a.fail_count + 1;
        await c.query(`UPDATE admin_users SET fail_count = $2, locked_until = CASE WHEN $3 THEN now() + interval '30 minutes' END WHERE id = $1`, [a.id, n >= 5 ? 0 : n, n >= 5]);
        await audit(c, a, n >= 5 ? 'login_locked' : 'login_fail', a.login_id, null, ip);
      }
      return { err: msg };
    };
    if (!a || !a.active || !checkPw(pw, a.pw_hash)) return fail('아이디 또는 비밀번호가 맞지 않아요');
    if (a.otp_secret) {
      if (!b.otp) return { needOtp: true };
      if (!otpOk(a.otp_secret, b.otp)) return fail('인증 코드가 맞지 않아요');
    }
    await c.query('UPDATE admin_users SET fail_count = 0, locked_until = NULL, last_login_at = now() WHERE id = $1', [a.id]);
    await audit(c, a, 'login', a.login_id, null, ip);
    setCookie(req, res, makeToken(a), TTL / 1000);
    return { me: pub(a) };
  });
  if (r.err) bad(r.err);
  return r;
}

async function authed(req) {
  const t = readToken(req);
  if (!t) throw new HttpError(401, '다시 로그인해 주세요');
  const a = await q1(pool, 'SELECT * FROM admin_users WHERE id = $1', [t.id]);
  if (!a || !a.active || a.token_ver !== t.ver) throw new HttpError(401, '다시 로그인해 주세요');
  return a;
}

export async function adminOk(req) { try { await authed(req); return true; } catch { return false; } }

/* ───────── 내 계정 ───────── */
async function changePw(a, b, ip) {
  if (!checkPw(String(b.current ?? ''), a.pw_hash)) bad('지금 비밀번호가 맞지 않아요');
  const e = pwRule(b.next); if (e) bad(e);
  if (b.next === b.current) bad('새 비밀번호는 지금과 달라야 해요');
  return tx(async (c) => {
    await c.query('UPDATE admin_users SET pw_hash = $2, must_change = false WHERE id = $1', [a.id, hashPw(b.next)]);
    await audit(c, a, 'pw_change', a.login_id, null, ip);
    return { ok: true };
  });
}
function otpSetup(a) {
  const secret = b32enc(randomBytes(20));
  return { secret, uri: `otpauth://totp/${encodeURIComponent('핀구 관리자:' + a.login_id)}?secret=${secret}&issuer=${encodeURIComponent('핀구 관리자')}` };
}
async function otpEnable(a, b, ip) {
  const secret = str(b.secret, 64);
  if (!/^[A-Z2-7]{32}$/.test(secret)) bad('잘못된 키예요');
  if (!otpOk(secret, b.code)) bad('인증 코드가 맞지 않아요. 앱에 보이는 6자리를 넣어 주세요');
  return tx(async (c) => {
    await c.query('UPDATE admin_users SET otp_secret = $2 WHERE id = $1', [a.id, secret]);
    await audit(c, a, 'otp_on', a.login_id, null, ip);
    return { ok: true };
  });
}
async function otpDisable(a, b, ip) {
  if (!a.otp_secret) return { ok: true };
  if (!otpOk(a.otp_secret, b.code)) bad('인증 코드가 맞지 않아요');
  return tx(async (c) => {
    await c.query('UPDATE admin_users SET otp_secret = NULL WHERE id = $1', [a.id]);
    await audit(c, a, 'otp_off', a.login_id, null, ip);
    return { ok: true };
  });
}

/* ───────── 관리자 · 권한 (최고 관리자) ───────── */
async function adminList(a) {
  need(a, 'admin.manage');
  const rows = await qa(pool, 'SELECT * FROM admin_users ORDER BY active DESC, id');
  return { list: rows.map((r) => ({ ...pub(r), active: r.active, lastLoginAt: r.last_login_at, createdAt: r.created_at, locked: r.locked_until && new Date(r.locked_until) > new Date() })), roles: ROLES, perms: PERM };
}
async function adminCreate(a, b, ip) {
  need(a, 'admin.manage');
  const loginId = str(b.loginId, 32).toLowerCase(), name = str(b.name, 20), role = b.role;
  if (!/^[a-z0-9_.]{4,32}$/.test(loginId)) bad('아이디는 영문 소문자, 숫자, _ . 로 4~32자');
  if (!name) bad('이름을 입력해 주세요');
  if (!ROLES[role]) bad('역할을 골라 주세요');
  const pw = tempPw();
  return tx(async (c) => {
    if (await q1(c, 'SELECT 1 FROM admin_users WHERE login_id = $1', [loginId])) bad('이미 있는 아이디예요');
    const r = await q1(c, 'INSERT INTO admin_users (login_id, name, role, pw_hash) VALUES ($1,$2,$3,$4) RETURNING id', [loginId, name, role, hashPw(pw)]);
    await audit(c, a, 'admin_create', loginId, { role }, ip);
    return { id: r.id, tempPassword: pw };
  });
}
async function adminUpdate(a, b, id, ip) {
  need(a, 'admin.manage');
  return tx(async (c) => {
    const t = await q1(c, 'SELECT * FROM admin_users WHERE id = $1 FOR UPDATE', [intIn(id, 1, 1e9, 0)]);
    if (!t) bad('없는 관리자예요');
    const self = t.id === a.id;
    let out = { ok: true };
    if (b.role !== undefined && b.role !== t.role) {
      if (!ROLES[b.role]) bad('역할을 골라 주세요');
      if (self) bad('내 역할은 다른 최고 관리자가 바꿔야 해요');
      await c.query('UPDATE admin_users SET role = $2 WHERE id = $1', [t.id, b.role]);
      await audit(c, a, 'admin_role', t.login_id, { before: t.role, after: b.role }, ip);
    }
    if (b.active !== undefined && !!b.active !== t.active) {
      if (self) bad('내 계정은 끌 수 없어요');
      await c.query('UPDATE admin_users SET active = $2, token_ver = token_ver + 1 WHERE id = $1', [t.id, !!b.active]);
      await audit(c, a, b.active ? 'admin_enable' : 'admin_disable', t.login_id, null, ip);
    }
    if (b.resetPw) {
      const pw = tempPw();
      await c.query('UPDATE admin_users SET pw_hash = $2, must_change = true, fail_count = 0, locked_until = NULL, token_ver = token_ver + 1 WHERE id = $1', [t.id, hashPw(pw)]);
      await audit(c, a, 'admin_pw_reset', t.login_id, null, ip);
      out.tempPassword = pw;
    }
    if (b.resetOtp) {
      await c.query('UPDATE admin_users SET otp_secret = NULL WHERE id = $1', [t.id]);
      await audit(c, a, 'admin_otp_reset', t.login_id, null, ip);
    }
    if (b.unlock) await c.query('UPDATE admin_users SET fail_count = 0, locked_until = NULL WHERE id = $1', [t.id]);
    const supers = await q1(c, `SELECT count(*)::int n FROM admin_users WHERE role = 'super' AND active`);
    if (!supers.n) bad('최고 관리자가 한 명은 있어야 해요');
    return out;
  });
}

/* ───────── 감사 로그 ───────── */
async function auditList(a, qs) {
  need(a, 'audit.read');
  const days = intIn(qs.get('days'), 1, 365, 7), page = intIn(qs.get('page'), 0, 1e4, 0);
  const who = intIn(qs.get('admin'), 1, 1e9, null), act = str(qs.get('action'), 30) || null;
  const rows = await qa(pool, `SELECT l.id, l.action, l.target, l.detail, l.ip, l.created_at, u.name, u.login_id
    FROM admin_audit_logs l LEFT JOIN admin_users u ON u.id = l.admin_id
    WHERE l.created_at > now() - make_interval(days => $1) AND ($2::int IS NULL OR l.admin_id = $2) AND ($3::text IS NULL OR l.action LIKE $3 || '%')
    ORDER BY l.id DESC LIMIT 51 OFFSET $4`, [days, who, act, page * 50]);
  return { list: rows.slice(0, 50), more: rows.length > 50, admins: await qa(pool, 'SELECT id, name FROM admin_users ORDER BY id') };
}

/* ───────── 퀴즈판 ───────── */
const KINDS = ['ox', 'choice', 'essay'];
const BANDS = ['elem_low', 'elem_high', 'middle'];
const MONTH = /^20\d\d-(0[1-9]|1[0-2])$/;
export const TILES = 8;

// 그림: 기본 에셋 키(o_piggy …) 또는 올린 그림(up_<id>)
const ASSET = /^[a-z]_[a-z0-9_]{1,30}$/, UP = /^up_(\d{1,9})$/;
async function checkImage(c, v) {
  v = String(v || '');
  if (!v) return null;
  const m = v.match(UP);
  if (m) { if (!(await q1(c, 'SELECT 1 FROM media WHERE id = $1', [+m[1]]))) bad('올린 그림을 찾을 수 없어요. 다시 골라 주세요'); return v; }
  if (ASSET.test(v)) return v;
  bad('그림을 확인해 주세요');
}
function checkQuiz(q) {
  const e = [];
  if (!q.category) e.push('주제');
  if (!q.question) e.push('문제');
  if (!q.explanation) e.push('정답 설명');
  if (q.kind === 'ox' && !['O', 'X'].includes(q.answer)) e.push('정답(O/X)');
  if (q.kind === 'choice') {
    const o = Array.isArray(q.options) ? q.options : [];
    if (o.length < 2 || o.some((x) => !String(x).trim())) e.push('보기 2개 이상');
    if (!(+q.answer >= 0 && +q.answer < o.length)) e.push('정답 보기');
  }
  if (q.kind === 'essay' && !q.answer) e.push('모범 답안');
  return e;
}
async function setList(a, qs) {
  need(a, 'quiz.read');
  return qa(pool, `SELECT s.*, cu.name AS created_name, uu.name AS updated_name,
      (SELECT count(*)::int FROM quizzes q WHERE q.set_id = s.id) AS tiles,
      (SELECT count(DISTINCT x.user_id)::int FROM quiz_answers x JOIN quizzes q ON q.id = x.quiz_id WHERE q.set_id = s.id) AS players,
      (SELECT round(100.0 * avg(x.correct::int))::int FROM quiz_answers x JOIN quizzes q ON q.id = x.quiz_id WHERE q.set_id = s.id AND NOT x.retry AND q.kind <> 'essay') AS rate
    FROM quiz_sets s LEFT JOIN admin_users cu ON cu.id = s.created_by LEFT JOIN admin_users uu ON uu.id = s.updated_by
    ORDER BY CASE s.status WHEN 'review' THEN 0 WHEN 'draft' THEN 1 WHEN 'published' THEN 2 ELSE 3 END, s.month DESC, s.id DESC`);
}
async function setGet(a, id) {
  need(a, 'quiz.read');
  const s = await q1(pool, 'SELECT * FROM quiz_sets WHERE id = $1', [intIn(id, 1, 1e9, 0)]);
  if (!s) throw new HttpError(404, '없는 퀴즈판이에요');
  const qz = await qa(pool, `SELECT q.*, (SELECT count(*)::int FROM quiz_answers x WHERE x.quiz_id = q.id) AS answers FROM quizzes q WHERE q.set_id = $1 ORDER BY tile`, [s.id]);
  const others = await qa(pool, `SELECT id, title, month, age_band, status FROM quiz_sets WHERE id <> $1 ORDER BY month DESC, id DESC LIMIT 30`, [s.id]);
  return { set: s, quizzes: qz, problems: Object.fromEntries(qz.map((q) => [q.tile, checkQuiz(q)])), others };
}
async function setCreate(a, b, ip) {
  need(a, 'quiz.edit');
  const title = str(b.title, 40), month = str(b.month, 7), band = b.ageBand || null, from = intIn(b.copyFrom, 1, 1e9, null);
  if (!title) bad('퀴즈판 이름을 입력해 주세요');
  if (!MONTH.test(month)) bad('적용 달을 골라 주세요');
  if (band && !BANDS.includes(band)) bad('나이대를 확인해 주세요');
  return tx(async (c) => {
    const s = await q1(c, 'INSERT INTO quiz_sets (title, month, age_band, created_by, updated_by) VALUES ($1,$2,$3,$4,$4) RETURNING id', [title, month, band, a.id]);
    if (from) {
      await c.query(`INSERT INTO quizzes (set_id, month, tile, category, kind, question, options, answer, explanation, exp, hint, image)
        SELECT $1, $2, tile, category, kind, question, options, answer, explanation, exp, hint, image FROM quizzes WHERE set_id = $3`, [s.id, month, from]);
    }
    await audit(c, a, 'set_create', `#${s.id} ${title}`, { month, ageBand: band, copyFrom: from }, ip);
    return { id: s.id };
  });
}
async function lockSet(c, a, id, forWrite = true) {
  const s = await q1(c, 'SELECT * FROM quiz_sets WHERE id = $1 FOR UPDATE', [intIn(id, 1, 1e9, 0)]);
  if (!s) throw new HttpError(404, '없는 퀴즈판이에요');
  if (forWrite) {
    need(a, 'quiz.edit');
    if (s.status === 'archived') bad('보관된 판은 고칠 수 없어요. 복제해서 새 판을 만들어 주세요');
    if (s.status === 'published' && !can(a, 'quiz.publish')) bad('발행된 판은 최고 관리자만 고칠 수 있어요');
  }
  return s;
}
const touch = (c, a, s) => c.query('UPDATE quiz_sets SET updated_by = $2, updated_at = now() WHERE id = $1', [s.id, a.id]);
async function setMeta(a, b, id, ip) {
  return tx(async (c) => {
    const s = await lockSet(c, a, id);
    const title = str(b.title, 40) || s.title, month = b.month ? str(b.month, 7) : s.month;
    const band = b.ageBand === undefined ? s.age_band : b.ageBand || null;
    if (!MONTH.test(month)) bad('적용 달을 골라 주세요');
    if (band && !BANDS.includes(band)) bad('나이대를 확인해 주세요');
    if (s.status === 'published' && (month !== s.month || band !== s.age_band)) bad('발행된 판은 달과 나이대를 바꿀 수 없어요');
    await c.query('UPDATE quiz_sets SET title = $2, month = $3, age_band = $4, updated_by = $5, updated_at = now() WHERE id = $1', [s.id, title, month, band, a.id]);
    await c.query('UPDATE quizzes SET month = $2 WHERE set_id = $1', [s.id, month]);
    await audit(c, a, 'set_meta', `#${s.id} ${title}`, { before: { title: s.title, month: s.month, ageBand: s.age_band }, after: { title, month, ageBand: band } }, ip);
    return { ok: true };
  });
}
// 문제 입력값 정리 (퀴즈판 칸 · 문제 은행 공용)
async function normQuiz(c, b) {
  const kind = KINDS.includes(b.kind) ? b.kind : bad('문제 유형을 골라 주세요');
  const options = kind === 'choice' ? (Array.isArray(b.options) ? b.options : []).map((x) => str(x, 40)).slice(0, 4) : null;
  return {
    category: str(b.category, 20), kind, question: str(b.question, 120), options,
    answer: kind === 'ox' ? (b.answer === 'X' ? 'X' : 'O') : kind === 'choice' ? String(intIn(+b.answer, 0, 3, -1)) : str(b.answer, 200), explanation: str(b.explanation, 160),
    hint: str(b.hint, 120) || null, exp: intIn(b.exp, 5, 100, 30), image: await checkImage(c, b.image),
  };
}
async function quizSave(a, b, id, ip) {
  return tx(async (c) => {
    const s = await lockSet(c, a, id);
    const tile = intIn(b.tile, 1, TILES, 0); if (!tile) bad('칸 번호를 확인해 주세요');
    const q = await normQuiz(c, b);
    const prob = checkQuiz(q);
    if ((b.strict || s.status === 'published' || s.status === 'review') && prob.length) bad(`${s.status === 'published' ? '발행 중인 판이라 ' : s.status === 'review' ? '검수 중인 판이라 ' : ''}빠진 내용 없이 저장해야 해요: ` + prob.join(', '));
    const before = await q1(c, 'SELECT * FROM quizzes WHERE set_id = $1 AND tile = $2', [s.id, tile]);
    if (before && s.status === 'published' && before.kind !== q.kind) bad('발행된 판은 문제 유형을 바꿀 수 없어요 (이미 푼 기록과 맞지 않아요)');
    const v = [q.category, q.kind, q.question, q.options ? JSON.stringify(q.options) : null, q.answer, q.explanation, q.exp, q.hint, q.image];
    if (before) await c.query(`UPDATE quizzes SET category=$2, kind=$3, question=$4, options=$5, answer=$6, explanation=$7, exp=$8, hint=$9, image=$10, updated_at = now() WHERE id = $1`, [before.id, ...v]);
    else await c.query(`INSERT INTO quizzes (set_id, month, tile, category, kind, question, options, answer, explanation, exp, hint, image) VALUES ($11,$12,$1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`, [tile, ...v, s.id, s.month]);
    const bankId = intIn(b.bankId, 1, 1e9, null); // 문제 은행에서 가져왔으면 사용 횟수 +1
    if (bankId) await c.query('UPDATE quiz_bank SET used = used + 1 WHERE id = $1', [bankId]);
    await touch(c, a, s);
    const pick = (r) => r && { category: r.category, kind: r.kind, question: r.question, options: r.options, answer: r.answer, explanation: r.explanation, hint: r.hint, exp: r.exp, image: r.image };
    await audit(c, a, 'quiz_save', `#${s.id} ${s.title} ${tile}번`, { before: pick(before), after: pick(q), live: s.status === 'published', bankId }, ip);
    return { ok: true, problems: prob };
  });
}

/* ───────── 예비 문제 은행 ───────── */
async function bankList(a) {
  need(a, 'quiz.read');
  return qa(pool, `SELECT b.*, u.name AS updated_name FROM quiz_bank b LEFT JOIN admin_users u ON u.id = COALESCE(b.updated_by, b.created_by) ORDER BY b.active DESC, b.category, b.id DESC`);
}
async function bankSave(a, b, ip) {
  need(a, 'quiz.edit');
  return tx(async (c) => {
    const q = await normQuiz(c, b);
    const prob = checkQuiz(q);
    if (prob.length) bad('빠진 내용: ' + prob.join(', '));
    const memo = str(b.memo, 100) || null, active = b.active !== false;
    const v = [q.category, q.kind, q.question, q.options ? JSON.stringify(q.options) : null, q.answer, q.explanation, q.hint, q.exp, q.image, active, memo, a.id];
    const id = intIn(b.id, 1, 1e9, null);
    let row;
    if (id) {
      row = await q1(c, `UPDATE quiz_bank SET category=$2, kind=$3, question=$4, options=$5, answer=$6, explanation=$7, hint=$8, exp=$9, image=$10, active=$11, memo=$12, updated_by=$13, updated_at=now() WHERE id=$1 RETURNING id`, [id, ...v]);
      if (!row) throw new HttpError(404, '없는 문제예요');
    } else row = await q1(c, `INSERT INTO quiz_bank (category, kind, question, options, answer, explanation, hint, exp, image, active, memo, created_by, updated_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$12) RETURNING id`, v);
    await audit(c, a, id ? 'bank_save' : 'bank_create', `예비 #${row.id} ${q.question.slice(0, 30)}`, { active }, ip);
    return { id: row.id };
  });
}
async function bankActive(a, b, id, ip) {
  need(a, 'quiz.edit');
  return tx(async (c) => {
    const r = await q1(c, 'UPDATE quiz_bank SET active = $2, updated_by = $3, updated_at = now() WHERE id = $1 RETURNING id, question', [intIn(id, 1, 1e9, 0), !!b.active, a.id]);
    if (!r) throw new HttpError(404, '없는 문제예요');
    await audit(c, a, 'bank_active', `예비 #${r.id} ${r.question.slice(0, 30)}`, { after: b.active ? '사용' : '미사용' }, ip);
    return { ok: true };
  });
}
async function bankDelete(a, id, ip) {
  need(a, 'quiz.edit');
  return tx(async (c) => {
    const r = await q1(c, 'DELETE FROM quiz_bank WHERE id = $1 RETURNING id, question', [intIn(id, 1, 1e9, 0)]);
    if (r) await audit(c, a, 'bank_delete', `예비 #${r.id} ${r.question.slice(0, 30)}`, null, ip);
    return { ok: true };
  });
}

async function quizSwap(a, b, id, ip) {
  return tx(async (c) => {
    const s = await lockSet(c, a, id);
    if (s.status === 'published') bad('발행된 판은 순서를 바꿀 수 없어요');
    const x = intIn(b.a, 1, TILES, 0), y = intIn(b.b, 1, TILES, 0);
    if (!x || !y || x === y) bad('칸 번호를 확인해 주세요');
    await c.query('UPDATE quizzes SET tile = -1 WHERE set_id = $1 AND tile = $2', [s.id, x]);
    await c.query('UPDATE quizzes SET tile = $3 WHERE set_id = $1 AND tile = $2', [s.id, y, x]);
    await c.query('UPDATE quizzes SET tile = $2 WHERE set_id = $1 AND tile = -1', [s.id, y]);
    await touch(c, a, s);
    await audit(c, a, 'quiz_move', `#${s.id} ${s.title}`, { a: x, b: y }, ip);
    return { ok: true };
  });
}
async function quizDelete(a, b, id, ip) {
  return tx(async (c) => {
    const s = await lockSet(c, a, id);
    if (s.status === 'published') bad('발행된 판의 문제는 지울 수 없어요');
    const tile = intIn(b.tile, 1, TILES, 0);
    const q = await q1(c, 'SELECT * FROM quizzes WHERE set_id = $1 AND tile = $2', [s.id, tile]);
    if (!q) return { ok: true };
    if (await q1(c, 'SELECT 1 FROM quiz_answers WHERE quiz_id = $1 LIMIT 1', [q.id])) bad('이미 푼 기록이 있는 문제는 지울 수 없어요');
    await c.query('DELETE FROM quizzes WHERE id = $1', [q.id]);
    await touch(c, a, s);
    await audit(c, a, 'quiz_delete', `#${s.id} ${s.title} ${tile}번`, { before: { question: q.question } }, ip);
    return { ok: true };
  });
}
const NEXT = { review: ['draft'], draft: ['review', 'published'], published: ['review', 'draft'], archived: ['published'] };
async function setStatus(a, b, id, ip) {
  return tx(async (c) => {
    const s = await lockSet(c, a, id, false);
    const to = b.to, memo = str(b.memo, 200) || null;
    if (!NEXT[to]?.includes(s.status)) bad('지금 상태에서는 할 수 없어요');
    need(a, to === 'review' ? 'quiz.edit' : 'quiz.publish');
    if (to === 'draft' && s.status === 'review' && !memo) bad('반려 사유를 적어 주세요');
    let replaced = null;
    if (to === 'review' || to === 'published') {
      const qz = await qa(c, 'SELECT * FROM quizzes WHERE set_id = $1 ORDER BY tile', [s.id]);
      const miss = [];
      for (let t = 1; t <= TILES; t++) { const q = qz.find((x) => x.tile === t); const p = q ? checkQuiz(q) : ['문제 없음']; if (p.length) miss.push(`${t}번(${p.join(', ')})`); }
      if (miss.length) bad('채워야 할 칸: ' + miss.join(', '));
    }
    if (to === 'published') {
      replaced = await q1(c, `UPDATE quiz_sets SET status = 'archived', updated_by = $3, updated_at = now() WHERE status = 'published' AND month = $1 AND age_band IS NOT DISTINCT FROM $2 RETURNING id, title`, [s.month, s.age_band, a.id]);
      if (replaced) await audit(c, a, 'set_archive', `#${replaced.id} ${replaced.title}`, { reason: `#${s.id} 발행으로 교체` }, ip);
    }
    await c.query(`UPDATE quiz_sets SET status = $2, memo = $3, updated_by = $4, updated_at = now(), published_at = CASE WHEN $5 THEN now() ELSE published_at END WHERE id = $1`, [s.id, to, to === 'draft' ? memo : null, a.id, to === 'published']);
    const act = { review: 'set_review', draft: s.status === 'review' ? 'set_reject' : 'set_unpublish', published: 'set_publish', archived: 'set_archive' }[to];
    await audit(c, a, act, `#${s.id} ${s.title}`, { before: s.status, after: to, memo }, ip);
    return { ok: true, replaced };
  });
}
async function setArchive(a, id, ip) {
  return tx(async (c) => {
    const s = await lockSet(c, a, id, false);
    need(a, 'quiz.publish');
    if (s.status === 'archived') return { ok: true };
    await c.query(`UPDATE quiz_sets SET status = 'archived', updated_by = $2, updated_at = now() WHERE id = $1`, [s.id, a.id]);
    await audit(c, a, 'set_archive', `#${s.id} ${s.title}`, { before: s.status }, ip);
    return { ok: true };
  });
}
async function setDelete(a, id, ip) {
  return tx(async (c) => {
    const s = await lockSet(c, a, id);
    if (s.status !== 'draft') bad('작성 중인 판만 지울 수 있어요');
    if (await q1(c, 'SELECT 1 FROM quiz_answers x JOIN quizzes q ON q.id = x.quiz_id WHERE q.set_id = $1 LIMIT 1', [s.id])) bad('푼 기록이 있어서 지울 수 없어요');
    await c.query('DELETE FROM quiz_sets WHERE id = $1', [s.id]);
    await audit(c, a, 'set_delete', `#${s.id} ${s.title}`, null, ip);
    return { ok: true };
  });
}

/* ───────── 그림 올리기 ───────── */
const MIMES = { 'image/webp': [0x52, 0x49, 0x46, 0x46], 'image/png': [0x89, 0x50, 0x4e, 0x47], 'image/jpeg': [0xff, 0xd8, 0xff], 'image/gif': [0x47, 0x49, 0x46] };
export const MEDIA_MAX = 1.5 * 1024 * 1024;
async function mediaUpload(a, b, ip) {
  need(a, 'quiz.edit');
  const m = String(b.data || '').match(/^data:(image\/(?:webp|png|jpeg|gif));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) bad('PNG, JPG, WEBP, GIF 그림만 올릴 수 있어요');
  const buf = Buffer.from(m[2], 'base64');
  if (!buf.length || buf.length > MEDIA_MAX) bad('그림이 너무 커요 (1.5MB 이하)');
  if (!MIMES[m[1]].every((x, i) => buf[i] === x)) bad('그림 파일이 아니에요');
  const w = intIn(b.w, 1, 4096, null), h = intIn(b.h, 1, 4096, null), name = str(b.name, 80) || null;
  return tx(async (c) => {
    const r = await q1(c, 'INSERT INTO media (name, title, mime, data, bytes, w, h, created_by) VALUES ($1,$8,$2,$3,$4,$5,$6,$7) RETURNING id', [name, m[1], buf, buf.length, w, h, a.id, str(b.title, 40) || null]);
    await audit(c, a, 'media_upload', `그림 #${r.id}`, { name, bytes: buf.length, w, h }, ip);
    return { id: r.id, key: 'up_' + r.id };
  });
}
async function mediaList(a) {
  need(a, 'quiz.read');
  return qa(pool, `SELECT m.id, 'up_' || m.id AS key, m.name, m.title, m.active, m.bytes, m.w, m.h, m.created_at, u.name AS by,
      (SELECT count(*)::int FROM quizzes q WHERE q.image = 'up_' || m.id) + (SELECT count(*)::int FROM quiz_bank q WHERE q.image = 'up_' || m.id) AS used
    FROM media m LEFT JOIN admin_users u ON u.id = m.created_by ORDER BY m.active DESC, m.id DESC LIMIT 200`);
}
async function mediaMeta(a, b, id, ip) {
  need(a, 'quiz.edit');
  return tx(async (c) => {
    const m = await q1(c, 'SELECT * FROM media WHERE id = $1 FOR UPDATE', [intIn(id, 1, 1e9, 0)]);
    if (!m) throw new HttpError(404, '없는 그림이에요');
    const title = b.title === undefined ? m.title : str(b.title, 40) || null, active = b.active === undefined ? m.active : !!b.active;
    await c.query('UPDATE media SET title = $2, active = $3 WHERE id = $1', [m.id, title, active]);
    await audit(c, a, 'media_meta', `그림 #${m.id}`, { before: { title: m.title, active: m.active }, after: { title, active } }, ip);
    return { ok: true };
  });
}
async function mediaDelete(a, id, ip) {
  need(a, 'quiz.edit');
  return tx(async (c) => {
    const m = await q1(c, 'SELECT id, name FROM media WHERE id = $1 FOR UPDATE', [intIn(id, 1, 1e9, 0)]);
    if (!m) return { ok: true };
    const u = await q1(c, `SELECT (SELECT count(*) FROM quizzes WHERE image = $1) + (SELECT count(*) FROM quiz_bank WHERE image = $1) AS n`, ['up_' + m.id]);
    u.n = +u.n;
    if (u.n) bad(`${u.n}개 문제에서 쓰고 있어서 지울 수 없어요`);
    await c.query('DELETE FROM media WHERE id = $1', [m.id]);
    await audit(c, a, 'media_delete', `그림 #${m.id}`, { name: m.name }, ip);
    return { ok: true };
  });
}
// 앱·관리자 공용 (로그인 없이) — 퀴즈 그림 보여주기
export async function mediaGet(id) {
  return q1(pool, 'SELECT mime, data FROM media WHERE id = $1', [intIn(id, 1, 1e9, 0)]);
}

/* ───────── 통계 ───────── */
// 실제 회원만: 체험용 NPC(is_bot) 제외, 옵션으로 체험 가족(is_demo)도 제외
const RU = `(SELECT u.* FROM users u JOIN families f ON f.id = u.family_id WHERE NOT u.is_bot AND (NOT $1::bool OR NOT f.is_demo))`;
const DAY = (col) => `(${col} AT TIME ZONE 'Asia/Seoul')::date`;
const TODAY = `(now() AT TIME ZONE 'Asia/Seoul')::date`;
// 활동 기록: 접속·퀴즈·기입장·일기·경험치·용돈 부탁 카드
const ACT = `(SELECT user_id AS uid, created_at AS t FROM exp_events
  UNION ALL SELECT user_id, created_at FROM quiz_answers
  UNION ALL SELECT kid_id, created_at FROM ledger_entries
  UNION ALL SELECT kid_id, created_at FROM diaries
  UNION ALL SELECT kid_id, created_at FROM allowance_requests
  UNION ALL SELECT decided_by, decided_at FROM allowance_requests WHERE decided_by IS NOT NULL
  UNION ALL SELECT parent_id, created_at FROM allowance_gives
  UNION ALL SELECT id, last_seen_at FROM users WHERE last_seen_at IS NOT NULL)`;
const pct = (a, b) => (b ? Math.round((1000 * a) / b) / 10 : null);
const statArgs = (qs) => [qs.get('demo') === '0' ? false : true, intIn(qs.get('days'), 7, 180, 14)]; // [체험 가족 제외, 기간]

async function liveSet(c) {
  return q1(c, `SELECT * FROM quiz_sets WHERE status = 'published' ORDER BY (month <= to_char(now(), 'YYYY-MM')) DESC, month DESC, (age_band IS NULL) DESC, id DESC LIMIT 1`);
}
async function tileProgress(c, setId, ex) {
  return qa(c, `SELECT q.tile, q.category, count(DISTINCT x.user_id) FILTER (WHERE NOT x.retry)::int AS done
    FROM quizzes q LEFT JOIN (quiz_answers x JOIN ${RU} u ON u.id = x.user_id) ON x.quiz_id = q.id
    WHERE q.set_id = $2 GROUP BY q.tile, q.category ORDER BY q.tile`, [ex, setId]);
}

async function overview(a, qs) {
  need(a, 'stats.read');
  const [ex, days] = statArgs(qs);
  const c = await pool.connect();
  try {
    const tot = await q1(c, `SELECT count(*) FILTER (WHERE role = 'kid')::int kids, count(*) FILTER (WHERE role = 'parent')::int parents,
      count(*) FILTER (WHERE ${DAY('created_at')} > ${TODAY} - $2::int)::int new_n, count(*) FILTER (WHERE ${DAY('created_at')} <= ${TODAY} - $2::int AND ${DAY('created_at')} > ${TODAY} - 2 * $2::int)::int new_prev
      FROM ${RU} u`, [ex, days]);
    const act = await q1(c, `SELECT count(DISTINCT a.uid) FILTER (WHERE ${DAY('a.t')} = ${TODAY})::int today,
      count(DISTINCT a.uid) FILTER (WHERE ${DAY('a.t')} = ${TODAY} - 1)::int yday,
      count(DISTINCT a.uid) FILTER (WHERE a.t > now() - interval '7 days')::int wau,
      count(DISTINCT a.uid) FILTER (WHERE a.t > now() - interval '14 days' AND a.t <= now() - interval '7 days')::int wau_prev
      FROM ${ACT} a JOIN ${RU} u ON u.id = a.uid WHERE a.t > now() - interval '15 days'`, [ex]);
    const link = await q1(c, `SELECT count(*)::int kids, count(*) FILTER (WHERE EXISTS (SELECT 1 FROM users p WHERE p.family_id = u.family_id AND p.role = 'parent' AND NOT p.is_bot))::int linked
      FROM ${RU} u WHERE u.role = 'kid'`, [ex]);
    const quiz = await q1(c, `SELECT count(*)::int n, count(*) FILTER (WHERE x.correct)::int ok, count(*) FILTER (WHERE ${DAY('x.created_at')} <= ${TODAY} - $2::int)::int pn,
      count(*) FILTER (WHERE x.correct AND ${DAY('x.created_at')} <= ${TODAY} - $2::int)::int pok
      FROM quiz_answers x JOIN quizzes q ON q.id = x.quiz_id JOIN ${RU} u ON u.id = x.user_id
      WHERE NOT x.retry AND q.kind <> 'essay' AND ${DAY('x.created_at')} > ${TODAY} - 2 * $2::int`, [ex, days]);
    const daily = await qa(c, `SELECT d::date::text AS d,
        (SELECT count(DISTINCT a.uid) FROM ${ACT} a JOIN ${RU} u ON u.id = a.uid WHERE u.role = 'kid' AND ${DAY('a.t')} = d)::int kids,
        (SELECT count(DISTINCT a.uid) FROM ${ACT} a JOIN ${RU} u ON u.id = a.uid WHERE u.role = 'parent' AND ${DAY('a.t')} = d)::int parents,
        (SELECT count(*) FROM ${RU} u WHERE ${DAY('u.created_at')} = d)::int nu,
        (SELECT count(*) FROM quiz_answers x JOIN ${RU} u ON u.id = x.user_id WHERE NOT x.retry AND ${DAY('x.created_at')} = d)::int qa
      FROM generate_series(${TODAY} - ($2::int - 1), ${TODAY}, interval '1 day') d ORDER BY d`, [ex, days]);
    const nw = await q1(c, `SELECT count(*) FILTER (WHERE p.need_want = 'need')::int need, count(*) FILTER (WHERE p.need_want = 'want')::int want
      FROM ledger_entries p JOIN ${RU} u ON u.id = p.kid_id WHERE p.kind = 'spend' AND NOT p.from_goal AND ${DAY('p.created_at')} > ${TODAY} - $2::int`, [ex, days]);
    const led = await q1(c, `SELECT count(*)::int n, count(DISTINCT p.kid_id)::int kids FROM ledger_entries p JOIN ${RU} u ON u.id = p.kid_id WHERE ${DAY('p.created_at')} > ${TODAY} - $2::int`, [ex, days]);
    const goals = await q1(c, `SELECT count(*) FILTER (WHERE g.status IN ('success', 'purchased'))::int ok, count(*) FILTER (WHERE g.status IN ('success', 'purchased', 'fail', 'abandoned'))::int done
      FROM goals g JOIN ${RU} u ON u.id = g.kid_id`, [ex]);
    const det = await q1(c, `SELECT count(*) FILTER (WHERE u.stock_ok)::int allowed, count(*)::int kids,
      (SELECT count(*) FILTER (WHERE n.success)::int FROM detective_notes n JOIN ${RU} v ON v.id = n.user_id WHERE n.success IS NOT NULL) hit,
      (SELECT count(*)::int FROM detective_notes n JOIN ${RU} v ON v.id = n.user_id WHERE n.success IS NOT NULL) judged
      FROM ${RU} u WHERE u.role = 'kid'`, [ex]);
    const ls = await liveSet(c);
    const prog = ls ? await tileProgress(c, ls.id, ex) : [];
    const sets = await q1(c, `SELECT count(*) FILTER (WHERE status = 'review')::int review, count(*) FILTER (WHERE status = 'draft')::int draft,
      count(*) FILTER (WHERE status = 'published' AND month > to_char(now(), 'YYYY-MM'))::int scheduled FROM quiz_sets`);
    const low = await qa(c, `SELECT s.id set_id, s.title, q.tile, q.question, count(*)::int n, round(100.0 * avg(x.correct::int))::int rate
      FROM quiz_answers x JOIN quizzes q ON q.id = x.quiz_id JOIN quiz_sets s ON s.id = q.set_id
      WHERE s.status = 'published' AND q.kind <> 'essay' AND NOT x.retry GROUP BY 1, 2, 3, 4 HAVING count(*) >= 5 AND avg(x.correct::int) < 0.5 ORDER BY rate LIMIT 3`);
    const pn = quiz.n - quiz.pn, pok = quiz.ok - quiz.pok;
    return {
      days,
      kpi: {
        users: tot.kids + tot.parents, kids: tot.kids, parents: tot.parents, newUsers: tot.new_n, newPrev: tot.new_prev,
        today: act.today, yday: act.yday, wau: act.wau, wauPrev: act.wau_prev,
        linkRate: pct(link.linked, link.kids), quizRate: pct(pok, pn), quizPrev: pct(quiz.pok, quiz.pn), quizN: pn,
      },
      daily, needWant: nw, ledger: { ...led, kidRate: pct(led.kids, tot.kids) }, goalRate: pct(goals.ok, goals.done), goalsDone: goals.done,
      detective: { allowRate: pct(det.allowed, det.kids), hitRate: pct(det.hit, det.judged), judged: det.judged },
      live: ls && { id: ls.id, title: ls.title, month: ls.month, ageBand: ls.age_band, tiles: prog, players: Math.max(0, ...prog.map((t) => t.done)) },
      todo: { ...sets, low },
    };
  } finally { c.release(); }
}

async function quizStats(a, qs) {
  need(a, 'stats.read');
  const [ex] = statArgs(qs);
  const c = await pool.connect();
  try {
    const sets = await qa(c, `SELECT id, title, month, age_band, status FROM quiz_sets WHERE status IN ('published', 'archived') ORDER BY month DESC, id DESC`);
    const sid = intIn(qs.get('set'), 1, 1e9, null) || (await liveSet(c))?.id || sets[0]?.id;
    if (!sid) return { sets, set: null };
    const set = await q1(c, 'SELECT * FROM quiz_sets WHERE id = $1', [sid]);
    // 사람×문제별 첫 시도, 최종(힌트 뒤 포함) 결과
    const base = `WITH x AS (SELECT x.*, q.tile, q.kind, q.category, q.options, q.answer AS right_answer,
        row_number() OVER (PARTITION BY x.user_id, x.quiz_id ORDER BY x.created_at, x.id) AS rn
      FROM quiz_answers x JOIN quizzes q ON q.id = x.quiz_id JOIN ${RU} u ON u.id = x.user_id WHERE q.set_id = $2)`;
    const tiles = await qa(c, `${base}
      SELECT q.tile, q.id, q.category, q.kind, q.question, q.options, q.answer,
        count(DISTINCT x.user_id) FILTER (WHERE NOT x.retry)::int AS reached,
        count(*) FILTER (WHERE x.rn = 1)::int AS first_n, count(*) FILTER (WHERE x.rn = 1 AND x.correct)::int AS first_ok,
        count(*) FILTER (WHERE x.attempt = 2)::int AS hint_n, count(*) FILTER (WHERE x.attempt = 2 AND x.correct)::int AS hint_ok
      FROM quizzes q LEFT JOIN x ON x.quiz_id = q.id WHERE q.set_id = $2 GROUP BY q.id ORDER BY q.tile`, [ex, sid]);
    const wrong = await qa(c, `${base}
      SELECT tile, answer, count(*)::int n FROM x WHERE NOT correct AND kind <> 'essay' GROUP BY 1, 2 ORDER BY 1, 3 DESC`, [ex, sid]);
    const sum = await q1(c, `${base}
      SELECT count(DISTINCT user_id)::int players,
        count(*) FILTER (WHERE rn = 1 AND kind <> 'essay')::int first_n, count(*) FILTER (WHERE rn = 1 AND kind <> 'essay' AND correct)::int first_ok,
        count(*) FILTER (WHERE attempt = 2)::int hint_n, count(*) FILTER (WHERE attempt = 2 AND correct)::int hint_ok FROM x`, [ex, sid]);
    const done = await q1(c, `SELECT count(*)::int n FROM (SELECT x.user_id FROM quiz_answers x JOIN quizzes q ON q.id = x.quiz_id JOIN ${RU} u ON u.id = x.user_id
      WHERE q.set_id = $2 AND NOT x.retry GROUP BY 1 HAVING count(DISTINCT x.quiz_id) >= (SELECT count(*) FROM quizzes WHERE set_id = $2)) t`, [ex, sid]);
    const cats = await qa(c, `${base}
      SELECT category, count(*)::int n, count(*) FILTER (WHERE correct)::int ok FROM x WHERE rn = 1 AND kind <> 'essay' GROUP BY 1 ORDER BY count(*) FILTER (WHERE correct)::float / greatest(count(*), 1) DESC`, [ex, sid]);
    const daily = await qa(c, `SELECT ${DAY('x.created_at')}::text d, count(DISTINCT x.user_id)::int n FROM quiz_answers x JOIN quizzes q ON q.id = x.quiz_id JOIN ${RU} u ON u.id = x.user_id
      WHERE q.set_id = $2 AND x.created_at > now() - interval '30 days' GROUP BY 1 ORDER BY 1`, [ex, sid]);
    return {
      sets, set,
      sum: { players: sum.players, done: done.n, doneRate: pct(done.n, sum.players), firstRate: pct(sum.first_ok, sum.first_n), hintRate: pct(sum.hint_ok, sum.hint_n), hintN: sum.hint_n },
      tiles: tiles.map((t) => ({ ...t, firstRate: t.kind === 'essay' ? null : pct(t.first_ok, t.first_n), hintRate: pct(t.hint_ok, t.hint_n), wrong: wrong.filter((w) => w.tile === t.tile).slice(0, 3) })),
      cats: cats.map((r) => ({ ...r, rate: pct(r.ok, r.n) })), daily,
    };
  } finally { c.release(); }
}

async function userStats(a, qs) {
  need(a, 'stats.read');
  const [ex, days] = statArgs(qs);
  const c = await pool.connect();
  try {
    const tot = await q1(c, `SELECT count(*) FILTER (WHERE role = 'kid')::int kids, count(*) FILTER (WHERE role = 'parent')::int parents,
      count(*) FILTER (WHERE login_id IS NOT NULL)::int accounts, count(DISTINCT family_id)::int families FROM ${RU} u`, [ex]);
    const wau = await q1(c, `SELECT count(DISTINCT a.uid)::int n FROM ${ACT} a JOIN ${RU} u ON u.id = a.uid WHERE a.t > now() - interval '7 days'`, [ex]);
    const signups = await qa(c, `SELECT d::date::text AS d,
        (SELECT count(*) FROM ${RU} u WHERE u.role = 'kid' AND ${DAY('u.created_at')} = d)::int kids,
        (SELECT count(*) FROM ${RU} u WHERE u.role = 'parent' AND ${DAY('u.created_at')} = d)::int parents
      FROM generate_series(${TODAY} - ($2::int - 1), ${TODAY}, interval '1 day') d ORDER BY d`, [ex, days]);
    const bands = await qa(c, `SELECT age_band AS k, count(*)::int n FROM ${RU} u WHERE role = 'kid' GROUP BY 1 ORDER BY 1`, [ex]);
    const levels = await qa(c, `SELECT least(level, 6) AS k, count(*)::int n FROM ${RU} u WHERE role = 'kid' GROUP BY 1 ORDER BY 1`, [ex]);
    const funnel = await q1(c, `SELECT count(*)::int joined,
        count(*) FILTER (WHERE EXISTS (SELECT 1 FROM users p WHERE p.family_id = u.family_id AND p.role = 'parent' AND NOT p.is_bot))::int linked,
        count(*) FILTER (WHERE EXISTS (SELECT 1 FROM ledger_entries l WHERE l.kid_id = u.id))::int ledger,
        count(*) FILTER (WHERE (SELECT count(DISTINCT l.entry_date) FROM ledger_entries l WHERE l.kid_id = u.id) >= 7)::int ledger7,
        count(*) FILTER (WHERE EXISTS (SELECT 1 FROM contracts k WHERE k.kid_id = u.id AND k.status = 'signed'))::int contract,
        count(*) FILTER (WHERE EXISTS (SELECT 1 FROM quiz_answers x WHERE x.user_id = u.id))::int quiz,
        count(*) FILTER (WHERE EXISTS (SELECT 1 FROM goals g WHERE g.kid_id = u.id AND g.status NOT IN ('requested', 'rejected')))::int goal,
        count(*) FILTER (WHERE u.stock_ok)::int stock
      FROM ${RU} u WHERE u.role = 'kid'`, [ex]);
    // 주 단위 재방문: 가입한 주(코호트)별로 k주 뒤에도 활동한 비율
    const cohort = await qa(c, `WITH m AS (SELECT u.id, date_trunc('week', u.created_at AT TIME ZONE 'Asia/Seoul')::date wk FROM ${RU} u WHERE u.created_at > now() - interval '6 weeks'),
      a AS (SELECT DISTINCT a.uid, date_trunc('week', a.t AT TIME ZONE 'Asia/Seoul')::date wk FROM ${ACT} a WHERE a.t > now() - interval '7 weeks')
      SELECT m.wk::text, count(DISTINCT m.id)::int size, ((a.wk - m.wk) / 7)::int k, count(DISTINCT a.uid)::int n
      FROM m LEFT JOIN a ON a.uid = m.id AND a.wk >= m.wk GROUP BY 1, 3 ORDER BY 1, 3`, [ex]);
    const coh = {};
    for (const r of cohort) { const o = (coh[r.wk] ||= { wk: r.wk, size: 0, ret: [] }); if (r.k == null) continue; o.ret[r.k] = r.n; }
    const sizes = await qa(c, `SELECT date_trunc('week', u.created_at AT TIME ZONE 'Asia/Seoul')::date::text wk, count(*)::int n FROM ${RU} u WHERE u.created_at > now() - interval '6 weeks' GROUP BY 1`, [ex]);
    for (const s of sizes) if (coh[s.wk]) coh[s.wk].size = s.n;
    return { days, tot: { ...tot, wau: wau.n }, signups, bands, levels, funnel, cohort: Object.values(coh).sort((x, y) => x.wk.localeCompare(y.wk)) };
  } finally { c.release(); }
}

async function learnStats(a, qs) {
  need(a, 'stats.read');
  const [ex, days] = statArgs(qs);
  const c = await pool.connect();
  try {
    const win = `${DAY('p.created_at')} > ${TODAY} - $2::int`;
    const SP = `p.kind = 'spend' AND NOT p.from_goal`;
    // 용돈기입장: 아이가 직접 적은 기록 (실제 돈 없음)
    const led = await q1(c, `SELECT count(*)::int n, count(DISTINCT p.kid_id)::int kids,
        count(*) FILTER (WHERE p.kind = 'spend')::int spend_n, count(*) FILTER (WHERE p.kind = 'income')::int income_n, count(*) FILTER (WHERE p.kind = 'save')::int save_n,
        count(*) FILTER (WHERE ${SP} AND p.need_want = 'need')::int need, count(*) FILTER (WHERE ${SP})::int spends,
        round(avg(p.amount) FILTER (WHERE ${SP}))::int avg,
        count(*) FILTER (WHERE p.mood IS NOT NULL OR p.memo IS NOT NULL)::int feel, count(*) FILTER (WHERE p.photo_id IS NOT NULL)::int photo
      FROM ledger_entries p JOIN ${RU} u ON u.id = p.kid_id WHERE ${win}`, [ex, days]);
    const days7 = await q1(c, `SELECT count(*)::int n FROM (SELECT p.kid_id FROM ledger_entries p JOIN ${RU} u ON u.id = p.kid_id
      WHERE p.entry_date > (SELECT game_date FROM families WHERE id = u.family_id) - 7 GROUP BY 1 HAVING count(DISTINCT p.entry_date) >= 4) t`, [ex]);
    const diary = await q1(c, `SELECT count(DISTINCT d.kid_id)::int n FROM diaries d JOIN ${RU} u ON u.id = d.kid_id
      WHERE d.type = 'spend' AND d.created_at > now() - make_interval(days => $2::int) AND EXISTS (SELECT 1 FROM ledger_entries p WHERE p.kid_id = d.kid_id)`, [ex, days]);
    const cats = await qa(c, `SELECT p.category k, count(*)::int n, sum(p.amount)::int amt FROM ledger_entries p JOIN ${RU} u ON u.id = p.kid_id WHERE ${SP} AND ${win} GROUP BY 1 ORDER BY 2 DESC LIMIT 8`, [ex, days]);
    // 앱 안 날짜 기준 첫 기록 후 주차별 '꼭 필요한 것' 비율 — 교육 효과
    const weeks = await qa(c, `WITH p AS (SELECT p.*, min(p.entry_date) OVER (PARTITION BY p.kid_id) AS f FROM ledger_entries p JOIN ${RU} u ON u.id = p.kid_id WHERE ${SP})
      SELECT least((entry_date - f) / 7 + 1, 8) AS w, count(*)::int n, count(*) FILTER (WHERE need_want = 'need')::int need FROM p GROUP BY 1 ORDER BY 1`, [ex]);
    // 용돈 부탁 카드 (용돈 요청)와 보호자 답
    const reqs = await qa(c, `SELECT r.status k, count(*)::int n FROM allowance_requests r JOIN ${RU} u ON u.id = r.kid_id WHERE r.created_at > now() - make_interval(days => $2::int) GROUP BY 1`, [ex, days]);
    const rejects = await qa(c, `SELECT r.reject_reason k, count(*)::int n FROM allowance_requests r JOIN ${RU} u ON u.id = r.kid_id WHERE r.status = 'rejected' AND r.reject_reason IS NOT NULL GROUP BY 1 ORDER BY 2 DESC LIMIT 5`, [ex]);
    const reqReasons = await qa(c, `SELECT r.reason k, count(*)::int n FROM allowance_requests r JOIN ${RU} u ON u.id = r.kid_id GROUP BY 1 ORDER BY 2 DESC LIMIT 6`, [ex]);
    const goals = await qa(c, `SELECT g.status k, count(*)::int n FROM goals g JOIN ${RU} u ON u.id = g.kid_id GROUP BY 1`, [ex]);
    const gavg = await q1(c, `SELECT round(avg(g.target))::int target, round(avg(g.end_date - g.start_date))::int days FROM goals g JOIN ${RU} u ON u.id = g.kid_id WHERE g.status NOT IN ('requested', 'rejected')`, [ex]);
    const det = await q1(c, `SELECT (SELECT count(DISTINCT m.kid_id)::int FROM mock_requests m JOIN ${RU} v ON v.id = m.kid_id WHERE m.kind = 'start') asked,
      count(*) FILTER (WHERE u.stock_ok)::int allowed, count(*)::int kids,
      (SELECT count(*)::int FROM detective_notes n JOIN ${RU} v ON v.id = n.user_id) notes,
      (SELECT count(*) FILTER (WHERE n.success)::int FROM detective_notes n JOIN ${RU} v ON v.id = n.user_id WHERE n.success IS NOT NULL) hit,
      (SELECT count(*)::int FROM detective_notes n JOIN ${RU} v ON v.id = n.user_id WHERE n.success IS NOT NULL) judged
      FROM ${RU} u WHERE u.role = 'kid'`, [ex]);
    // 퀴즈를 잘 푸는 아이(첫 시도 70% 이상)와 아닌 아이의 소비 습관 비교
    const link = await qa(c, `WITH qz AS (SELECT x.user_id, avg(x.correct::int) r FROM quiz_answers x JOIN quizzes q ON q.id = x.quiz_id WHERE q.kind <> 'essay' AND x.attempt = 1 GROUP BY 1 HAVING count(*) >= 3),
      sp AS (SELECT kid_id, avg((need_want = 'need')::int) r, count(*) n FROM ledger_entries WHERE kind = 'spend' AND NOT from_goal GROUP BY 1 HAVING count(*) >= 3)
      SELECT (qz.r >= 0.7) AS good, count(*)::int kids, round(100 * avg(sp.r))::int need FROM qz JOIN sp ON sp.kid_id = qz.user_id JOIN ${RU} u ON u.id = qz.user_id GROUP BY 1`, [ex]);
    const exp = await qa(c, `SELECT e.source k, sum(e.amount)::int n FROM exp_events e JOIN ${RU} u ON u.id = e.user_id WHERE e.created_at > now() - make_interval(days => $2::int) GROUP BY 1 ORDER BY 2 DESC`, [ex, days]);
    return {
      days,
      ledger: { ...led, needRate: pct(led.need, led.spends), feelRate: pct(led.feel, led.n), photoRate: pct(led.photo, led.n), diaryRate: pct(diary.n, led.kids), steady: days7.n },
      requests: { status: reqs, rejects, reasons: reqReasons },
      cats, weeks: weeks.map((w) => ({ ...w, rate: pct(w.need, w.n) })), goals, goalAvg: gavg,
      detective: { ...det, allowRate: pct(det.allowed, det.kids), hitRate: pct(det.hit, det.judged) },
      quizLink: { good: link.find((r) => r.good) || null, rest: link.find((r) => !r.good) || null }, exp,
    };
  } finally { c.release(); }
}

/* ───────── 주간 랭킹 ───────── */
const WEEK_NOW = `date_trunc('week', now() AT TIME ZONE 'Asia/Seoul')::date`;
async function rankAdmin(a, qs) {
  need(a, 'stats.read');
  const [ex] = statArgs(qs);
  const c = await pool.connect();
  try {
    const now = (await q1(c, `SELECT ${WEEK_NOW}::text w`)).w;
    const wq = qs.get('week');
    const week = /^\d{4}-\d{2}-\d{2}$/.test(wq || '') ? wq : now;
    const weeks = (await qa(c, `SELECT DISTINCT week::text w FROM rank_events UNION SELECT $1 ORDER BY 1 DESC LIMIT 12`, [now])).map((r) => r.w);
    const rows = await qa(c, `WITH p AS (SELECT user_id, sum(pts_k)::int pts, jsonb_object_agg(kind, pts_k) kinds, max(last) last FROM (
          SELECT e.user_id, e.kind, sum(e.points)::int pts_k, max(e.created_at) last FROM rank_events e WHERE e.week = $2 GROUP BY 1, 2) k GROUP BY 1),
        r AS (SELECT u.id, u.nickname, u.login_id, u.level, u.age_band, p.pts, p.kinds, p.last, (${RANK_OK}) ok,
          COALESCE((u.settings->>'rankOff')::bool, false) parent_off, COALESCE((u.settings->>'rankHidden')::bool, false) hidden, u.settings->>'rankHiddenWhy' why
          FROM p JOIN ${RU} u ON u.id = p.user_id)
      SELECT *, CASE WHEN ok THEN (RANK() OVER (PARTITION BY ok ORDER BY pts DESC))::int END rk FROM r ORDER BY ok DESC, pts DESC, last LIMIT 200`, [ex, week]);
    const kids = await q1(c, `SELECT count(*)::int kids, count(*) FILTER (WHERE COALESCE((u.settings->>'rankOff')::bool, false))::int parent_off,
      count(*) FILTER (WHERE COALESCE((u.settings->>'rankHidden')::bool, false))::int hidden FROM ${RU} u WHERE u.role = 'kid'`, [ex]);
    const byKind = await qa(c, `SELECT e.kind k, sum(e.points)::int pts, count(DISTINCT e.user_id)::int users FROM rank_events e JOIN ${RU} u ON u.id = e.user_id WHERE e.week = $2 GROUP BY 1 ORDER BY 2 DESC`, [ex, week]);
    // 하루 최대 점수를 매일 채우는 아이 (부정 의심 참고용): 주간 중 '최대 도달' 횟수
    const caps = await qa(c, `SELECT e.user_id, count(*)::int n FROM (SELECT user_id, day, kind, sum(points) s FROM rank_events WHERE week = $1 GROUP BY 1, 2, 3) e
      WHERE e.s >= CASE e.kind ${Object.entries(RANK_RULES).map(([k, [, cap]]) => `WHEN '${k}' THEN ${cap}`).join(' ')} ELSE 1e9 END GROUP BY 1`, [week]);
    const capOf = Object.fromEntries(caps.map((x) => [x.user_id, x.n]));
    const daily = await qa(c, `SELECT d::date::text d, COALESCE((SELECT sum(points) FROM rank_events e JOIN ${RU} u ON u.id = e.user_id WHERE e.day = d), 0)::int pts,
        (SELECT count(DISTINCT e.user_id) FROM rank_events e JOIN ${RU} u ON u.id = e.user_id WHERE e.day = d)::int users
      FROM generate_series($2::date, $2::date + 6, interval '1 day') d ORDER BY d`, [ex, week]);
    const history = await qa(c, `SELECT w.week::text, w.rank, w.points, u.nickname, u.login_id FROM rank_weeks w JOIN users u ON u.id = w.user_id WHERE w.rank <= 3 ORDER BY w.week DESC, w.rank LIMIT 24`);
    const ranked = rows.filter((r) => r.ok);
    return {
      week, now, weeks, settled: week < now, rules: Object.entries(RANK_RULES).map(([k, [pt, cap, name]]) => ({ k, pt, cap, name })),
      kpi: { players: ranked.length, avg: ranked.length ? Math.round(ranked.reduce((s, r) => s + r.pts, 0) / ranked.length) : 0, top: ranked[0]?.pts || 0, ...kids },
      byKind, daily, history,
      rows: rows.map((r) => ({ id: r.id, nickname: r.nickname, loginId: r.login_id, level: r.level, band: r.age_band, pts: r.pts, kinds: r.kinds, rk: r.rk, parentOff: r.parent_off, hidden: r.hidden, why: r.why, caps: capOf[r.id] || 0 })),
    };
  } finally { c.release(); }
}
// 운영자가 아이를 랭킹에서 숨기기/다시 보이기 (부적절한 닉네임 · 부정 의심 등). 사유는 감사 로그에 남아요
async function rankHide(a, b, ip) {
  need(a, 'rank.manage');
  const id = str(b.userId, 36);
  if (!/^[0-9a-f-]{36}$/i.test(id)) bad('잘못된 회원');
  const hide = !!b.hidden, why = str(b.reason, 60);
  if (hide && !why) bad('숨기는 이유를 적어 주세요');
  return tx(async (c) => {
    const u = await q1(c, `SELECT id, nickname, login_id FROM users WHERE id = $1 AND role = 'kid'`, [id]);
    if (!u) bad('없는 아이 회원이에요');
    await c.query(`UPDATE users SET settings = settings || jsonb_build_object('rankHidden', $2::bool, 'rankHiddenWhy', $3::text) WHERE id = $1`, [id, hide, hide ? why : null]);
    await audit(c, a, hide ? 'rank.hide' : 'rank.show', `${u.nickname}(${u.login_id || u.id.slice(0, 8)})`, why ? { reason: why } : null, ip);
    return { ok: true };
  });
}

/* ───────── 라우팅 ───────── */
const R = [
  ['GET', '/me', (a) => ({ me: pub(a) })],
  ['POST', '/me/password', (a, b, qs, id, ip) => changePw(a, b, ip)],
  ['POST', '/me/otp/setup', (a) => otpSetup(a)],
  ['POST', '/me/otp/enable', (a, b, qs, id, ip) => otpEnable(a, b, ip)],
  ['POST', '/me/otp/disable', (a, b, qs, id, ip) => otpDisable(a, b, ip)],
  ['GET', '/admins', (a) => adminList(a)],
  ['POST', '/admins', (a, b, qs, id, ip) => adminCreate(a, b, ip)],
  ['POST', '/admins/:id', (a, b, qs, id, ip) => adminUpdate(a, b, id, ip)],
  ['GET', '/audit', (a, b, qs) => auditList(a, qs)],
  ['GET', '/sets', (a, b, qs) => setList(a, qs)],
  ['POST', '/sets', (a, b, qs, id, ip) => setCreate(a, b, ip)],
  ['GET', '/sets/:id', (a, b, qs, id) => setGet(a, id)],
  ['POST', '/sets/:id', (a, b, qs, id, ip) => setMeta(a, b, id, ip)],
  ['POST', '/sets/:id/quiz', (a, b, qs, id, ip) => quizSave(a, b, id, ip)],
  ['POST', '/sets/:id/swap', (a, b, qs, id, ip) => quizSwap(a, b, id, ip)],
  ['POST', '/sets/:id/quiz/delete', (a, b, qs, id, ip) => quizDelete(a, b, id, ip)],
  ['POST', '/sets/:id/status', (a, b, qs, id, ip) => setStatus(a, b, id, ip)],
  ['POST', '/sets/:id/archive', (a, b, qs, id, ip) => setArchive(a, id, ip)],
  ['POST', '/sets/:id/delete', (a, b, qs, id, ip) => setDelete(a, id, ip)],
  ['GET', '/media', (a) => mediaList(a)],
  ['POST', '/media', (a, b, qs, id, ip) => mediaUpload(a, b, ip)],
  ['POST', '/media/:id', (a, b, qs, id, ip) => mediaMeta(a, b, id, ip)],
  ['GET', '/bank', (a) => bankList(a)],
  ['POST', '/bank', (a, b, qs, id, ip) => bankSave(a, b, ip)],
  ['POST', '/bank/:id/active', (a, b, qs, id, ip) => bankActive(a, b, id, ip)],
  ['POST', '/bank/:id/delete', (a, b, qs, id, ip) => bankDelete(a, id, ip)],
  ['POST', '/media/:id/delete', (a, b, qs, id, ip) => mediaDelete(a, id, ip)],
  ['GET', '/stats/overview', (a, b, qs) => overview(a, qs)],
  ['GET', '/stats/quiz', (a, b, qs) => quizStats(a, qs)],
  ['GET', '/stats/users', (a, b, qs) => userStats(a, qs)],
  ['GET', '/stats/learning', (a, b, qs) => learnStats(a, qs)],
  ['GET', '/rank', (a, b, qs) => rankAdmin(a, qs)],
  ['POST', '/rank/hide', (a, b, qs, id, ip) => rankHide(a, b, ip)],
].map(([m, p, h]) => ({ m, re: new RegExp('^/api/admin' + p.replace(':id', '(\\d{1,9})') + '$'), h }));

// index.mjs 에서 호출: 응답 본문(객체)을 돌려주거나 HttpError 를 던짐
export async function adminApi(req, res, path, qs, readBody) {
  const ip = ipOf(req);
  if (!ipAllowed(ip)) throw new HttpError(403, '허용되지 않은 접속 위치예요');
  if (req.method === 'POST' && req.headers['x-admin'] !== '1') throw new HttpError(403, '잘못된 요청'); // CSRF 방지
  if (path === '/api/admin/login' && req.method === 'POST') return login(req, res, await readBody(req));
  if (path === '/api/admin/logout' && req.method === 'POST') { setCookie(req, res, '', 0); return { ok: true }; }
  for (const r of R) {
    if (r.m !== req.method) continue;
    const m = path.match(r.re);
    if (!m) continue;
    const a = await authed(req);
    const body = req.method === 'POST' ? await readBody(req, path === '/api/admin/media' ? 2.2e6 : undefined) : {};
    // 임시 비밀번호로 들어오면 비밀번호부터 바꾸게
    if (a.must_change && !/^\/api\/admin\/me(\/password)?$/.test(path)) throw new HttpError(428, '비밀번호를 먼저 바꿔 주세요');
    return r.h(a, body, qs, m[1], ip);
  }
  throw new HttpError(404, '없는 API');
}

// 최초 최고 관리자 만들기 (CLI 전용): node --env-file=.env.local server/admin.mjs create <아이디> <이름>
if (process.argv[1]?.endsWith('admin.mjs') && process.argv[2] === 'create') {
  const [, , , loginId, name = '최고 관리자'] = process.argv;
  const pw = tempPw();
  await pool.query(`INSERT INTO admin_users (login_id, name, role, pw_hash) VALUES ($1,$2,'super',$3)
    ON CONFLICT (login_id) DO UPDATE SET pw_hash = EXCLUDED.pw_hash, must_change = true, active = true, fail_count = 0, locked_until = NULL, token_ver = admin_users.token_ver + 1`, [loginId, name, hashPw(pw)]);
  console.log(`관리자 ${loginId} / 임시 비밀번호: ${pw}  (첫 로그인 때 바꿔야 해요)`);
  await pool.end();
}
