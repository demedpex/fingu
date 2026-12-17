# 업스케일/생성 결과를 assets/ 에 반영 (원본은 assets_orig/ 에 보존)
import os, shutil, glob
from PIL import Image

ORIG, OUT, UP, GEN = "assets_orig", "assets", "tools/_up", "tools/_gen"
if not os.path.isdir(ORIG):
    shutil.copytree(OUT, ORIG)
MAXI, BGW = 640, 1080

def save(im, name):
    if name.startswith("bg_"):
        im = im.convert("RGB")
        if im.width != BGW:
            im = im.resize((BGW, round(im.height * BGW / im.width)), Image.LANCZOS)
        im.save(f"{OUT}/{name}.jpg", quality=84, optimize=True, progressive=True)
    else:
        if max(im.size) > MAXI:
            im.thumbnail((MAXI, MAXI), Image.LANCZOS)
        im.save(f"{OUT}/{name}.webp", quality=88, method=6)

def trim(im, pad=0.06):
    a = im.split()[-1].point(lambda v: 255 if v > 40 else 0)
    bb = a.getbbox()
    if not bb: return im
    im = im.crop(bb)
    p = round(max(im.size) * pad)
    c = Image.new("RGBA", (im.width + 2 * p, im.height + 2 * p), (0, 0, 0, 0))
    c.paste(im, (p, p))
    return c

gen = {os.path.basename(f)[:-4] for f in glob.glob(f"{GEN}/*.png") if not f.endswith(".raw.png")}
done = []
for f in sorted(os.listdir(ORIG)):
    name, ext = f.rsplit(".", 1)
    if name in gen:
        im = Image.open(f"{GEN}/{name}.png")
        im = im.convert("RGBA") if not name.startswith("bg_") else im.convert("RGB")
        if im.mode == "RGBA": im = trim(im)
        save(im, name); done.append(name + "*"); continue
    up = f"{UP}/{name}.up.png"
    if not os.path.exists(up): continue
    o = Image.open(f"{ORIG}/{f}")
    u = Image.open(up).convert("RGB")
    if o.mode in ("RGBA", "LA") or "transparency" in o.info:
        a = o.convert("RGBA").split()[-1].resize(u.size, Image.LANCZOS)
        u = u.convert("RGBA"); u.putalpha(a)
    save(u, name); done.append(name)

# 신규 생성 에셋(스티커/이모지/포즈) + 키프레임(k_*)
origs = {f.rsplit(".", 1)[0] for f in os.listdir(ORIG)}
os.makedirs("tools/_vid", exist_ok=True)
for name in sorted(gen):
    if name.startswith("k_"):
        Image.open(f"{GEN}/{name}.png").convert("RGB").resize((720, round(720 * Image.open(f"{GEN}/{name}.png").height / Image.open(f"{GEN}/{name}.png").width)), Image.LANCZOS).save(f"tools/_vid/{name}.jpg", quality=90)
    elif name not in origs:
        save(trim(Image.open(f"{GEN}/{name}.png").convert("RGBA")), name); done.append(name + "+")
for name in sorted(gen):
    if name.startswith("k_"):
        im = Image.open(f"{GEN}/{name}.png").convert("RGB")
        im = im.resize((900, round(im.height * 900 / im.width)), Image.LANCZOS)
        im.save(f"{OUT}/{name}.webp", quality=85, method=6); done.append(name + "+")
print(len(done), " ".join(done))
