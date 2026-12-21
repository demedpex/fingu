// 핀구 체험판 서버 — /api/* (Neon DB) + 앱(/) + 에셋(/assets) + 화면설계서(/spec)
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { routes, HttpError } from './api.mjs';
import { adminApi, mediaGet, adminOk } from './admin.mjs';
import { createHash } from 'node:crypto';

// 화면설계서 비밀번호 (데모용 간단 잠금)
const SPEC_PW = process.env.SPEC_PW || '0401';
const SPEC_TOKEN = createHash('sha256').update('fingoo-spec:' + SPEC_PW).digest('hex').slice(0, 32);
const specOk = (req) => (req.headers.cookie || '').split(/;\s*/).includes('fg_spec=' + SPEC_TOKEN);
const SPEC_GATE = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>핀구 화면설계서</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#F2F4F6;font-family:Pretendard,-apple-system,'Apple SD Gothic Neo',sans-serif;color:#191F28}
form{box-sizing:border-box;background:#fff;border-radius:24px;padding:36px 24px;width:min(340px,88vw);box-shadow:0 8px 30px rgba(0,0,0,.08);text-align:center}
h1{font-size:22px;margin:0 0 6px}p{margin:0 0 22px;color:#6B7684;font-size:14px}
input{width:100%;box-sizing:border-box;height:56px;border:2px solid #E5E8EB;border-radius:14px;font-size:24px;text-align:center;letter-spacing:10px;outline:none}input:focus{border-color:#348BFF}
button{margin-top:14px;width:100%;height:54px;border:0;border-radius:14px;background:#348BFF;color:#fff;font-size:17px;font-weight:700;cursor:pointer}
.err{color:#F04452;font-size:13px;margin-top:10px;min-height:18px}</style></head><body>
<form id="f"><h1>핀구 화면설계서</h1><p>비밀번호를 입력해 주세요</p><input id="pw" type="password" inputmode="numeric" maxlength="12" autofocus autocomplete="off"><button>들어가기</button><div class="err" id="e"></div></form>
<script>f.onsubmit=async(ev)=>{ev.preventDefault();const r=await fetch('/spec/auth',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({pw:pw.value})});if(r.ok)location.reload();else{e.textContent='비밀번호가 맞지 않아요';pw.value='';pw.focus()}}</script></body></html>`;

const PORT = Number(process.env.PORT || 3000);
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp', '.mp4': 'video/mp4', '.webmanifest': 'application/manifest+json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' };

const json = (res, code, body) => {
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body ?? null));
};
const readBody = async (req, max = 1e5) => {
  if (process.env.VERCEL && 'body' in req) { const b = req.body; return typeof b === 'string' ? (b ? JSON.parse(b) : {}) : (b || {}); } // Vercel 이 미리 읽어둔 본문
  let s = '';
  for await (const ch of req) { s += ch; if (s.length > max) throw new HttpError(413, '요청이 너무 커요'); }
  try { return s ? JSON.parse(s) : {}; } catch { throw new HttpError(400, '잘못된 요청'); }
};
async function serveFile(res, base, rel, cache, req) {
  const p = normalize(join(base, rel));
  if (!p.startsWith(base)) return false;
  try {
    const st = await stat(p);
    if (!st.isFile()) return false;
    const type = MIME[extname(p)] || 'application/octet-stream';
    const range = req?.headers.range?.match(/bytes=(\d*)-(\d*)/);
    if (range) { // 영상: iOS Safari 는 Range 필요
      const a = range[1] ? +range[1] : 0, b = range[2] ? Math.min(+range[2], st.size - 1) : st.size - 1;
      res.writeHead(206, { 'content-type': type, 'content-range': `bytes ${a}-${b}/${st.size}`, 'accept-ranges': 'bytes', 'content-length': b - a + 1, 'cache-control': cache });
      return createReadStream(p, { start: a, end: b }).pipe(res), true;
    }
    res.writeHead(200, { 'content-type': type, 'cache-control': cache, 'accept-ranges': 'bytes' });
    res.end(await readFile(p));
    return true;
  } catch { return false; }
}

export async function handler(req, res) {
  const url = new URL(req.url, 'http://x');
  const path = decodeURIComponent(url.pathname);
  try {
    const mm = req.method === 'GET' && path.match(/^\/api\/media\/(\d{1,9})$/);
    if (mm) { // 관리자가 올린 그림 (내용이 바뀌지 않으니 오래 캐시)
      const m = await mediaGet(mm[1]);
      if (!m) return json(res, 404, { error: '없는 그림' });
      res.writeHead(200, { 'content-type': m.mime, 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'" });
      return res.end(m.data);
    }
    if (path.startsWith('/api/admin/')) return json(res, 200, await adminApi(req, res, path, url.searchParams, readBody));
    if (path.startsWith('/api/')) {
      for (const r of routes) {
        if (r.m !== req.method) continue;
        const m = path.match(r.re);
        if (!m) continue;
        const body = req.method === 'POST' ? await readBody(req, path === '/api/ledger/photo' ? 1e6 : 1e5) : {};
        return json(res, 200, await r.h(req.headers['x-user'], body, url.searchParams, m[1]));
      }
      return json(res, 404, { error: '없는 API' });
    }
    if (path === '/spec/auth' && req.method === 'POST') {
      const b = await readBody(req).catch(() => ({}));
      if (String(b?.pw || '') !== SPEC_PW) return json(res, 401, { error: '비밀번호가 맞지 않아요' });
      res.setHeader('set-cookie', `fg_spec=${SPEC_TOKEN}; Path=/spec; HttpOnly; SameSite=Lax; Max-Age=2592000`);
      return json(res, 200, { ok: true });
    }
    if (req.method !== 'GET') return json(res, 405, { error: 'method' });
    if (path.startsWith('/assets/') && await serveFile(res, join(ROOT, 'assets'), path.slice(8), 'public, max-age=86400', req)) return;
    if ((path === '/guide' || path === '/guide/') && await serveFile(res, join(ROOT, 'web', 'dist'), 'guide.html', 'no-cache')) return;
    if ((path === '/spec' || path === '/spec/') && !specOk(req)) { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); return res.end(SPEC_GATE); }
    if (path === '/spec' && await serveFile(res, ROOT, '핀구_화면설계서.html', 'no-cache')) return;
    if (path === '/admin-spec') { // 관리자 화면설계서 — 관리자 로그인한 사람만
      res.setHeader('x-robots-tag', 'noindex');
      if (!(await adminOk(req))) { res.writeHead(302, { location: '/admin', 'cache-control': 'no-store' }); return res.end(); }
      if (await serveFile(res, ROOT, '핀구_관리자_화면설계서.html', 'no-store')) return;
    }
    if (path.startsWith('/classic')) { // 이전 바닐라 버전
      const r = path.slice(9) || 'index.html';
      if (await serveFile(res, join(ROOT, 'app'), r, 'no-cache')) return;
    }
    const DIST = join(ROOT, 'web', 'dist');
    if (path === '/admin' || path.startsWith('/admin/')) { // 관리자 웹 (SPA)
      res.setHeader('x-robots-tag', 'noindex'); res.setHeader('x-frame-options', 'DENY');
      if (await serveFile(res, DIST, 'admin.html', 'no-cache')) return;
    }
    const rel = path === '/' ? 'index.html' : path.slice(1);
    if (await serveFile(res, DIST, rel, rel.startsWith('assets-') || rel.startsWith('_v/') ? 'public, max-age=31536000, immutable' : 'no-cache', req)) return;
    if (!extname(path) && await serveFile(res, DIST, 'index.html', 'no-cache')) return; // SPA
    json(res, 404, { error: 'not found' });
  } catch (e) {
    if (e instanceof HttpError) return json(res, e.status, { error: e.message });
    if (e.code === '23505') return json(res, 400, { error: /login/.test(e.constraint) ? '이미 사용 중인 아이디예요' : /nick/.test(e.constraint) ? '이미 사용 중인 닉네임이에요' : '이미 등록된 정보예요' });
    console.error(e);
    json(res, 500, { error: '서버 오류가 났어요' });
  }
}

// 로컬: node server/index.mjs 로 직접 띄움 / Vercel: api/index.mjs 가 handler 만 가져다 씀
if (!process.env.VERCEL) http.createServer(handler).listen(PORT, () => console.log(`fingoo → http://localhost:${PORT}  (설계서: /spec)`));
