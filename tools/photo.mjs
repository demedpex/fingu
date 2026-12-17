// 핀구마켓 실사 상품 사진 (fal nano-banana text-to-image) — 사용: node --env-file=.env.local tools/photo.mjs [name...]
import { mkdirSync, existsSync } from "node:fs";
import { run, download } from "./fal.mjs";
const OUT = "tools/_photo"; mkdirSync(OUT, { recursive: true });
const S = "Professional e-commerce product photography, photorealistic, shot on DSLR, soft diffused studio lighting, subtle natural shadow, clean seamless light warm-gray background (#F4F4F2), centered, square composition, sharp focus, high detail. No text, no logos, no watermark, no people.";
const J = {
  m_tteok: "Korean tteokbokki: chewy rice cakes and fish cake slices in glossy red spicy sauce, with boiled egg and green onion, in a white takeout bowl.",
  m_icecream: "A vanilla soft-serve ice cream cone with a neat swirl, crispy waffle cone.",
  m_mala: "Korean-style malatang: spicy red broth bowl with glass noodles, bok choy, mushrooms, tofu skin, sliced beef, in a white ceramic bowl.",
  m_juice: "A clear plastic cup of fresh orange juice with a straw, condensation droplets, half orange slice beside it.",
  m_burger: "A burger combo meal: cheeseburger with lettuce and tomato, a red paper carton of french fries and a paper cup of cola, on a tray-less surface.",
  m_kimbap: "Korean convenience-store triangle kimbap (onigiri) in clear plastic wrapper with seaweed, two pieces, unbranded plain wrapper.",
  m_pen: "A set of 6 colorful ballpoint pens (pastel colors) neatly arranged diagonally.",
  m_diary: "A pastel blue hardcover diary notebook with elastic band and a ribbon bookmark, slightly angled.",
  m_notebook: "A stack of three plain spiral school notebooks in pastel pink, mint and yellow.",
  m_karaoke: "A coin karaoke voucher concept: a wireless microphone lying next to a few silver coins and a small printed blank ticket card.",
  m_gamecard: "A blank prepaid game gift card (purple gradient plastic card, no text) leaning on a wireless game controller.",
  m_teddy: "A soft plush brown teddy bear toy sitting, fluffy fabric texture, cute.",
  m_claw: "A small claw crane toy machine filled with mini plush toys, glass box with pink frame, miniature arcade.",
  m_tshirt: "A plain white cotton crew-neck t-shirt neatly folded, with a small sky-blue penguin graphic on the chest.",
  m_switch: "A handheld hybrid game console with detachable red and blue controllers, generic unbranded, screen off.",
  m_pokecard: "A fan of colorful collectible trading cards with generic cute monster illustrations and a sealed booster pack, unbranded.",
  m_petset: "A small knitted dog sweater (red and white) folded next to a bag of dog treats and a bone-shaped biscuit, unbranded.",
  m_padding: "A navy kids puffer down jacket with hood, laid flat, quilted texture.",
};
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(J);
await Promise.all(names.map(async (n) => {
  const p = `${OUT}/${n}.png`; if (existsSync(p)) return console.log("skip", n);
  try {
    const r = await run("fal-ai/nano-banana", { prompt: `${J[n]} ${S}`, num_images: 1, aspect_ratio: "1:1", output_format: "png" });
    await download(r.images[0].url, p); console.log("ok", n);
  } catch (e) { console.log("FAIL", n, e.message.slice(0, 200)); }
}));
