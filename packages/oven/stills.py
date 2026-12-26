"""python stills.py [--draft out/pinball]: one plain picture of each machine at rest, for slow lines and for people without JavaScript.
With --draft it puts what is in that folder on one light and one dark sheet instead, to look at."""
import json, sys, pathlib
import numpy as np
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parents[2] / 'apps/web'; DRAFT = '--draft' in sys.argv; IN = pathlib.Path(sys.argv[-1]) if DRAFT else ROOT / 'public/toys'; OUT = ROOT / 'public/toys'
T = json.loads((IN / 'toys.json' if DRAFT else ROOT / 'lib/toys.json').read_text())

def rest(t, tall_=False):
    I = T[t].get('info', {})
    if t == 'pocket' and tall_: I = I['tall']; k = I['k']; return [('tall', 0, 0), ('pad', *I['pad'], 0, k), ('a', *I['a'], 0, k), ('b', *I['b'], 0, k)]
    if t == 'pocket': return [('body', 0, 0), ('pad', *I['pad']), ('a', *I['a']), ('b', *I['b'])]
    if t == 'specs': return [('left', *I['at'][0]), ('right', *I['at'][1]), ('body', 0, 0)]
    if t == 'pinball': return [('body', 0, 0), ('rod', *I['rod']), *[(f'bump{i}', *p) for i, p in enumerate(I['bumps'])], ('flip', I['flips'][0][0] + 39, I['flips'][0][1] - 15, -22), ('flip', I['flips'][1][0] - 39, I['flips'][1][1] - 15, 202), ('ball', I['rod'][0], I['rod'][1] + 62), ('glass', I['glass'][0], I['glass'][1] + 70)]
    if t == 'claw': f = I['floor']; return [('body', 0, 0), *[(n, x, f + (T[t][n]['h'] - 52) * .42, 0, .84) for n, x in zip(('shoe-blue', 'shirt-red', 'shoe-red', 'bag-red', 'shoe-orange'), I['items'])], ('rope', 40, I['rail'] - 50), ('trolley', 40, I['rail']), ('open', 40, I['rail'] - 120)]
    if t == 'room': C = I['cell']; x, y = I['at']; return [('body', 0, y - I['lip'] / 2), ('key', 0, -50), *[('wall', x + (c - 2) * C, y + 1.5 * C) for c in range(5)], ('shelf', -150, -154), ('washer', 118, -154), ('table', -250, -322), ('fridge', 270, -204), ('sofa', 20, -322)]
    if t == 'visor': return [('body', 0, 0)]
    if t == 'range': return [('body', 0, 0)] + [('target', *I['holes'][i]) for i in (1, 6)]
    if t == 'beat' and tall_: I = I['tall']; on = {(0, 0), (4, 0), (5, 0), (2, 1), (6, 1), (0, 2), (2, 2), (4, 2), (6, 2)}; return [('tall', 0, 0)] + [(f'on{r}' if (c, r) in on else 'off', I['x'][c % 4], I['y'][c // 4][r], 0, 1.4) for r in range(3) for c in range(8)] + [('dial', *I['dial'], -90), ('off', *I['knobs'][0]), ('knob1', *I['knobs'][1], 0, 1.15), ('on0', *I['bars'][0]), ('off', *I['bars'][1])]
    if t == 'beat': on = {(0, 0), (4, 0), (2, 1), (6, 1), (1, 2), (3, 2), (5, 2), (7, 2)}; return [('body', 0, 0)] + [(f'on{r}' if (c, r) in on else 'off', x, y) for r, y in enumerate(I['y']) for c, x in enumerate(I['x'])] + [('led', I['x'][0], I['leds'])] + [('dial', *I['dial'], 90), ('off', *I['knobs'][0], 0, .86), ('knob1', *I['knobs'][1]), ('on0', -461, 22, 0, .8), ('off', -461, -50, 0, .8)]
    if t == 'die': return [('f5', 0, 230)] if tall_ else [('f5', -318, 0)]
    if t == 'hello': return [('up', 0, 0)]
    if t == 'toggle': x = I['at'][0]; return [('body', 0, 0), ('spring', (x + 27 + I['end']) / 2, 0), ('knob', x, 0)]
    if t == 'arm':
        import math; OX = 0 if tall_ else 170; a, b = math.radians(118), math.radians(4); u, f = I['upper'], I['fore']; hy = -190 + I['hub'][1]; ex, ey = u * math.cos(a), hy + u * math.sin(a)
        L = [('short' if tall_ else 'bench', -OX, -305), ('base', 0, -190), *[(f'block-{c}', x, -231) for c, x in zip('mit', (-250, -340, -160))], ('clock', 268, -58), ('ledge', 268, 14), ('fore', ex + f / 2 * math.cos(b), ey + f / 2 * math.sin(b), 4), ('upper', ex / 2, (hy + ey) / 2, 118), ('open', ex + f * math.cos(b), ey + f * math.sin(b) - 40)]; return [(n, x + OX, *q) for n, x, *q in L]
    return []
def put(t, parts, K, W, H, glow=False):
    if t == 'pinball': parts = [(l, x, y - 70, *a) for l, x, y, *a in parts] # the display sits over the table
    C = Image.new('RGBA', (W, H))
    for l, x, y, *turn in parts:
        e = T[t][l]; w = e['w'] * K * ((T[t]['info']['end'] - T[t]['info']['at'][0] - 27) / 100 if l == 'spring' else 1); f = IN / f'{t}-{l}{"-glow" if glow else ""}.webp'
        if not f.exists(): continue
        p = Image.open(f).convert('RGBA').resize((round(w), round(e['h'] * K)), Image.LANCZOS)
        if len(turn) > 1: p = p.resize((round(p.width * turn[1]), round(p.height * turn[1])), Image.LANCZOS)
        if turn and turn[0]: p = p.rotate(turn[0], Image.BICUBIC, True)
        q = Image.new('RGBA', (W, H)); q.paste(p, (round(W / 2 + x * K - p.width / 2), round(H / 2 - y * K - p.height / 2))); C = Image.alpha_composite(C, q)
    return C
FRAME = dict(room=(760, 920), arm=(1200, 700), die=(960, 420), beat=(1110, 500), pinball=(600, 1000), pocket=(1020, 560)) # where the parts need more room than the biggest picture
def size(t): L = [v for k, v in T[t].items() if k != 'info' and 'w' in v]; b = max(L, key=lambda l: l['w'] * l['h']); return b['w'], b['h']
if DRAFT:
    for t in [t for t in T if any('w' in v for v in T[t].values())]:
        w, h = FRAME.get(t) or size(t); K = min(1, 900 / w); w = int(w * K); h = int(h * K); names = [k for k in T[t] if k != 'info']; S = Image.new('RGB', (w * 2, h + 170), (250, 249, 251)); S.paste((0, 0, 0), (w, 0, w * 2, h + 170))
        for i in (0, 1):
            C = put(t, rest(t), K, w, h, False); S.paste(C, (w * i, 0), C)
            if i: g = put(t, rest(t), K, w, h, True); S.paste(g, (w, 0), g)
            x = 0
            for n in names:
                f = IN / f'{t}-{n}.webp'
                if not f.exists() or n == 'body': continue
                p = Image.open(f).convert('RGBA'); p.thumbnail((w // max(1, min(len(names) - 1, 9)), 165)); S.paste(p, (w * i + x, h), p); x += p.width
                if x > w: break
        S.save(IN / f'sheet-{t}.png'); print(IN / f'sheet-{t}.png')
    sys.exit()
for t in T:
    if not (parts := rest(t)): continue
    if t == 'pocket': e = T[t]['tall']; put(t, rest(t, True), 1.2, round(e["w"] * 1.2), round(e["h"] * 1.2)).save(OUT / 'pocket-still-tall.webp', quality=84, method=6)
    if t == 'beat': put(t, rest(t, True), 1.1, 704, 1034).save(OUT / 'beat-still-tall.webp', quality=82, method=6)
    if t == 'die': put(t, rest(t, True), 1.1, 704, 968).save(OUT / 'die-still-tall.webp', quality=82, method=6)
    if t == 'arm': put(t, rest(t, True), 1.1, 990, 770).save(OUT / 'arm-still-tall.webp', quality=82, method=6)
    w, h = FRAME.get(t) or size(t); K = 1.3 if w < 500 else 1.1; put(t, parts, K, round(w * K), round(h * K)).save(OUT / f'{t}.webp', quality=82, method=6)

for t in ('pinball', 'claw', 'visor', 'room', 'specs'): # tiny ones, to stand in a line of text like a word
    p = Image.open(OUT / dict(pinball='pinball-bump0.webp', claw='claw-bag-red.webp', room='room-sofa.webp').get(t, f'{t}.webp')).convert('RGBA'); a = p.getchannel('A').point(lambda v: 255 if v > 150 else 0).getbbox(); p = p.crop(a); p.thumbnail((190, 110), Image.LANCZOS)
    if t == 'specs': # a black frame this small would vanish at night
        q = np.asarray(p).astype(float); d = (q[..., :3].max(-1) < 90)[..., None]; q[..., :3] = np.where(d, 118 + q[..., :3] * .9, q[..., :3]); p = Image.fromarray(q.clip(0, 255).astype('uint8'))
    p.save(OUT / f'mini-{t}.webp', quality=84, method=6)
