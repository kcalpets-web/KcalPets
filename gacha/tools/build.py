#!/usr/bin/env python3
"""ประกอบ gacha/index.html จาก src/ (ไฟล์เดียว ฝังฟอนต์) · --check = เทียบว่าตรง"""
import base64, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent
def font(s, w, r):
    b = base64.b64encode((R / f'docs/art/fonts/mali-{s}-{w}-normal.woff2').read_bytes()).decode()
    return f'@font-face{{font-family:Mali;font-weight:{w};font-display:swap;unicode-range:{r};src:url(data:font/woff2;base64,{b}) format("woff2")}}'
fonts = '\n'.join(font(s, w, r) for w in (500, 700) for s, r in (('thai', 'U+0E00-0E7F,U+200C-200D,U+25CC'), ('latin', 'U+0-FF')))
js = '\n'.join((R / 'src' / f).read_text('utf8') for f in ('pets.js', 'scene.js', 'game.js'))
out = (R / 'src/page.html').read_text('utf8').replace('%%FONTS%%', fonts).replace('%%JS%%', js)
t = R / 'index.html'
if '--check' in sys.argv: ok = t.read_text('utf8') == out; print('ตรงกับ src/' if ok else 'ไม่ตรง ต้อง build ใหม่'); sys.exit(not ok)
t.write_text(out, 'utf8'); print(f'{t} {len(out)//1024} KB')
