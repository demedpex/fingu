// 앱 쿼리용 커넥션 풀 — 장기 실행 Node 서버이므로 node-postgres + 풀링 URL(DATABASE_URL)
import pg from 'pg';

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL 없음 (.env.local 확인)');

// date 컬럼은 문자열('2026-05-16') 그대로 — 타임존 밀림 방지
pg.types.setTypeParser(1082, (v) => v);
pg.types.setTypeParser(20, (v) => Number(v)); // bigint(count, bigserial) → number

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: process.env.VERCEL ? 3 : 10 });

export async function tx(fn) {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const r = await fn(c);
    await c.query('COMMIT');
    return r;
  } catch (e) {
    await c.query('ROLLBACK');
    throw e;
  } finally {
    c.release();
  }
}
