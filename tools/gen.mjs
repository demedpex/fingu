// 깨진/저품질 에셋 재생성 + 온보딩 키프레임 생성 (fal nano-banana edit + birefnet)
// 사용: node --env-file=.env.local tools/gen.mjs [job...]
import { mkdirSync, existsSync } from "node:fs";
import { run, dataUri, download } from "./fal.mjs";

const OUT = "tools/_gen";
mkdirSync(OUT, { recursive: true });
const A = (n) => `assets/${n}`;
const STYLE = "Same cute glossy 3D clay render style as the reference images (soft studio lighting, rounded shapes, vivid pastel colors). No text, no letters, no watermark.";
const ICON = `${STYLE} Single centered object, plain pure white background, nothing else, generous margin.`;

const JOBS = {
  o_candle: { refs: ["o_chart.webp", "o_coin.webp"], prompt: `A 3D icon of a stock candlestick chart: four chunky candlesticks, two red rising and two blue, on a small rounded white card. ${ICON}`, ar: "1:1", cut: true },
  o_coinup: { refs: ["o_coinup.webp", "o_coin.webp"], prompt: `A 3D icon: a big shiny gold coin with a bold green upward arrow swooping up and to the right behind it, fully visible, not cropped. ${ICON}`, ar: "1:1", cut: true },
  o_teddy: { refs: ["o_teddy.webp", "o_piggy.webp"], prompt: `A 3D icon of a cute small brown teddy bear toy sitting, with two tiny yellow sparkles. ${ICON}`, ar: "1:1", cut: true },
  o_iceberg: { refs: ["o_iceberg.webp", "o_coin.webp"], prompt: `A 3D icon of a small iceberg floating, the larger hidden part under a light blue water line visible as a cutaway. ${ICON}`, ar: "1:1", cut: true },
  p_igloo: { refs: ["p_igloo.webp", "p_main.webp"], prompt: `The same black-and-white penguin character standing happily in front of a small round snow igloo. ${ICON}`, ar: "1:1", cut: true },
  // 9:16 배경 (모바일 풀스크린)
  bg_snow: { refs: ["bg_snow.jpg", "bg_ice.jpg"], prompt: `Vertical mobile wallpaper: a bright, soft snowy antarctic landscape, pale sky-blue gradient sky, gentle snow hills and ice, a few floating snowflakes, empty foreground center for a character. ${STYLE}`, ar: "9:16" },
  bg_igloo_fire: { refs: ["bg_igloo_fire.jpg", "bg_snow.jpg"], prompt: `Vertical mobile wallpaper: cozy warm interior of a snow igloo at night, a small campfire glowing orange in the center bottom, soft warm light on curved ice-block walls, empty center for a character. ${STYLE}`, ar: "9:16" },
  bg_det_room: { refs: ["bg_det_room.jpg", "bg_case.jpg"], prompt: `Vertical mobile wallpaper: a cozy detective office room at night, wooden desk with a lamp, cork board with pinned notes and red string, bookshelves, warm amber light, empty center for a character. ${STYLE}`, ar: "9:16" },
  // 스플래시/인트로 영상 키프레임 (캐릭터 포함)
  k_splash: { refs: ["p_wave.webp", "o_logo.webp", "bg_snow.jpg"], prompt: `Vertical mobile splash screen art: the same black-and-white penguin character (exactly like the reference) standing in the lower center on soft snow, waving one flipper, smiling. Background is a clean vivid sky-blue (#348BFF) to lighter blue gradient with gentle falling snowflakes. Top 45% of the image is empty sky for a logo. ${STYLE}`, ar: "9:16" },
  k_intro0: { refs: ["p_coin_run.webp", "o_piggy.webp", "o_coin.webp"], prompt: `Vertical mobile illustration: the same penguin character (exactly like the reference) happily running across a bright snowy field carrying a big gold coin, a pink piggy bank nearby, a few gold coins sparkling in the air, pale sky-blue sky. Character in the center. ${STYLE}`, ar: "9:16" },
  k_intro1: { refs: ["p_det_mag.webp", "bg_det_room.jpg", "o_chart.webp"], prompt: `Vertical mobile illustration: the same detective penguin character (brown deerstalker hat, magnifying glass, exactly like the reference) in a cozy night detective office, examining a glowing rising stock chart paper on the desk, warm amber lamp light. Character in the center. ${STYLE}`, ar: "9:16" },
  k_intro2: { refs: ["p_family.webp", "bg_igloo_fire.jpg", "o_mail.webp"], prompt: `Vertical mobile illustration: the same penguin family (parent penguin and small child penguin, exactly like the reference) hugging warmly inside a cozy igloo next to a small glowing campfire, a letter envelope with a heart nearby. Characters in the center. ${STYLE}`, ar: "9:16" },
  // ── 달성/보상 이펙트용 스티커 · 이모지 · 추가 포즈 ──
  r_trophy: { refs: ["o_star.webp", "o_coin.webp"], prompt: `A 3D icon of a shiny golden trophy cup with a small blue star on it and tiny sparkles. ${ICON}`, ar: "1:1", cut: true },
  r_medal: { refs: ["o_star.webp", "o_coin.webp"], prompt: `A 3D icon of a round gold medal with a sky-blue ribbon, a cute penguin face embossed on the medal. ${ICON}`, ar: "1:1", cut: true },
  r_gift: { refs: ["o_box.webp", "o_star.webp"], prompt: `A 3D icon of a cute gift box with a pink ribbon bow, lid slightly popping open with golden light and sparkles coming out. ${ICON}`, ar: "1:1", cut: true },
  r_crown: { refs: ["o_star.webp", "o_coin.webp"], prompt: `A 3D icon of a small cute golden crown with colorful round gems. ${ICON}`, ar: "1:1", cut: true },
  r_crown2: { refs: ["r_crown.webp", "o_coin.webp"], prompt: `A 3D icon of the exact same cute crown shape as the first reference, but made of shiny polished silver metal with sky-blue and white round gems. ${ICON}`, ar: "1:1", cut: true },
  r_crown3: { refs: ["r_crown.webp", "o_coin.webp"], prompt: `A 3D icon of the exact same cute crown shape as the first reference, but made of shiny warm bronze copper metal with orange and pink round gems. ${ICON}`, ar: "1:1", cut: true },
  r_heart: { refs: ["o_star.webp", "e_smile.webp"], prompt: `A 3D icon of a glossy puffy pink heart with a small white highlight and two tiny sparkles. ${ICON}`, ar: "1:1", cut: true },
  r_fire: { refs: ["o_star.webp", "o_coin.webp"], prompt: `A 3D icon of a cute orange flame (streak fire) with a happy little face. ${ICON}`, ar: "1:1", cut: true },
  r_sparkle: { refs: ["o_star.webp"], prompt: `A 3D icon of three glossy four-pointed sparkle stars, yellow, pink and sky-blue, grouped together. ${ICON}`, ar: "1:1", cut: true },
  r_rocket: { refs: ["o_plane.webp", "o_star.webp"], prompt: `A 3D icon of a cute small rocket, white and sky-blue with an orange flame, flying diagonally upward. ${ICON}`, ar: "1:1", cut: true },
  r_lvup: { refs: ["o_exp.webp", "o_star.webp"], prompt: `A 3D icon of a bold glossy upward arrow badge, yellow-orange gradient, with a little star on top, celebrating a level up. ${ICON}`, ar: "1:1", cut: true },
  r_stamp: { refs: ["o_star.webp", "e_smile.webp"], prompt: `A 3D icon of a round red rubber stamp mark with a smiling penguin face and the shape of a check mark, like a 'well done' teacher stamp. ${ICON}`, ar: "1:1", cut: true },
  e_love: { refs: ["e_smile.webp", "e_sweat.webp"], prompt: `The same glossy 3D yellow emoji face style as the references: a smiling face with heart-shaped eyes. ${ICON}`, ar: "1:1", cut: true },
  e_wow: { refs: ["e_smile.webp", "e_sweat.webp"], prompt: `The same glossy 3D yellow emoji face style as the references: an amazed face with big round open mouth and sparkling eyes. ${ICON}`, ar: "1:1", cut: true },
  e_party: { refs: ["e_smile.webp", "e_sweat.webp"], prompt: `The same glossy 3D yellow emoji face style as the references: a party face wearing a small striped party hat, blowing a party horn. ${ICON}`, ar: "1:1", cut: true },
  e_cool: { refs: ["e_smile.webp", "e_sweat.webp"], prompt: `The same glossy 3D yellow emoji face style as the references: a cool smiling face with black sunglasses. ${ICON}`, ar: "1:1", cut: true },
  e_think: { refs: ["e_smile.webp", "e_sweat.webp"], prompt: `The same glossy 3D yellow emoji face style as the references: a thinking face with one hand on the chin. ${ICON}`, ar: "1:1", cut: true },
  e_cry: { refs: ["e_sad.webp", "e_sweat.webp"], prompt: `The same glossy 3D yellow emoji face style as the references: a crying face with big blue tears streaming. ${ICON}`, ar: "1:1", cut: true },
  p_jump: { refs: ["p_party.webp", "p_main.webp"], prompt: `The same black-and-white penguin character (exactly like the reference) jumping high in the air with joy, both flippers raised, eyes closed happily. ${ICON}`, ar: "1:1", cut: true },
  p_trophy: { refs: ["p_cheer.webp", "p_main.webp"], prompt: `The same black-and-white penguin character (exactly like the reference) proudly holding up a shiny golden trophy above its head, big smile. ${ICON}`, ar: "1:1", cut: true },
  p_thumb: { refs: ["p_wave.webp", "p_main.webp"], prompt: `The same black-and-white penguin character (exactly like the reference) winking and giving a thumbs up with one flipper. ${ICON}`, ar: "1:1", cut: true },
  p_dance: { refs: ["p_party.webp", "p_main.webp"], prompt: `The same black-and-white penguin character (exactly like the reference) dancing happily on one foot, flippers spread, little music notes around. ${ICON}`, ar: "1:1", cut: true },
  p_gift: { refs: ["p_heart.webp", "p_main.webp"], prompt: `The same black-and-white penguin character (exactly like the reference) holding a cute gift box with a pink ribbon, excited. ${ICON}`, ar: "1:1", cut: true },
  p_shy: { refs: ["p_heart.webp", "p_main.webp"], prompt: `The same black-and-white penguin character (exactly like the reference) shyly blushing with pink cheeks, flippers together, a small heart floating. ${ICON}`, ar: "1:1", cut: true },
  p_rich: { refs: ["p_family_coin.webp", "p_main.webp"], prompt: `The same black-and-white penguin character (exactly like the reference) sitting happily on a pile of golden coins, holding one coin up. ${ICON}`, ar: "1:1", cut: true },
  k_party: { refs: ["p_party.webp", "p_main.webp"], prompt: `Square illustration: the same black-and-white penguin character (exactly like the reference) celebrating with confetti and streamers, party hat, on a soft pastel yellow-to-pink radial background with light rays. Character centered, full body. ${STYLE}`, ar: "1:1" },
  // ── 커스텀 반응/상태 아이콘 (범용 이모지 대체) ──
  i_like: { refs: ["r_heart.webp", "o_star.webp"], prompt: `A 3D icon of a cute chubby sky-blue penguin flipper giving a thumbs up, glossy, with two tiny yellow sparkles. ${ICON}`, ar: "1:1", cut: true },
  i_clap: { refs: ["r_heart.webp", "o_star.webp"], prompt: `A 3D icon of two cute chubby black penguin flippers clapping together, little yellow motion sparkles around them. ${ICON}`, ar: "1:1", cut: true },
  i_lock: { refs: ["o_coin.webp", "o_star.webp"], prompt: `A 3D icon of a cute small chubby padlock, glossy sky-blue body with a silver shackle and a small round keyhole. ${ICON}`, ar: "1:1", cut: true },
  i_wait: { refs: ["o_calendar.webp", "o_star.webp"], prompt: `A 3D icon of a cute chubby hourglass with a sky-blue wooden frame and golden sand flowing down. ${ICON}`, ar: "1:1", cut: true },
  i_up: { refs: ["r_lvup.webp", "o_coinup.webp"], prompt: `A 3D icon of a bold chubby glossy coral-red upward arrow, rounded edges, pointing straight up, with a tiny sparkle. ${ICON}`, ar: "1:1", cut: true },
  i_down: { refs: ["r_lvup.webp", "o_coinup.webp"], prompt: `A 3D icon of a bold chubby glossy sky-blue downward arrow, rounded edges, pointing straight down. ${ICON}`, ar: "1:1", cut: true },
  i_check: { refs: ["r_stamp.webp", "o_star.webp"], prompt: `A 3D icon of a chubby glossy round green badge with a bold white check mark in the middle. ${ICON}`, ar: "1:1", cut: true },
  i_letter: { refs: ["o_mail.webp", "r_heart.webp"], prompt: `A 3D icon of a cute pastel pink envelope letter sealed with a small puffy red heart sticker. ${ICON}`, ar: "1:1", cut: true },
  // ── 핀구탐정 회사 로고 (사건당 4개) ──
  c_lunchbox: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of a cute bento lunch box with a golden fried pork cutlet, rice and veggies. ${ICON}`, ar: "1:1", cut: true },
  c_candy: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of a cute pile of colorful wrapped candies and a swirl lollipop. ${ICON}`, ar: "1:1", cut: true },
  c_fan: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of a cute small sky-blue electric desk fan with a soft breeze swirl. ${ICON}`, ar: "1:1", cut: true },
  c_tshirt: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of a cute bright mint short-sleeve summer t-shirt with a small sun print. ${ICON}`, ar: "1:1", cut: true },
  c_gamecart: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of two cute colorful video game cartridges (game cards) stacked, no logos. ${ICON}`, ar: "1:1", cut: true },
  c_claw: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of a cute pink claw crane arcade machine with plush toys inside. ${ICON}`, ar: "1:1", cut: true },
  c_suitcase: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of a cute rolling travel suitcase, coral color, with travel stickers (no text). ${ICON}`, ar: "1:1", cut: true },
  c_book: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of a cute stack of three colorful books with a bookmark. ${ICON}`, ar: "1:1", cut: true },
  c_water: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of a cute water faucet tap with a sparkling clean water drop. ${ICON}`, ar: "1:1", cut: true },
  o_ramen: { refs: ["o_momfood.webp", "c_bread.webp"], prompt: `A 3D icon of a cute steaming bowl of instant ramen noodles with a soft-boiled egg half, green onion and a pair of chopsticks resting on the bowl, warm red and cream bowl. ${ICON}`, ar: "1:1", cut: true },
  c_slime: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of a cute jar of glossy purple-pink slime toy oozing slightly. ${ICON}`, ar: "1:1", cut: true },
  c_rice: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of a cute sack of rice with a golden rice stalk and a small bowl of white rice. ${ICON}`, ar: "1:1", cut: true },
  c_bread: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of a cute fresh loaf of bread and a croissant. ${ICON}`, ar: "1:1", cut: true },
  c_box: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of a cute brown takeout paper bag and a burger box packaging (empty, no logo). ${ICON}`, ar: "1:1", cut: true },
  c_pizza: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of a cute pizza with a slice being pulled, stretchy cheese. ${ICON}`, ar: "1:1", cut: true },
  c_lightstick: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of a cute glowing idol concert light stick, pastel pink with a heart-shaped top. ${ICON}`, ar: "1:1", cut: true },
  c_backpack: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of a cute school backpack, sky-blue with yellow straps. ${ICON}`, ar: "1:1", cut: true },
  c_safe: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of a cute round bank vault safe with a gold coin peeking out. ${ICON}`, ar: "1:1", cut: true },
  c_sofa: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of a cute cozy small orange sofa with a cushion. ${ICON}`, ar: "1:1", cut: true },
  c_fund: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of a cute wicker basket holding several small items: a coin, a tiny house, a tiny factory, a leaf (diversified basket). ${ICON}`, ar: "1:1", cut: true },
  c_skate: { refs: ["o_momfood.webp", "o_teddy.webp"], prompt: `A 3D icon of a cute pair of white ice skates with sky-blue laces on a small ice patch. ${ICON}`, ar: "1:1", cut: true },
  // ── 소개 가이드 페이지 ──
  g_hero: { refs: ["p_family.webp", "p_main.webp", "o_coin.webp"], prompt: `Wide promotional key visual: the same penguin parent and small child penguin (exactly like the references) standing together happily, the child holding a glowing smartphone, gold coins, a pink piggy bank, a small stock chart card and a quiz card floating around them like playful icons. Clean vivid sky-blue (#348BFF) background with soft white arch shapes, a few sparkles. Characters center-right, empty space on the left. ${STYLE}`, ar: "16:9" },
  // 홍보영상 오프닝용 포즈
  v_empty: { refs: ["e_sweat.webp", "p_main.webp", "o_purse.webp"], prompt: `The same black-and-white penguin character (exactly like the second reference) looking shocked with wide eyes and a big sweat drop, holding a wide-open empty brown wallet upside down, one tiny grey moth fluttering out of the wallet. ${ICON}`, ar: "1:1", cut: true },
  v_shop: { refs: ["p_main.webp", "o_bag.webp", "o_coin.webp"], prompt: `The same black-and-white penguin character (exactly like the first reference) happily walking with many colorful shopping bags hanging on both flippers, holding a bubble tea cup, eyes closed with joy. ${ICON}`, ar: "1:1", cut: true },
  v_hero: { refs: ["p_jump.webp", "p_main.webp", "o_coin.webp"], prompt: `The same black-and-white penguin character (exactly like the second reference) in a confident superhero pose, one flipper raised to the sky holding a shiny gold coin, small sky-blue cape flowing, big confident smile. ${ICON}`, ar: "1:1", cut: true },
  // 홍보영상 v2 (첫 경제 수업 콘셉트)
  v_teacher: { refs: ["p_main.webp", "p_book.webp", "o_coin.webp"], prompt: `The same black-and-white penguin character (exactly like the first reference) as a friendly teacher: small round glasses, holding a wooden pointer stick in one flipper, standing next to a small green chalkboard on an easel that shows only a simple drawing of a gold coin and a piggy bank (no letters, no numbers), warm smile. ${ICON}`, ar: "1:1", cut: true },
  v_grad: { refs: ["p_jump.webp", "p_main.webp", "r_trophy.webp"], prompt: `The same black-and-white penguin character (exactly like the second reference) wearing a navy graduation cap with a gold tassel, holding a rolled diploma scroll tied with a red ribbon, jumping with joy, eyes happily closed. ${ICON}`, ar: "1:1", cut: true },
  k_class: { refs: ["k_splash.webp", "p_main.webp", "p_book.webp"], prompt: `Vertical mobile key visual: a cozy bright classroom inside a snowy igloo, a big green chalkboard on the back wall with simple chalk drawings of coins, a piggy bank and an up arrow (no letters, no numbers), small wooden desks, the same black-and-white penguin character (exactly like the second reference) in the center wearing small round glasses and holding a wooden pointer, smiling at the viewer. Soft daylight, pastel sky-blue tones. ${STYLE}`, ar: "9:16" },
  k_grad: { refs: ["k_party.webp", "p_main.webp", "r_trophy.webp"], prompt: `Vertical mobile key visual: the same black-and-white penguin character (exactly like the second reference) in the center wearing a navy graduation cap with a gold tassel and holding a diploma scroll, cheering happily, confetti and streamers in the air, bright sky-blue background with soft light rays and a few sparkles. ${STYLE}`, ar: "9:16" },
  g_start: { refs: ["p_wave.webp", "o_coin.webp"], prompt: `The same penguin character (exactly like the reference) cheerfully waving and pointing forward, holding a smartphone in the other flipper. ${ICON}`, ar: "1:1", cut: true },
};

async function gen(name, j) {
  const out = `${OUT}/${name}.png`;
  if (existsSync(out)) return console.log("skip", name);
  const input = { prompt: j.prompt, image_urls: j.refs.map((r) => dataUri(A(r))), num_images: 1, output_format: "png", aspect_ratio: j.ar };
  let r;
  try { r = await run("fal-ai/nano-banana-pro/edit", { ...input, resolution: "2K" }); }
  catch (e) { console.log("pro failed, fallback", name, e.message.slice(0, 160)); r = await run("fal-ai/nano-banana/edit", input); }
  const raw = `${OUT}/${name}.raw.png`;
  await download(r.images[0].url, raw);
  if (j.cut) {
    const c = await run("fal-ai/birefnet/v2", { image_url: dataUri(raw), model: "General Use (Heavy)", output_format: "png" });
    await download(c.image.url, out);
  } else await download(r.images[0].url, out);
  console.log("ok", name);
}

const want = process.argv.slice(2);
const list = Object.entries(JOBS).filter(([k]) => !want.length || want.includes(k));
let i = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  while (i < list.length) { const [k, j] = list[i++]; try { await gen(k, j); } catch (e) { console.log("FAIL", k, e.message); } }
}));
