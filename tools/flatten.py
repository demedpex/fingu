import sys
from PIL import Image
tmp, files = sys.argv[1], sys.argv[2:]
for f in files:
    im = Image.open(f"assets/{f}").convert("RGBA")
    bg = Image.new("RGBA", im.size, (255, 255, 255, 255))
    bg.alpha_composite(im)
    bg.convert("RGB").save(f"{tmp}/{f.rsplit('.', 1)[0]}.flat.png")
