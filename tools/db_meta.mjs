// 실제 DB 구조를 tools/db_meta.json으로 뽑아요 (화면설계서 ERD용). 실행: node --env-file=.env.local tools/db_meta.mjs > tools/db_meta.json
import { pool } from '../server/db.mjs';
const cols = (await pool.query(`SELECT table_name t, column_name c, CASE WHEN data_type='USER-DEFINED' THEN udt_name WHEN data_type='ARRAY' THEN udt_name ELSE data_type END ty, character_maximum_length len, is_nullable n, ordinal_position o FROM information_schema.columns WHERE table_schema='public' ORDER BY table_name, ordinal_position`)).rows;
const pk = (await pool.query(`SELECT tc.table_name t, kcu.column_name c FROM information_schema.table_constraints tc JOIN information_schema.key_column_usage kcu ON tc.constraint_name=kcu.constraint_name AND tc.table_schema=kcu.table_schema WHERE tc.constraint_type='PRIMARY KEY' AND tc.table_schema='public'`)).rows;
const fk = (await pool.query(`SELECT conrelid::regclass::text t, a.attname c, confrelid::regclass::text rt FROM pg_constraint co JOIN pg_attribute a ON a.attrelid=co.conrelid AND a.attnum=co.conkey[1] WHERE co.contype='f' AND connamespace='public'::regnamespace`)).rows;
const cnt = (await pool.query(`SELECT relname t, n_live_tup n FROM pg_stat_user_tables`)).rows;
const en = (await pool.query(`SELECT t.typname t, array_agg(e.enumlabel ORDER BY e.enumsortorder) v FROM pg_type t JOIN pg_enum e ON e.enumtypid=t.oid GROUP BY t.typname`)).rows;
console.log(JSON.stringify({ cols, pk, fk, en }));
await pool.end();
