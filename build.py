import base64, json, os, re
R = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(R, 'src')
rd = lambda f: open(os.path.join(S, f), encoding='utf-8').read()
assets = {}
for f in sorted(os.listdir(os.path.join(R, 'assets'))):
    n, e = os.path.splitext(f)
    mime = 'image/jpeg' if e == '.jpg' else 'image/webp'
    assets[n] = f'data:{mime};base64,' + base64.b64encode(open(os.path.join(R, 'assets', f), 'rb').read()).decode()
h = rd('index.html')
h = h.replace('<link rel="stylesheet" href="style.css">', '<style>' + rd('style.css') + '</style>')
h = h.replace('/*ASSETS*/null', json.dumps(assets))
for js in ['data.js', 'screens.js', 'screens2.js', 'spec.js']:
    h = h.replace(f'<script src="{js}"></script>', '<script>' + rd(js).replace('</script', '<\\/script') + '</script>')
out = os.path.join(R, '핀구_화면설계서.html')
open(out, 'w', encoding='utf-8').write(h)
print(out, round(len(h) / 1e6, 2), 'MB')
