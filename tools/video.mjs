// 키프레임 → 짧은 루프 영상 (fal kling image-to-video)
// 사용: node --env-file=.env.local tools/video.mjs [name...]
import { existsSync, mkdirSync } from "node:fs";
import { run, dataUri, download } from "./fal.mjs";

const OUT = "tools/_vid";
mkdirSync(OUT, { recursive: true });
const CAM = "Static camera, no zoom, no cuts, gentle seamless looping motion, keep the character design exactly the same, cute 3D animation.";
const JOBS = {
  v_splash: { img: "k_splash", prompt: `The penguin waves its flipper hello happily and bounces slightly, snowflakes gently falling. ${CAM}` },
  v_intro0: { img: "k_intro0", prompt: `The penguin happily jogs in place holding the gold coin, coins sparkle and float, clouds drift slowly. ${CAM}` },
  v_intro1: { img: "k_intro1", prompt: `The detective penguin moves the magnifying glass over the chart paper, curious, then looks up with a smile; lamp light flickers softly, fireplace glows. ${CAM}` },
  v_intro2: { img: "k_intro2", prompt: `The parent penguin hugs the child penguin warmly and they sway gently, the campfire flickers, warm cozy glow. ${CAM}` },
  v_class: { img: "k_class", prompt: `The teacher penguin gently taps the chalkboard with the pointer, then turns to the viewer and nods with a warm smile; soft light, tiny dust sparkles float. ${CAM}` },
  v_grad: { img: "k_grad", prompt: `The penguin graduate jumps and cheers, the graduation cap tassel swings, confetti and streamers fall and swirl gently. ${CAM}` },
  v_party: { img: "k_party", prompt: `The penguin jumps and cheers with joy, confetti and streamers fall and swirl, light rays rotate slowly. ${CAM}` },
};
const want = process.argv.slice(2);
await Promise.all(Object.entries(JOBS).filter(([k]) => !want.length || want.includes(k)).map(async ([k, j]) => {
  const out = `${OUT}/${k}.mp4`;
  if (existsSync(out)) return console.log("skip", k);
  try {
    const r = await run("fal-ai/kling-video/v2.1/standard/image-to-video", { prompt: j.prompt, image_url: dataUri(`tools/_vid/${j.img}.jpg`), duration: "5", negative_prompt: "blur, distort, low quality, text, watermark, extra limbs" }, { timeout: 1200000 });
    await download(r.video.url, out);
    console.log("ok", k);
  } catch (e) { console.log("FAIL", k, e.message); }
}));
