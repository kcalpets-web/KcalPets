import json
from PIL import Image, ImageDraw
SP = '/tmp/claude-0/s/349603478338/scratchpad/'
D = json.load(open(SP + 'pets.json'))
A = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
ORDER = ['shiba', 'chick', 'bunny', 'cat', 'panda', 'frog', 'pig', 'penguin']
# per species: B = body-top row (scarf), gem (x,y) top-left of 2x2, wing shift for the right wing (tails)
PAR = {
  'shiba':   dict(B=14, scarf=(6, 16), gem=(11, 5), rshift=-4),
  'chick':   dict(B=14, scarf=(3, 19), gem=(10, 7), rshift=0),
  'bunny':   dict(B=18, scarf=(3, 19), gem=(10, 9), rshift=0),
  'cat':     dict(B=15, scarf=(3, 18), gem=(9, 5), rshift=-6),
  'panda':   dict(B=14, scarf=(3, 19), gem=(10, 4), rshift=0),
  'frog':    dict(B=12, scarf=(3, 19), gem=(10, 5), rshift=0),
  'pig':     dict(B=14, scarf=(3, 18), gem=(10, 5), rshift=-4),
  'penguin': dict(B=12, scarf=(3, 19), gem=(10, 3), rshift=0),
}
WING = ["OO.......", "OFOO.....", "OFFEOO...", ".OFEEEOO.", "OEOFEEEEO", ".OEOFEEEO", "..OEOEEEO", "...O.OEEO", ".......OO"]
W, OX, OY = 36, 7, 3

def adult(k):
    d, p = D[k], PAR[k]
    h = len(d['R']); H = h + OY + 1
    g = [['.'] * W for _ in range(H)]
    for r, row in enumerate(d['R']):
        for c, ch in enumerate(row):
            if ch != '.': g[r + OY][c + OX] = A[ord(ch) - 0x4E00]
    def put(x, y, ch, only_empty=False):
        if 0 <= y + OY < H and 0 <= x + OX < W and (not only_empty or g[y + OY][x + OX] == '.'):
            g[y + OY][x + OX] = ch
    gx, gy = p['gem']
    put(gx, gy, 'F'); put(gx + 1, gy, 'E'); put(gx, gy + 1, 'E'); put(gx + 1, gy + 1, 'D')
    B = p['B']; a, b = p['scarf']
    for x in range(a, b + 1):
        if g[B + OY][x + OX] not in '0.': put(x, B, 'E')
    put(a, B, 'D'); put(b, B, 'D')
    m = (a + b) // 2
    put(m - 1, B + 1, 'D'); put(m, B + 1, 'E'); put(m + 1, B + 1, 'D')
    for i, row in enumerate(WING):
        for j, ch in enumerate(row):
            if ch == '.': continue
            c = '0' if ch == 'O' else ch
            xl, yl = j - 7, B - 4 + i
            put(xl, yl, c, True)
            put(21 - xl, yl + p['rshift'], c, True)
    for x, y in [(-4, 4), (-5, 4), (-3, 4), (-4, 3), (-4, 5)]:
        put(x, y - OY + 3, 'F' if (x, y) == (-4, 4) else 'E', True)
    for x, y in [(27, B + 4), (-5, B + 8), (26, 0)]:
        put(x, y, 'F', True)
    # trim empty rows at the top/bottom
    rows = [''.join(r) for r in g]
    while rows and set(rows[0]) == {'.'}: rows.pop(0)
    while rows and set(rows[-1]) == {'.'}: rows.pop()
    return rows

EGG = ["....OOOO....", "...OWccsO...", "..OWcEEcsO..", "..OccEDccsO.", ".OWccccccsO.", ".OcEEccccEsO", ".OcEDcccEDsO", "OccccccccccO", "OcccEEcccssO", "OccEDDcccssO", ".OcccccccsO.", ".OsccccssssO", "..OsssssssO.", "...OOOOOOO.."]
EGG = [r.ljust(12, '.') for r in EGG]
CRACK = [[(5, 4), (6, 5), (5, 6)], [(7, 7), (6, 8), (7, 9), (8, 8)]]

ELS = {'fire': ('#FF8A3D', '#FFD08A', '#C84A1A', '#ff9a3a', '#ffe08a', '#ffd23a'),
       'ice': ('#A8DDF8', '#F0FAFF', '#4A88B8', '#bde6fa', '#ffffff', '#e0f6ff'),
       'leaf': ('#8DE07A', '#D8F8C8', '#3F9A3A', '#7cd068', '#e0ffb0', '#c8f07a'),
       'earth': ('#D0A06A', '#F0D8B0', '#8A6040', '#c8a070', '#f0d8b0', '#fff3b0'),
       'thunder': ('#FFD23A', '#FFF3A0', '#C89A10', '#ffc83a', '#fff3a0', '#fffbe0'),
       'water': ('#4FA8F0', '#C8ECFF', '#2F6AB8', '#6ac0ff', '#e0f6ff', '#a8e8ff')}

out = {'adult': {}, 'egg': EGG, 'crack': CRACK}
for k in ORDER: out['adult'][k] = adult(k)
json.dump(out, open(SP + 'art/forms.json', 'w'))

# preview: 8 adults (one element each, cycling), plus egg stages and wisps
S = 6
img = Image.new('RGB', (4 * (W * S + 16) + 16, 2 * (40 * S + 30) + 140), '#121214'); dr = ImageDraw.Draw(img)
elk = list(ELS)
for n, k in enumerate(ORDER):
    e, f, dd = ELS[elk[n % 6]][:3]
    pal = {A[i]: c for i, c in enumerate(D[k]['P'])}; pal.update({'E': e, 'F': f, 'D': dd})
    x0 = 16 + (n % 4) * (W * S + 16); y0 = 16 + (n // 4) * (40 * S + 30)
    for y, row in enumerate(out['adult'][k]):
        for x, ch in enumerate(row):
            if ch != '.': dr.rectangle([x0 + x * S, y0 + y * S, x0 + x * S + S - 1, y0 + y * S + S - 1], fill=pal[ch])
    dr.text((x0, y0 + 36 * S), k + ' / ' + elk[n % 6], fill='white')
y0 = 2 * (40 * S + 30) + 10; x0 = 16
for n, el in enumerate(elk):
    e, f, dd, wm, wl, wa = ELS[el]
    pal = {'O': '#44190c', 'W': '#ffffff', 'c': '#FFF0D6', 's': '#E9D2AE', 'E': e, 'D': dd, 'k': '#44190c'}
    rows = [list(r) for r in EGG]
    for cr in CRACK[:min(2, n % 3)]:
        for x, y in cr: rows[y][x] = 'k'
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != '.': dr.rectangle([x0 + x * 7, y0 + y * 7, x0 + x * 7 + 6, y0 + y * 7 + 6], fill=pal[ch])
    x0 += 12 * 7 + 10
img.save(SP + 'art/forms.png')
print({k: (len(v[0]), len(v)) for k, v in out['adult'].items()})
