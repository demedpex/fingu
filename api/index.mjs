// Vercel 서버리스 함수 — /api/*, /spec 요청을 기존 서버 핸들러로 그대로 넘김
import { handler } from '../server/index.mjs';
export default handler;
