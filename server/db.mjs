// 앱 쿼리용 커넥션 풀 — 장기 실행 Node 서버이므로 node-postgres + 풀링 URL(DATABASE_URL)
import pg from 'pg';

// Vercel·Neon 연동은 POSTGRES_URL 이나 접두사 붙은 이름(예: NEON_DATABASE_URL)으로 넣기도 함
const E = process.env;
export const DB_URL = E.DATABASE_URL || E.POSTGRES_URL || E[Object.keys(E).find((k) => /_DATABASE_URL$/.test(k) && !/UNPOOLED/.test(k))] || E[Object.keys(E).find((k) => /_POSTGRES_URL$/.test(k))];
if (!DB_URL) throw new Error('DATABASE_URL 없음 — 로컬은 .env.local, Vercel 은 Settings → Environment Variables 확인 (설정 후 Redeploy)');

// date 컬럼은 문자열('2026-05-16') 그대로 — 타임존 밀림 방지
pg.types.setTypeParser(1082, (v) => v);
pg.types.setTypeParser(20, (v) => Number(v)); // bigint(count, bigserial) → number

export const pool = new pg.Pool({ connectionString: DB_URL, max: process.env.VERCEL ? 3 : 10 });

export async function tx(fn) {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    c.__tx = true; // 트랜잭션 안인지 표시 (rankPt 잠금용)
    const r = await fn(c);
    await c.query('COMMIT');
    return r;
  } catch (e) {
    await c.query('ROLLBACK');
    throw e;
  } finally {
    c.__tx = false;
    c.release();
  }
}
