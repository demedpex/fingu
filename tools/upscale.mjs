// 저해상도 에셋 업스케일: RGB는 ESRGAN 4x, 알파는 원본 알파를 확대해 합성(파이썬 단계)
// 사용: node --env-file=.env.local tools/upscale.mjs [파일명...]
import { readdirSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { run, dataUri, download } from "./fal.mjs";

const SRC = "assets", TMP = "tools/_up";
mkdirSync(TMP, { recursive: true });
const only = process.argv.slice(2);
const files = (only.length ? only : readdirSync(SRC)).filter((f) => /\.(webp|jpg)$/.test(f));

// 1) 각 이미지를 흰 배경 PNG로 평탄화
execFileSync("python3", ["tools/flatten.py", TMP, ...files], { stdio: "inherit" });

let i = 0;
async function worker() {
  while (i < files.length) {
    const f = files[i++];
    const base = f.replace(/\.\w+$/, "");
    const out = `${TMP}/${base}.up.png`;
    if (existsSync(out)) continue;
    try {
      const r = await run("fal-ai/esrgan", { image_url: dataUri(`${TMP}/${base}.flat.png`), scale: 4, model: "RealESRGAN_x4plus_anime_6B", output_format: "png" });
      await download(r.image.url, out);
      console.log("ok", f);
    } catch (e) { console.log("FAIL", f, e.message); }
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
