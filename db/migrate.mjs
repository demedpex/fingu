// 스키마/시드 적용 — 마이그레이션은 직접 연결(DATABASE_URL_UNPOOLED) 사용
// 실행: npm run db:migrate   (seed는 products가 비어 있을 때만 1회)
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { applyCases } from './cases.mjs';

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL_UNPOOLED 없음 (.env.local 확인)');

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const sql = (f) => readFile(new URL(f, import.meta.url), 'utf8');
  await client.query(await sql('./schema.sql'));
  console.log('✓ schema.sql');

  const { rows } = await client.query('SELECT count(*)::int AS n FROM products');
  if (rows[0].n === 0 || process.argv.includes('--reseed')) {
    await client.query('BEGIN');
    await client.query(await sql('./seed.sql'));
    await client.query('COMMIT');
    console.log('✓ seed.sql');
  } else {
    console.log('- seed 생략 (이미 있음, 다시 넣으려면 --reseed)');
  }
  console.log('✓ 사건', await applyCases(client));
  const t = await client.query(
    "SELECT count(*)::int AS n FROM information_schema.tables WHERE table_schema='public'"
  );
  console.log('테이블 수:', t.rows[0].n);
} finally {
  await client.end();
}
