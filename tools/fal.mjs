// fal.ai 헬퍼 — 키는 .env.local 의 FAL_KEY (node --env-file=.env.local)
import { readFileSync, writeFileSync } from "node:fs";
const KEY = process.env.FAL_KEY;
if (!KEY) throw new Error("FAL_KEY 없음");
const H = { Authorization: `Key ${KEY}`, "Content-Type": "application/json" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function dataUri(path) {
  const ext = path.split(".").pop().toLowerCase();
  const mime = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : ext === "png" ? "image/png" : "image/webp";
  return `data:${mime};base64,${readFileSync(path).toString("base64")}`;
}

export async function run(model, input, { timeout = 600000 } = {}) {
  const r = await fetch(`https://queue.fal.run/${model}`, { method: "POST", headers: H, body: JSON.stringify(input) });
  const j = await r.json();
  if (!r.ok) throw new Error(`${model} submit ${r.status}: ${JSON.stringify(j).slice(0, 400)}`);
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    await sleep(2500);
    const s = await (await fetch(j.status_url, { headers: H })).json();
    if (s.status === "COMPLETED") break;
    if (s.status === "FAILED" || s.error) throw new Error(`${model} failed: ${JSON.stringify(s).slice(0, 400)}`);
  }
  const res = await fetch(j.response_url, { headers: H });
  const out = await res.json();
  if (!res.ok) throw new Error(`${model} result ${res.status}: ${JSON.stringify(out).slice(0, 400)}`);
  return out;
}

export async function download(url, path) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`download ${r.status}`);
  writeFileSync(path, Buffer.from(await r.arrayBuffer()));
  return path;
}
