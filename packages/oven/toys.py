"""Mit's machines. Every one is a game, so every part that moves is a picture of its own.
Units are page units, (0, 0) is the middle, y goes up. The page reads where things go from the numbers given to note()."""
import math, numpy as np
from __main__ import bake, note
from shop import *
from shop import LIT
from draw import *

# ------------------------------------------------------------ helpers
def shell(p, k, col, depth=.34, top=34, floor=5, at=(0, 0), z=0, step=.5, edge=9):
    """A clear box in any shape: a fat round wall and a thin floor. At night a thread of light runs round inside the wall"""
    for q in parts(p):
        puff(q, tray(k, floor, top), plastic(col, depth), at, z, step)
        if LIT[0] and edge:
            for g in parts(q.buffer(-14 * k, 12)):
                for c in (g.exterior, *g.interiors):
                    n = max(24, int(c.length / 3)); tube('thread', [(at[0] + v.x, at[1] + v.y, z + 7) for v in (c.interpolate(i / n, normalized=True) for i in range(n))], 1.5, lamp(edge, (1, .98, .95)), closed=True)
def dome(p, h, m, at=(0, 0), z=0, r=None, step=.35):
    r = r or h; return [puff(q, [(0, 0), (.3, h * .35)] + arc(.3, h * .35, r, h, 'v', 12), m, at, z, step) for q in parts(p)]
def ball(r, m, at=(0, 0), z=None):
    z = r if z is None else z; return loft('ball', disc(r, 96), [(r - .3, -r)] + [(r - r * math.cos(t), r * math.sin(t)) for t in np.linspace(-1.45, 1.45, 40)] + [(r - .3, r)], m, at, z, 80)
def smooth(p, n=14):
    P = np.array(p, float); out = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        for q in range(n): u = q / n; out.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(out + [P[-1]])
def wire(p, m, r=3, z=11): return tube('wire', [(*q[:2], q[2] if len(q) > 2 else z) for q in smooth(p)], r, m)
def plug(x, y, a, l=16, r=7, z=11, m=None):
    c, s = math.cos(a) * l / 2, math.sin(a) * l / 2; return rod(x - c, y - s, x + c, y + s, z, r, m or white())
def rr(w, h, r, x=0, y=0): return aff.translate(Polygon(rrect(w, h, r, 18)), x, y)
def button(outline, h, m, at=(0, 0), z=0, r=5): return loft('button', outline, [(0, 0), (0, h - r)] + arc(0, h - r, r, h, 'v', 7) + [(r + 3, h - .5)], m, at, z)
def print_(text, size, at, z, m=None, h=1.2): return cutout(aff.translate(words(text, size), 0, 0), h, m or black(), at, z, .3)
def paint(name, c, rough=.3): return mat(name, Base_Color=c, Roughness=rough, Coat_Weight=.5, Coat_Roughness=.08)
def cream(): return paint('cream', (.74, .73, .70), .38)
def hot(): return paint('hot', (.90, .20, .008)) # the orange of everything you press or that moves for you
def grey(): return paint('grey', (.30, .30, .32), .4)
def capsule(a, b, r): return LineString([a, b]).buffer(r, 32)
def pts(a, d=1): return [[round(float(v), d) for v in p] for p in a]
def grille(cols, rows, gap, r, at):
    """A sheet with a hole for every dot"""
    w, h = cols * gap + 14, rows * gap + 14; q = rr(w, h, 12)
    holes = unary_union([Point((i - (cols - 1) / 2) * gap, (j - (rows - 1) / 2) * gap).buffer(r, 8) for i in range(cols) for j in range(rows)])
    loft('dark', rrect(w - 4, h - 4, 11), [(0, 0), (0, 1)], black(), at, 6); cutout(q.difference(holes), 5, cream(), at, 9, .8)
def board(w, h, at, col=(.02, .16, .13), z=5):
    loft('board', rrect(w, h, 8), [(0, 0), (0, 3), (.6, 3.6)], paint('board', col, .45), at, z)
def chip(w, h, at, z=9, legs=5):
    loft('chip', rrect(w, h, 3), [(0, 0), (0, 6), (1.4, 7.5)], black(), at, z)
    for i in range(legs):
        for s in (-1, 1): x = at[0] + (i - (legs - 1) / 2) * w / legs; rod(x, at[1] + s * h / 2, x, at[1] + s * (h / 2 + 5), z + 2, 1.3, steel())

# ------------------------------------------------------------ The handheld. A real screen goes in the window; the page draws the game on it
SW, SH = 456, 264
def pocket():
    shell(rr(900, 440, 96), 1.0, 'clear', .5, 46, 6)
    # behind the plastic: a board, a battery, a speaker, and the wires between them
    board(196, 300, (-326, 0)); board(196, 300, (326, 0)); cu = copper()
    for i in range(7): wire([(-410 + i * 9, -128), (-404 + i * 9, -60 - i * 4), (-372 + i * 4, -30 - i * 5), (-250, -40 - i * 7)], cu, 1.1, 10)
    for i in range(5): wire([(250, -44 - i * 6), (290, -48 - i * 6), (330 + i * 5, -56 - i * 3), (412 - i * 4, -40), (414 - i * 4, 10)], cu, 1.1, 10)
    chip(44, 34, (-268, 118)); chip(24, 24, (276, 128), legs=3)
    for x in (-330, -310): loft('can', disc(8), [(0, 0), (0, 16), (2, 18)], steel(), (x, 122), 9)
    grille(9, 6, 11, 3.1, (334, -108))
    loft('well', disc(74), [(0, 0), (0, 8)] + arc(0, 8, 5, 13, 'v', 5) + [(9, 12)], cream(), (-340, 24), 8)
    q = capsule((312, -2), (374, 64), 48); loft('well2', np.array(q.exterior.coords)[:-1][::-1], [(0, 0), (0, 8)] + arc(0, 8, 5, 13, 'v', 5) + [(9, 12)], cream(), (0, 0), 8)
    # the screen: a black frame with a hole down to a dark sheet
    o = rr(SW + 48, SH + 74, 30, 0, 0); cutout(o.difference(rr(SW + 4, SH + 4, 9, 0, 10)), 26, paint('bezel', (.018, .018, .021), .25), (0, 0), 6, 3); loft('dark', rrect(SW + 12, SH + 12, 6), [(0, 0), (0, 2)], black(), (0, 10), 6)
    print_('mit dave', 14, (-190, -147), 31.6, paint('ink', (.75, .75, .74))); print_('level 9+', 12, (190, -147), 31.6, hot())
    ball(4, lamp(26, (.4, 1, .3), (.3, .8, .2)), (236, -146), 31)
    for x, y in ((-398, 168), (398, 168), (-398, -168), (398, -168)): screw(x, y, 13, 6)
    for x in (-70, 70): button(rrect(76, 17, 8.4), 12, grey(), (x, -186), 8, 4)
    
bake('pocket', 'body', 900, 440, pocket, 60, glow=True)
def pad():
    a, t = 58, 20; q = box(-a, -t, a, t).union(box(-t, -a, t, a)).buffer(-5).buffer(5, 12).buffer(4, 12).buffer(-4, 12); puff(q, [(0, 0), (0.2, 12)] + arc(.2, 12, 6, 20, 'v', 8), paint('pad', (.03, .03, .035), .3), (0, 0), 18, .4)
    for i in range(4): w = aff.rotate(Polygon([(-7, 38), (7, 38), (0, 49)]), 90 * i, origin=(0, 0)); cutout(w, 1.4, lamp(8, (1, .55, .2), (.6, .6, .6)), (0, 0), 37.4, .3)
    ball(9, steel(True), (0, 0), 33)
bake('pocket', 'pad', 120, 120, pad, 30, glow=True)
def fire(letter, col, glow_):
    def build():
        button(disc(38), 24, plastic(col, .3), (0, 0), 16, 9); dome(Point(0, 0).buffer(13), 7, lamp(60, glow_), (0, 0), 14); print_(letter, 30, (0, 0), 40.5, lamp(4, (1, 1, 1), (.95, .95, .94)))
    return build
bake('pocket', 'a', 78, 78, fire('a', 'orange', (1, .45, .1)), 56, glow=True); bake('pocket', 'b', 78, 78, fire('b', 'purple', (.6, .3, 1)), 56, glow=True)
def tall():
    # the same handheld for phones, stood up
    shell(rr(560, 860, 96), 1.0, 'clear', .5, 46, 6); board(480, 400, (0, -206)); cu = copper()
    for i in range(7): wire([(-226, -60 - i * 9), (-190 + i * 3, -64 - i * 9), (-120 + i * 4, -80 - i * 12), (-60, -90 - i * 12), (20, -90 - i * 12)], cu, 1.4, 10)
    for i in range(5): wire([(226 - i * 8, -396), (226 - i * 8, -330 + i * 5), (180 - i * 6, -300 + i * 5), (120 - i * 6, -300)], cu, 1.4, 10)
    chip(54, 40, (52, -96), legs=6); chip(34, 30, (-196, -354), legs=4); grille(11, 5, 13, 3.6, (150, -356))
    for x in (-60, -36): loft('can', disc(9), [(0, 0), (0, 16), (2, 18)], steel(), (x, -374), 9)
    loft('well', disc(104), [(0, 0), (0, 8)] + arc(0, 8, 5, 13, 'v', 5) + [(9, 12)], cream(), (-138, -196), 8)
    q = capsule((74, -232), (178, -150), 66); loft('well2', np.array(q.exterior.coords)[:-1][::-1], [(0, 0), (0, 8)] + arc(0, 8, 5, 13, 'v', 5) + [(9, 12)], cream(), (0, 0), 8)
    o = rr(SW + 44, SH + 82, 34, 0, 208); cutout(o.difference(rr(SW + 4, SH + 4, 9, 0, 220)), 26, paint('bezel', (.018, .018, .021), .25), (0, 0), 6, 3); loft('dark', rrect(SW + 12, SH + 12, 6), [(0, 0), (0, 2)], black(), (0, 220), 6)
    print_('mit dave', 17, (-176, 60), 31.6, paint('ink', (.75, .75, .74))); print_('level 9+', 15, (176, 60), 31.6, hot()); ball(4.4, lamp(26, (.4, 1, .3), (.3, .8, .2)), (226, 60), 31)
    for x, y in ((-226, 378), (226, 378), (-226, -378), (226, -378)): screw(x, y, 13, 6)
bake('pocket', 'tall', 560, 860, tall, 40, glow=True)
# Six cartridges, one for each place. The page prints the labels
def cart(col):
    def build():
        shell(rr(118, 128, 14), .30, col, .26, 26, 4, step=.35, edge=5); board(94, 34, (0, -40), z=5); chip(34, 14, (0, -36), 8, 6)
        for i in range(9): loft('pin', rrect(5, 16, 1), [(0, 0), (0, 2)], copper(), ((i - 4) * 10, -52), 9)
        loft('label', rrect(98, 62, 8), [(0, 0), (0, 13), (1.4, 14.4)], paint('label', (.80, .80, .78), .5), (0, 17), 6)
        for i in range(4): rod(-30, 56 - i * 0 - i * 3.4 + 2, 30, 56 - i * 3.4 + 2, 8, .9, cream()) if i < 2 else None
    return build
for i, col in enumerate(('tang', 'sun', 'cart', 'leaf', 'rose', 'grape')): bake('cart', str(i), 118, 128, cart(col), 34, glow=True)
# The same handheld taken apart, one sheet at a time, for the page to pull up and down
def x_shell(): shell(rr(900, 440, 96), 1.0, 'clear', .5, 46, 6); [screw(x, y, 13, 6) for x, y in ((-398, 168), (398, 168), (-398, -168), (398, -168))]
def x_board():
    q = rr(800, 340, 40).difference(unary_union([Point(x, y).buffer(16) for x in (-370, 370) for y in (-140, 140)])); cutout(q, 5, paint('board', (.02, .16, .13), .45), (0, 0), 4, .6); cu = copper()
    for i in range(9): wire([(-350 + i * 9, -110), (-344 + i * 9, -40 - i * 4), (-240 + i * 4, 10 - i * 7), (-70, 14 - i * 7)], cu, 1.2, 10); wire([(70, 14 - i * 7), (200 - i * 4, 14 - i * 7), (300 + i * 5, 60 - i * 8), (344 - i * 5, 130)], cu, 1.2, 10)
    chip(120, 86, (0, -14), legs=9); chip(44, 34, (-268, 108)); chip(30, 30, (150, 110), legs=3); chip(60, 26, (190, -112), legs=7); ball(6, lamp(30, (.2, 1, .45), (.05, .85, .2)), (-180, 112), 11); ball(6, lamp(30, (.35, .6, 1), (.1, .4, .95)), (-150, 112), 11)
    for x in (-330, -306, -282): loft('can', disc(10), [(0, 0), (0, 22), (2, 24)], steel(), (x, -120), 9)
    grille(9, 5, 11, 3.1, (322, -108))
def x_power(): # the battery, strapped to a tray
    shell(rr(420, 190, 30), .5, 'smoke', .5, 22, 4, step=.45, edge=5)
    for y in (-42, 42): rod(-160, y, 150, y, 34, 32, paint('cell', (.03, .16, .75) if y > 0 else (.03, .62, .17), .35)); rod(150, y, 166, y, 34, 32, steel()); rod(166, y, 178, y, 34, 12, steel())
    for x in (-90, 90): loft('strap', rrect(16, 176, 5), [(0, 0), (0, 3)], black(), (x, 0), 66)
def x_screen():
    o = rr(SW + 48, SH + 74, 30, 0, 0); cutout(o.difference(rr(SW + 4, SH + 4, 9, 0, 10)), 26, paint('bezel', (.018, .018, .021), .25), (0, 0), 6, 3); loft('dark', rrect(SW + 12, SH + 12, 6), [(0, 0), (0, 2)], black(), (0, 10), 6); print_('mit dave', 14, (-190, -147), 31.6, paint('ink', (.75, .75, .74))); print_('level 9+', 12, (190, -147), 31.6, hot())
def x_wells():
    # the two cream plates, with what sits under a button: a rubber dome on gold tracks
    P = (-340, 24); arms = [(P[0] + 40 * x, P[1] + 40 * y) for x, y in ((1, 0), (-1, 0), (0, 1), (0, -1))]; plate = Point(P).buffer(74, 48); hole = lambda at, r: Point(at).buffer(r, 24); gold = paint('gold', (.75, .42, .08), .25)
    cutout(plate.difference(unary_union([hole(q, 15) for q in arms] + [hole(P, 9)])), 12, cream(), (0, 0), 8, 3); q = capsule((312, -2), (374, 64), 48); AB = ((312, -2), (374, 64)); cutout(q.difference(unary_union([hole(x, 30) for x in AB])), 12, cream(), (0, 0), 8, 3)
    for at, r in [(x, 15) for x in arms] + [(x, 30) for x in AB]:
        loft('under', disc(r + 3), [(0, 0), (0, 2)], black(), at, 6); loft('ring', disc(r * .82), [(0, 0), (0, 3)], gold, at, 7); loft('dome', disc(r * .56), [(0, 0), (0, 2)] + arc(0, 2, r * .3, r * .3 + 2, 'v', 8), grey(), at, 9)
    ball(6, steel(), P, 9)
for n, f, w, h in (('shell', x_shell, 900, 440), ('board', x_board, 800, 340), ('power', x_power, 420, 190), ('screen', x_screen, 504, 338), ('wells', x_wells, 900, 440)): bake('apart', n, w, h, f, 40, glow=n in ('shell', 'board'))
note('pocket', tall=dict(screen=[0, 220, SW, SH], pad=[-138, -196], a=[178, -150], b=[74, -232], k=1.36), screen=[0, 10, SW, SH], pad=[-340, 24], a=[374, 64], b=[312, -2])

# ------------------------------------------------------------ The glasses: two lenses that light up. It talks, you answer
def lens_(s): return aff.translate(aff.scale(Polygon(smooth([(-124, 62), (0, 84), (126, 66), (112, -26), (58, -80), (-46, -80), (-112, -30), (-124, 62)], 12)).buffer(-30).buffer(30, 32), s, 1, origin=(0, 0)), s * 176, 0)
L, R = lens_(-1), lens_(1)
def frames():
    bridge = capsule((-60, 48), (60, 48), 19); whole = unary_union([L.buffer(30, 32), R.buffer(30, 32), bridge, capsule((-330, 66), (-280, 62), 26), capsule((330, 66), (280, 62), 26)]).buffer(-9, 20).buffer(9, 20).buffer(14, 20).buffer(-14, 20)
    puff(whole.difference(unary_union([L, R])), [(0, 0), (0, 3)] + arc(0, 3, 13, 38, 'v', 14), plastic('smog', .30), step=.45)
    for s in (-1, 1):
        loft('eye', disc(17), [(0, 0), (0, 6)] + arc(0, 6, 3, 9, 'v', 5) + [(5, 7)], steel(True), (s * 316, 68), 34); ball(9, black(), (s * 316, 68), 40); ball(2.4, white(), (s * 316 - 3, 72), 48)
        chip(24, 14, (s * 226, 100), 6, 4); wire([(s * 300, 48, 16), (s * 262, 90, 16), (s * 226, 98, 14), (s * 120, 100, 14), (s * 60, 60, 16), (0, 46, 16)], copper(), 2)
    dome(Point(0, 48).buffer(7), 6, lamp(40, (.15, 1, .4), (.05, .85, .2)), z=34)
def lens(p, col, tint):
    def build():
        x, y = (176 if p is R else -176), 0; q = aff.translate(p, -x, -y); puff(q.buffer(3), [(0, 0), (.2, 5)] + arc(.2, 5, 22, 14, 'v', 12), plastic(col, .42), step=.4)
        for i, h in enumerate((26, 54, 84, 60, 34)): capsule_ = rr(13, h, 6.4, (i - 2) * 26, 2); dome(capsule_, 7, lamp(26, tint), z=11, r=5)
    return build
bake('specs', 'left', 270, 190, lens(L, 'aqua', (.35, .95, 1)), 60, glow=True); bake('specs', 'right', 270, 190, lens(R, 'volt', (.3, 1, .5)), 60, glow=True)
bake('specs', 'body', 720, 240, frames, 50, glow=True); note('specs', at=[[-176, 0], [176, 0]])

# ------------------------------------------------------------ Pinball: a table that improves itself every time it loses
PW, PH = 480, 760; X0, X1, Y0, Y1 = -208, 208, -350, 348; LANE = 166; bumps = [(-84, 176), (62, 190), (-12, 88), (-104, 20), (88, 30)]
slings = [[(-150, -118), (-150, -176), (-104, -206)], [(108, -118), (108, -176), (62, -206)]]; guides = [[(-208, -196), (-112, -252)], [(LANE, -196), (70, -252)]]
def table():
    shell(rr(PW, PH, 62), .78, 'sea', .40, 48, 5)
    rail = lambda q, col, h=24: puff(q, [(0, 0), (.2, h * .5)] + arc(.2, h * .5, 5, h, 'v', 8), cream() if col == 'cream' else hot() if col == 'tang' else plastic(col, .3), z=5, step=.4)
    rail(capsule((LANE + 5, -320), (LANE + 5, 190), 5.2), 'cream')
    for g in guides: rail(LineString(g).buffer(6, 16), 'tang')
    for g in slings: rail(Polygon(g).buffer(9, 16), 'tang'); q = Polygon(g).centroid; ball(6, lamp(30, (.3, 1, .5), (.6, .95, .7)), (q.x, q.y), 14)
    # the arch that turns the ball round at the top
    t = np.linspace(0, math.pi / 2, 24); arch = LineString([(X1 - 100 + 100 * math.cos(a), Y1 - 100 + 100 * math.sin(a)) for a in t]).buffer(5, 12); rail(arch, 'cream')
    t = np.linspace(math.pi / 2, math.pi, 24); rail(LineString([(X0 + 100 + 100 * math.cos(a), Y1 - 100 + 100 * math.sin(a)) for a in t]).buffer(5, 12), 'cream')
    for x, y in bumps:
        loft('seat', disc(41), [(0, 0), (0, 3), (1, 4)], cream(), (x, y), 5); spiral(x, y, 8, 33, 30, 14, 4, 1.7, copper())
    cu = copper()
    for x, y in bumps: wire([(x, y - 38), (x * .7, y - 90), (x * .3 - 20, -80), (-20 + x * .1, -196), (-18 + x * .05, -300)], cu, 1.6, 7)
    chip(70, 40, (-20, -318), 6, 7)
    for i in range(11): a = math.pi * (.14 + .072 * i); ball(4.2, lamp(16, (1, .8, .3), (.95, .72, .2)) if i % 2 else cream(), (-21 + 118 * math.cos(a), -196 + 104 * math.sin(a)), 7)
    for i in range(3): cutout(aff.translate(Polygon([(-11, -5), (0, 6), (11, -5), (7, -8), (0, -1), (-7, -8)]), 190, -60 + i * 56), 2.5, lamp(8, (.15, 1, .4), (.03, .8, .2)), (0, 0), 5, .5)
    for x, y in ((-160, 262), (-60, 288), (0, 292), (60, 288), (128, 262)): loft('stud', disc(8), [(0, 0), (0, 4), (2, 6)], cream(), (x, y), 5); ball(3.6, lamp(20, (.6, 1, .9), (.2, .75, .65)), (x, y), 10)
    for x in (-186,): 
        for y in (-40, 60, 160): ball(5, lamp(26, (1, .8, .3), (.95, .72, .2)), (x, y), 9)
    for x, y in ((-200, 340), (200, 340), (-200, -340), (200, -340)): screw(x, y, 9, 5)
bake('pinball', 'body', PW, PH, table, 60, glow=True)
def bumper(text, col, tint, size):
    def build():
        loft('skirt', disc(38), [(0, 0), (0, 4), (2, 6)], cream(), (0, 0), 8); button(disc(34), 24, plastic(col, .3), (0, 0), 15, 10); dome(Point(0, 0).buffer(20), 8, lamp(5, tint), z=14)
        cutout(words(text, size), 2.2, lamp(7, (1, 1, 1), (.96, .96, .95)), (0, 0), 38.6, .4)
    return build
for n, (t, c, g, s) in enumerate((('Chat', 'rose', (1, .3, .4), 16), ('ROMA', 'sky', (.4, .6, 1), 14), ('Evo', 'tang', (1, .5, .15), 15), ('Arena', 'grape', (.7, .4, 1), 13.5), ('Eldros', 'leaf', (.5, 1, .3), 14.5))): bake('pinball', f'bump{n}', 80, 80, bumper(t, c, g, s), 32, glow=True)
def flipper():
    a, b = Point(0, 0).buffer(14, 32), Point(78, 0).buffer(8, 32); q = unary_union([a, b]).convex_hull; puff(q, [(0, 0), (.2, 9)] + arc(.2, 9, 5, 22, 'v', 8), hot(), z=9, step=.35); loft('axle', disc(7), [(0, 0), (0, 3), (1, 4)], steel(True), (0, 0), 30)
bake('pinball', 'flip', 190, 40, flipper, 26); bake('pinball', 'ball', 26, 26, lambda: ball(11, mat('chrome', Base_Color=(.86, .86, .87), Metallic=1., Roughness=.09), z=15), 22)
bake('pinball', 'peg', 34, 34, lambda: (button(disc(13), 22, plastic('rose', .3), (0, 0), 6, 7), ball(5, lamp(40, (1, .3, .4), (.95, .9, .9)), (0, 0), 18)), 26, glow=True)
def rod_():
    rod(0, -30, 0, 34, 15, 4.6, steel()); coil(0, -30, 0, 18, 15, 11, 6, 1.8, steel()); loft('head', rrect(30, 11, 4), [(0, 0), (0, 10), (2, 12)], hot(), (0, 38), 9)
bake('pinball', 'rod', 34, 90, rod_, 24)
def glass(): # the display over the table
    shell(rr(480, 118, 44), .5, 'sea', .40, 34, 5, step=.45, edge=6); loft('dark', rrect(430, 80, 16), [(0, 0), (0, 12), (4, 15), (7, 12), (8, 6)], black(), (0, 0), 6)
    for x in (-226, 226): screw(x, 0, 6, 6)
bake('pinball', 'glass', 480, 118, glass, 40, glow=True)
note('pinball', glass=[0, 418, 406, 64], walls=[X0, X1, Y0, Y1], lane=LANE, bumps=pts(bumps), slings=[pts(s) for s in slings], guides=[pts(g) for g in guides], flips=[[-112, -258], [70, -258]], peg=[-21, -304], r=11, arch=100, rod=[(LANE + X1) / 2 + 2, -300])

# ------------------------------------------------------------ The claw: one order, five things, and only one of them is right
CW, CH = 560, 640; FLOOR = -236; TOP = 214
def cabinet():
    shell(rr(CW, CH, 54), .84, 'clear', .95, 50, 5)
    shell(rr(CW - 82, 420, 26, 0, 30), .3, 'clear', .9, 26, 3, z=4, edge=0)
    for i in range(12):
        for j in range(9): loft('peg', disc(3), [(0, 0), (0, 2), (1, 3)], grey(), ((i - 5.5) * 36, 178 - j * 44), 6)
    for y in (TOP + 6, TOP + 22): rod(-222, y, 222, y, 20, 3.4, steel())
    for x in (-226, 226): plug(x, TOP + 14, math.pi / 2, 34, 9, 20, hot())
    # the way out, and a tray to catch it
    puff(capsule((-128, FLOOR + 62), (-128, FLOOR + 6), 4.6), [(0, 0), (.2, 12)] + arc(.2, 12, 4, 22, 'v', 6), hot(), z=5, step=.35)
    loft('counter', rrect(158, 50, 13), [(0, 0), (0, 12), (4, 15), (7, 12), (8, 6)], black(), (146, -280), 6)
    for i in range(4): wire([(-20 + i * 7, -262), (-30 + i * 6, -250), (-190 + i * 3, -248 + i * 2), (-236 + i * 4, -180), (-238 + i * 4, 120), (-226, 206)], copper(), 1.2, 8)
    loft('slot', rrect(150, 44, 14), [(0, 0), (0, 9), (4, 13), (8, 12), (10, 3)], cream(), (-160, -280), 6); print_('out', 13, (-160, -280), 9.5, hot())
    ball(8, lamp(30, (.15, 1, .4), (.03, .8, .2)), (-30, -280), 11)
    for x, y in ((-246, 286), (246, 286), (-246, -286), (246, -286)): screw(x, y, 11, 5)
bake('claw', 'body', CW, CH, cabinet, 60, glow=True)
def trolley(): loft('car', rrect(74, 40, 10), [(0, 0), (0, 12), (3, 16)], cream(), (0, 0), 20); [loft('wheel', disc(8), [(0, 0), (0, 4), (1, 5)], steel(True), (x, 0), 35) for x in (-22, 22)]
bake('claw', 'trolley', 74, 40, trolley, 24); bake('claw', 'rope', 8, 100, lambda: rod(0, -50, 0, 50, 26, 2.4, steel()), 8, shadow=False)
def grab(open_):
    def build():
        loft('hub', disc(17), [(0, 0), (0, 16), (3, 20)], hot(), (0, 24), 18); loft('cap', disc(9), [(0, 0), (0, 3), (1, 4)], steel(True), (0, 24), 38); a = 1.0 if open_ else .60
        for s in (-1, 1): wire([(s * 10, 18, 26), (s * 46 * a, 4, 28), (s * 50 * a, -24, 26), (s * 30 * a, -50, 22)], steel(), 5); ball(6.4, hot(), (s * 30 * a, -50), 22)
        wire([(0, 8, 34), (0, -8, 38), (0, -30, 30)], steel(), 4.4)
    return build
bake('claw', 'open', 120, 120, grab(1), 26); bake('claw', 'shut', 120, 120, grab(0), 26)
shoe = Polygon(smooth([(-38, -20), (-40, 8), (-34, 25), (-16, 27), (-6, 14), (8, 6), (30, 0), (40, -8), (41, -20), (0, -21)], 10)).buffer(0).buffer(-3).buffer(3, 12)
shirt = Polygon([(-15, 34), (-42, 20), (-32, -2), (-23, 4), (-23, -34), (23, -34), (23, 4), (32, -2), (42, 20), (15, 34), (0, 24)]).buffer(-3).buffer(5, 12).buffer(-2, 12)
purse = rr(66, 46, 11, 0, -10)
def sneaker(col):
    def build():
        shell(shoe, .28, col, .22, 26, 4, z=4, step=.25, edge=6); dome(rr(80, 9, 4.2, 0, -21), 26, white(), z=2, r=4)
        for i in range(3): tube('lace', [(-8 + i * 9, 18 - i * 5, 22), (-2 + i * 9, 8 - i * 5, 26)], 1.7, white())
        ball(6, lamp(20, (1, .8, .6)), (-24, 2), 13)
    return build
def tee(col):
    def build():
        shell(shirt, .26, col, .22, 24, 4, z=4, step=.25, edge=6); tube('neck', [(15 * math.cos(t), 33 + 10 * math.sin(t), 22) for t in np.linspace(math.pi, 2 * math.pi, 20)], 2.2, white())
        for i in range(3): rod(-11, 4 - i * 10, 11 - i * 5, 4 - i * 10, 12, 2.4, white())
    return build
def tote(col):
    def build():
        tube('strap', [(20 * math.cos(t), 12 + 24 * math.sin(t), 16) for t in np.linspace(0, math.pi, 24)], 3.4, white()); shell(purse, .30, col, .24, 28, 4, z=4, step=.25, edge=6); loft('clasp', disc(7), [(0, 0), (0, 4), (1, 5)], steel(True), (0, -8), 14)
    return build
for n, b, w, h in (('shoe-red', sneaker('scarlet'), 86, 58), ('shoe-orange', sneaker('orange'), 86, 58), ('shoe-blue', sneaker('sky'), 86, 58), ('shirt-red', tee('scarlet'), 90, 74), ('bag-red', tote('scarlet'), 72, 76)): bake('claw', n, w, h, b, 26, glow=True)
note('claw', floor=FLOOR, rail=TOP + 14, sides=[-196, 196], chute=-128, items=[-82, -8, 66, 134, 200])

# ------------------------------------------------------------ The room: five things, one floor, no gaps
C = 96; RW, RH = 5 * C, 4 * C; RY = 180
LIP = 50 # a wider lower edge, with a key in it
def flat():
    o = rr(RW + 66, RH + 66 + LIP, 34); shell(o, .72, 'sky', .52, 46, 5); grid = LIP / 2; loft('keyseat', rrect(262, 52, 14), [(0, 0), (0, 4), (1.4, 5.4)], black(), (0, -205), 5); grille(5, 3, 11, 3, (-206, -205)); ball(6, lamp(26, (.15, 1, .4), (.03, .8, .2)), (190, -205), 10)
    for i in range(6):
        for j in range(5): loft('stud', disc(5), [(0, 0), (0, 2), (1.4, 3)], cream(), ((i - 2.5) * C, (j - 2) * C + grid), 5)
    for i in range(5):
        for j in range(4): button(rrect(C - 14, C - 14, 10), 4, paint('tile', (.075, .15, .37), .5), ((i - 2) * C, (j - 1.5) * C + grid), 5, 1.5)
bake('room', 'body', RW + 66, RH + 66 + LIP, flat, 40, glow=True)
bake('room', 'key', 250, 42, lambda: button(rrect(246, 38, 10), 24, hot(), (0, 0), 8, 6), 20)
def pillar(): # where the flat has no floor
    button(rrect(C - 12, C - 12, 13), 30, cream(), (0, 0), 6, 7); button(rrect(C - 46, C - 46, 9), 6, paint('cap', (.16, .32, .72), .5), (0, 0), 36, 3); screw(0, 0, 7, 42)
bake('room', 'wall', C, C, pillar, 26, glow=True)
def sofa(): # cells (2,1),(2,2),(3,2),(4,2) of the answer, its long side at the bottom
    b = [(-C * 1.5 + 5, -C + 5, C * 1.5 - 5, -5), (-C * 1.5 + 5, -C + 5, -C / 2 - 5, C - 5)]; q = unary_union([box(*v) for v in b]).buffer(-14).buffer(14, 16); shell(q, .5, 'tang', .32, 40, 6, step=.35)
    m = paint('cushion', (.90, .42, .14), .5)
    for x, y in ((-C, C / 2), (-C, -C / 2), (0, -C / 2), (C, -C / 2)): button(rrect(C - 42, C - 42, 13), 22, m, (x, y), 7, 9)
def fridge():
    shell(rr(C - 10, C * 2 - 10, 16), .46, 'milk', .5, 44, 6, step=.35)
    for y, h in ((52, 60), (-32, 92)): button(rrect(62, h, 8), 20, cream(), (0, y), 7, 5); rod(-20, y - h * .28, -20, y + h * .28, 32, 3, steel())
    ball(3, lamp(30, (.4, .8, 1), (.2, .5, .95)), (20, 70), 27)
def table_():
    shell(rr(C * 2 - 10, C * 2 - 10, 30), .46, 'leaf', .30, 38, 6, step=.35); button(disc(56), 20, cream(), (0, 0), 7, 5); loft('plate', disc(26), [(0, 0), (0, 2), (4, 3), (7, 1.4)], white(), (0, 0), 27)
    for a in range(4): t = a * math.pi / 2 + math.pi / 4; button(disc(15), 16, hot(), (76 * math.cos(t), 76 * math.sin(t)), 7, 5)
def shelf():
    shell(rr(C * 4 - 10, C - 10, 16), .46, 'grape', .34, 40, 6, step=.35); r = np.random.default_rng(4); x = -156; cs = [(.9, .15, .01), (.02, .2, .85), (.75, .74, .7), (.95, .6, .05), (.05, .45, .3), (.03, .03, .035)]; i = 0
    while x < 150: w = r.uniform(12, 22); h = r.uniform(40, 54); button(rrect(w, h, 2.4), 24, paint(f'book{i%6}', cs[i % 6], .45), (x + w / 2, -28 + h / 2), 7, 1); x += w + 2.5; i += 1
def washer():
    shell(rr(C - 10, C - 10, 16), .40, 'milk', .5, 40, 6, step=.35); loft('ring', disc(27), [(0, 0), (0, 14)] + arc(0, 14, 4, 20, 'v', 5) + [(8, 10), (9, 3)], steel(True), (0, -4), 7); dome(Point(0, -4).buffer(18), 16, plastic('sky', .3), z=10); ball(3.4, hot(), (24, 26), 12)
for n, b, w, h in (('sofa', sofa, 3, 2), ('fridge', fridge, 1, 2), ('table', table_, 2, 2), ('shelf', shelf, 4, 1), ('washer', washer, 1, 1)): bake('room', n, w * C, h * C, b, 26, glow=True)
note('room', cell=C, at=[0, RY], lip=LIP)

# ------------------------------------------------------------ The headset: a lamp, and how long you take to answer it
visor = Polygon([(-262, 60), (-236, 128), (236, 128), (262, 60), (254, -70), (190, -128), (74, -122), (0, -62), (-74, -122), (-190, -128), (-254, -70)]).buffer(-46).buffer(46, 40).buffer(20, 24).buffer(-20, 24)
def mask():
    for s in (-1, 1): shell(rr(110, 92, 30, s * 282, 10), .5, 'leaf', .34, 30, 5, step=.45, edge=5); [rod(s * (300 + i * 12), -20, s * (300 + i * 12), 40, 12, 3, cream()) for i in range(3)]
    shell(visor, .92, 'leaf', .46, 58, 6)
    for s in (-1, 1): loft('lens', disc(54), [(0, 0), (0, 10)] + arc(0, 10, 6, 18, 'v', 6) + arc(6, 18, 13, 8, 'h', 5) + [(16, 4)], black(), (s * 112, -26), 7); dome(Point(s * 112, -26).buffer(40), 20, paint('eye glass', (.004, .016, .010), .06), z=9, r=26)
    loft('dark', rrect(260, 58, 14), [(0, 0), (0, 12), (4, 15), (8, 12), (9, 6)], black(), (0, 72), 7)
    for s in (-1, 1): wire([(s * 134, 72), (s * 176, 78), (s * 196, 40), (s * 160, 14)], copper(), 2.2, 13); screw(s * 208, 84, 9, 6); loft('eye', disc(12), [(0, 0), (0, 8), (3, 11), (5, 8)], black(), (s * 214, -54), 8)
bake('visor', 'body', 680, 280, mask, 60, glow=True)
def flash(): 
    for s in (-1, 1): dome(Point(s * 112, -26).buffer(38), 14, lamp(1.7, (.03, 1, .06)), z=14)
bake('visor', 'flash', 680, 280, flash, 60, only_glow=True); note('visor', face=[0, 72, 236, 38], eyes=[[-112, -26], [112, -26]])
def moth(up):
    def build():
        w = Polygon(smooth([(0, 0), (10, 22), (32, 30), (38, 14), (26, 0), (32, -14), (20, -26), (6, -14), (0, 0)], 8)).buffer(0); w = aff.scale(w, .42 if up else 1, 1, origin=(0, 0))
        for s in (-1, 1): puff(aff.scale(w, s, 1, origin=(0, 0)), [(0, 0), (.2, 3)] + arc(.2, 3, 3, 9, 'v', 6), plastic('sun', .16), z=24, step=.25)
        rod(0, -16, 0, 14, 32, 2.8, black())
    return build
bake('visor', 'moth0', 84, 66, moth(0), 26); bake('visor', 'moth1', 84, 66, moth(1), 26)

# ------------------------------------------------------------ The range: eight holes, ten targets
holes = [((i - 1.5) * 166, 62 - j * 154) for j in range(2) for i in range(4)]
def range_():
    shell(rr(760, 440, 58), .86, 'cart', .46, 48, 5)
    for x, y in holes: loft('hole', disc(64), [(0, 0), (0, 10)] + arc(0, 10, 5, 17, 'v', 6) + arc(5, 17, 11, 8, 'h', 5) + [(13, 1)], cream(), (x, y), 5); loft('pit', disc(52), [(0, 0), (0, 1)], black(), (x, y), 6); spiral(x, y, 7, 34, 26, 5, 3, 2, steel())
    loft('dark', rrect(330, 46, 12), [(0, 0), (0, 12), (4, 15), (7, 12), (8, 6)], black(), (-86, 170), 6); grille(12, 3, 10, 2.8, (196, 170))
    for x, y in ((-334, 176), (334, 176), (-334, -176), (334, -176)): screw(x, y, 12, 5)
bake('range', 'body', 760, 440, range_, 60, glow=True)
def target():
    button(disc(47), 15, cream(), (0, 0), 14, 5); 
    for r0, r1 in ((38, 27), (16, 0)): q = Point(0, 0).buffer(r0, 48); q = q.difference(Point(0, 0).buffer(r1, 48)) if r1 else q; cutout(q, 3, lamp(6, (.12, 1, .4), (.03, .78, .20)), (0, 0), 28.4, .8)
bake('range', 'target', 96, 96, target, 30, glow=True); note('range', holes=pts(holes), face=[-86, 170, 306, 28])

# ------------------------------------------------------------ The drum machine: three rows, eight steps
PADX = [-368 + i * 72 for i in range(8)]; PADY = [58, -14, -86]
DIAL = (336, 36); KNOBS = ((243, -102), (308, -102))
def drums():
    shell(rr(996, 380, 52), .84, 'smoke', .60, 48, 5); loft('deck', rrect(620, 262, 22), [(0, 0), (0, 5), (1.4, 6.4)], cream(), (-116, -14), 5)
    for i, x in enumerate(PADX):
        for y in PADY: button(rrect(62, 62, 13), 3, grey(), (x, y), 11, 1.2)
        loft('led', disc(6), [(0, 0), (0, 2), (1, 2.4)], grey(), (x, 104), 11)
    grille(7, 5, 12, 3.4, (394, -96)); loft('dialseat', disc(54), [(0, 0), (0, 5), (1.4, 7)], steel(), DIAL, 5)
    for k in range(5): t = math.radians((k - 2) * 45); loft("mark", rrect(4.4, 12, 2) @ np.array([[math.cos(t), -math.sin(t)], [math.sin(t), math.cos(t)]]), [(0, 0), (0, 3), (.8, 4)], cream(), (DIAL[0] + 65 * math.sin(t), DIAL[1] + 65 * math.cos(t)), 5)
    for x, y in KNOBS: loft('knobseat', disc(31), [(0, 0), (0, 4), (1, 5)], cream(), (x, y), 5)
    for i in range(5): wire([(194, -30 - i * 7), (206 + i * 3, -36 - i * 5), (214 + i * 4, -62), (234 + i * 5, -80)], [copper(), hot()][i % 2], 1.8, 9)
    for x, y in ((-460, 150), (460, 150), (-460, -150), (460, -150)): screw(x, y, 12, 5)
bake('beat', 'body', 996, 380, drums, 60, glow=True)
def step(col, tint, on):
    def build(): z = 9 if on else 14; button(rrect(54, 54, 11), 18, plastic(col, .22) if on else plastic('milk', .5), (0, 0), z, 6); dome(rr(26, 26, 8), 7, lamp(34 if on else .01, tint, (.86, .85, .83)), z=z - 1, r=5)
    return build
for n, (c, t) in enumerate((('volt', (.15, 1, .4)), ('sky', (.35, .6, 1)), ('grape', (.7, .4, 1)))): bake('beat', f'on{n}', 56, 56, step(c, t, 1), 46, glow=True)
bake('beat', 'off', 56, 56, step('milk', (1, 1, 1), 0), 26); bake('beat', 'led', 14, 14, lambda: ball(6, lamp(20, (.15, 1, .4), (.03, .85, .2)), z=16), 40, glow=True)
def dial(m, mark): return lambda: (button(disc(25), 26, m(), (0, 0), 10, 4), loft('top', disc(19), [(0, 0), (0, 1.4)], steel(True), (0, 0), 35.6), loft('mark', rrect(4, 15, 1.8), [(0, 0), (0, 1.4)], mark(), (0, 13), 37))
def genre(): button(disc(42), 34, cream(), (0, 0), 12, 5); loft('top', disc(31), [(0, 0), (0, 1.6)], steel(True), (0, 0), 46); loft('mark', rrect(6, 22, 2.6), [(0, 0), (0, 1.8)], hot(), (0, 18), 47.4)
bake('beat', 'dial', 88, 88, genre, 12, shadow=False); bake('beat', 'knob1', 52, 52, dial(grey, black), 8, shadow=False)
# The same one for phones: stood up, the bar cut in two, so a pad is as wide as a finger
TX = [-174, -58, 58, 174]; TY = [[326, 236, 146], [18, -72, -162]]; TLED = [381, 73]; TD = (168, -318); TK = ((-44, -318), (40, -318)); TB = [(-210, -318), (-134, -318)]
def drums2():
    shell(rr(560, 860, 60), .84, 'smoke', .60, 48, 5)
    for b in (0, 1):
        loft('deck', rrect(486, 306, 24), [(0, 0), (0, 5), (1.4, 6.4)], cream(), (0, TY[b][1] + 10), 5)
        for x in TX:
            for y in TY[b]: button(rrect(88, 82, 16), 3, grey(), (x, y), 11, 1.2)
            loft('led', disc(6), [(0, 0), (0, 2), (1, 2.4)], grey(), (x, TLED[b]), 11)
    loft('dialseat', disc(54), [(0, 0), (0, 5), (1.4, 7)], steel(), TD, 5)
    for k in range(5): t = math.radians((k - 2) * 45); loft("mark", rrect(4.4, 12, 2) @ np.array([[math.cos(t), -math.sin(t)], [math.sin(t), math.cos(t)]]), [(0, 0), (0, 3), (.8, 4)], cream(), (TD[0] + 65 * math.sin(t), TD[1] + 65 * math.cos(t)), 5)
    for x, y in TK: loft('knobseat', disc(34), [(0, 0), (0, 4), (1, 5)], cream(), (x, y), 5)
    for x, y in TB: loft('keyseat', rrect(66, 66, 15), [(0, 0), (0, 4), (1, 5)], cream(), (x, y), 5)
    for i, (a, b, y) in enumerate(((-196, -210, -284), (-120, -134, -284), (-26, -44, -282), (20, 40, -282), (146, 168, -262))): wire([(a, -206), (a, -226), (b, y + 26), (b, y - 4)], [copper(), hot()][i % 2], 2.2, 9) # one from the pads to each thing you turn or press
    grille(9, 2, 12, 3.4, (-2, -384))
    for x, y in ((-242, 392), (242, 392), (-242, -392), (242, -392)): screw(x, y, 12, 5)
bake('beat', 'tall', 560, 860, drums2, 44, glow=True)
note('beat', x=PADX, y=PADY, leds=104, dial=DIAL, knobs=KNOBS, tall=dict(x=TX, y=TY, leds=TLED, dial=TD, knobs=TK, bars=TB))

# ------------------------------------------------------------ The arm: it follows your hand, and it can spell
UP, FORE = 232, 206
def base():
    shell(rr(230, 74, 26, 0, -20), .5, 'smog', .4, 40, 5, step=.4); q = Polygon([(-62, 0), (62, 0), (40, 92), (-40, 92)]).buffer(-14).buffer(14, 24).union(Point(0, 86).buffer(46, 40)).buffer(8).buffer(-8, 20); shell(q, .5, 'sky', .38, 46, 5, step=.4)
    for y in (24, 38, 52): rod(-24, y, 24, y, 13, 3.4, copper())
    for s in (-1, 1): screw(s * 88, -20, 10, 5)
    chip(40, 20, (0, -20), 6, 5); loft('hub', disc(26), [(0, 0), (0, 14), (3, 18)], cream(), (0, 86), 8)
bake('arm', 'base', 240, 230, base, 50, glow=True)
def bone(length, r0, r1, col):
    def build():
        c = length / 2; q = unary_union([Point(-c, 0).buffer(r0, 40), Point(c, 0).buffer(r1, 40), Polygon([(-c, r0 * .62), (c, r1 * .62), (c, -r1 * .62), (-c, -r0 * .62)])]).buffer(9, 20).buffer(-9, 20); shell(q, .42, col, .32, 40, 5, z=16, step=.35)
        rod(-c + r0, 0, c - r1, 0, 30, 4, steel()); coil(-c + r0 + 6, 0, c * .2, 0, 30, 9, 9, 1.8, steel()); plug(c * .34, 0, 0, 26, 10, 30, hot()); wire([(-c + 14, -r0 * .4), (-c * .3, -r0 * .5), (c * .4, -r1 * .5), (c - 12, -r1 * .3)], copper(), 2, 24)
        for x, r in ((-c, r0), (c, r1)): loft('hub', disc(r * .58), [(0, 0), (0, 12), (3, 16)], cream(), (x, 0), 24); loft('pin', disc(r * .3), [(0, 0), (0, 3), (1, 4)], steel(True), (x, 0), 40)
    return build
bake('arm', 'upper', UP + 90, 92, bone(UP, 42, 36, 'sky'), 60, glow=True); bake('arm', 'fore', FORE + 74, 76, bone(FORE, 34, 28, 'sky'), 60, glow=True)
def hand(open_):
    def build():
        loft('wrist', disc(24), [(0, 0), (0, 14), (4, 19)], hot(), (0, 40), 26); loft('pin', disc(9), [(0, 0), (0, 3), (1, 4)], steel(True), (0, 40), 45); g = 46 if open_ else 33
        plug(0, 14, 0, g * 2, 8, 30, cream())
        for s in (-1, 1): puff(Polygon([(s * g, 20), (s * (g + 13), 14), (s * (g + 12), -34), (s * (g + 1), -46), (s * g, -10)]).buffer(-1.5).buffer(3, 10), [(0, 0), (.2, 10)] + arc(.2, 10, 4, 20, 'v', 6), hot(), z=20, step=.3)
    return build
bake('arm', 'open', 128, 130, hand(1), 24); bake('arm', 'shut', 128, 130, hand(0), 24)
for ch, col, t in (('m', 'grape', (.7, .4, 1)), ('i', 'rose', (1, .3, .4)), ('t', 'leaf', (.5, 1, .3))): bake('arm', f'block-{ch}', 64, 64, lambda ch=ch, col=col, t=t: (shell(rr(62, 62, 13), .34, col, .24, 36, 6, step=.3), cutout(words(ch.upper(), 30), 12, lamp(12, t, (.96, .96, .95)), (0, 0), 8, .5)), 40, glow=True)
def ledge():
    shell(rr(250, 40, 14, 0, 0), .34, 'clear', .8, 34, 5, step=.35)
    for i in range(3): loft('dent', rrect(58, 9, 3), [(0, 0), (0, 5), (1, 6)], cream(), ((i - 1) * 76, 0), 5)
bake('arm', 'ledge', 250, 40, ledge, 34, glow=True); note('arm', upper=UP, fore=FORE, hub=[0, 86])

def clock():
    for x in (-74, 74): loft('post', rrect(12, 44, 4), [(0, 0), (0, 10), (2, 12)], steel(), (x, 34), 4)
    shell(rr(226, 66, 16, 0, 0), .4, 'cart', .5, 30, 5, step=.35); loft('counter', rrect(204, 46, 10), [(0, 0), (0, 10), (3, 13), (6, 10), (7, 5)], black(), (0, 0), 20)
bake('arm', 'clock', 226, 110, clock, 30, glow=True)
def bench():
    """Something to stand on: a thick top, two drawers, a rail with tools on it"""
    shell(rr(1106, 74, 16, 0, 0), .5, 'cart', .5, 40, 5, step=.6); loft('top', rrect(1116, 15, 5), [(0, 0), (0, 8), (2, 10)], cream(), (0, 36), 38)
    for s in (-1, 1):
        loft('drawer', rrect(250, 44, 7), [(0, 0), (0, 6), (2, 9)], cream(), (s * 372, -6), 34); loft('pull', rrect(74, 9, 4), [(0, 0), (0, 7), (3, 10)], hot(), (s * 372, -6), 42); screw(s * 526, -6, 9, 34); screw(s * 222, -6, 9, 34)
    for i in range(6): rod(-172 + i * 24, -22, -172 + i * 24, 12 - (i % 3) * 6, 38, 3 + i % 2, steel() if i % 2 else copper())
    [loft('port', disc(9), [(0, 0), (0, 5), (3, 6), (4, 2)], black(), (60 + i * 32, -6), 36) for i in range(4)]
bake('arm', 'bench', 1116, 92, bench, 34, glow=True)
def short():
    """The same bench for a phone, with both its ends"""
    shell(rr(818, 74, 16, 0, 0), .5, 'cart', .5, 40, 5, step=.6); loft('top', rrect(828, 15, 5), [(0, 0), (0, 8), (2, 10)], cream(), (0, 36), 38)
    for s in (-1, 1):
        loft('drawer', rrect(210, 44, 7), [(0, 0), (0, 6), (2, 9)], cream(), (s * 262, -6), 34); loft('pull', rrect(74, 9, 4), [(0, 0), (0, 7), (3, 10)], hot(), (s * 262, -6), 42); screw(s * 386, -6, 9, 34); screw(s * 140, -6, 9, 34)
    for i in range(4): rod(-106 + i * 22, -22, -106 + i * 22, 12 - (i % 3) * 6, 38, 3 + i % 2, steel() if i % 2 else copper())
    [loft('port', disc(9), [(0, 0), (0, 5), (3, 6), (4, 2)], black(), (26 + i * 30, -6), 36) for i in range(3)]
bake('arm', 'short', 828, 92, short, 34, glow=True)

# ------------------------------------------------------------ The die: six things Mit believes
S = 132
def die(rot, face=None, yaw=0):
    """A real cube, turned for real: six pictures of it at rest and six of it falling"""
    def build():
        from mathutils import Euler, Matrix
        made = []; before = set(bpy.context.scene.objects); h = S / 2
        loft('cube', rrect(S, S, 26, 16), [(12, 0), (3.6, 3.6), (0, 12), (0, S - 12), (3.6, S - 3.6), (12, S), (14, S)], plastic('rose', .40), (0, 0), -h, 60)
        spots = {1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)], 4: [(-1, 1), (1, 1), (-1, -1), (1, -1)], 5: [(-1, 1), (1, 1), (0, 0), (-1, -1), (1, -1)], 6: [(-1, 1), (-1, 0), (-1, -1), (1, 1), (1, 0), (1, -1)]}
        order = [face, *[f for f in range(1, 7) if f not in (face, 7 - face)], 7 - face]; turns = [(0, 0), (90, 0), (0, 90), (0, -90), (-90, 0), (180, 0)]
        for f, (ax, ay) in zip(order, turns):
            for x, y in spots[f]:
                o = loft('pip', disc(12), [(0, 0), (0, 1.5)] + arc(0, 1.5, 3, 4, 'v', 5), lamp(9, (1, .95, .9), (.97, .97, .96)), (x * 34, y * 34), h - 3.6); o.matrix_world = Euler((math.radians(ax), math.radians(ay), 0)).to_matrix().to_4x4() @ Matrix.Translation(o.location)
        core = ball(20, steel(True), (0, 0), 0)
        for o in set(bpy.context.scene.objects) - before: o.matrix_world = Matrix.Translation((0, 0, (h + 14) * U)) @ Euler([math.radians(v) for v in rot]).to_matrix().to_4x4() @ Euler((0, 0, math.radians(yaw))).to_matrix().to_4x4() @ o.matrix_basis
    return build
for f in range(1, 7): bake('die', f'f{f}', 200, 200, die((-37, 0, 0), f, 31), 80) # the side that won is on top, and it's the one you see most of
for i, r in enumerate(((34, 18, 10), (58, -30, 40), (-40, 36, 70), (24, 52, 15), (-28, -44, 55), (48, 40, 80))): bake('die', f't{i}', 200, 200, die(r, i + 1), 80)

# ------------------------------------------------------------ The big button
def big(down):
    def build():
        z = -16 if down else 0; loft('plate', rrect(300, 300, 74, 22), [(0, 0), (0, 10)] + arc(0, 10, 9, 22, 'v', 8), cream(), (0, 0), 0)
        for s in (-1, 1): [screw(s * 118, t * 118, 10, 21) for t in (-1, 1)]
        loft('collar', disc(112), [(0, 0), (0, 14)] + arc(0, 14, 7, 24, 'v', 7) + arc(7, 24, 15, 10, 'h', 6), steel(), (0, 0), 20)
        loft('cap', disc(96, 128), [(0, 0), (0, 34)] + arc(0, 34, 30, 60, 'v', 14) + [(60, 63), (80, 64)], plastic('orange', .34), (0, 0), 24 + z, 70); dome(Point(0, 0).buffer(50), 14, lamp(26, (1, .42, .1)), z=26 + max(z, -4))
        cutout(words('hi', 56), 4, lamp(4, (1, 1, 1), (.97, .97, .96)), (0, 0), 85 + z, 1)
    return build
for d in (0, 1): bake('hello', 'down' if d else 'up', 300, 300, big(d), 70, glow=True)

# ------------------------------------------------------------ The scroll marker: a grey Tesla Model 3, the one from before 2024, seen from above. No badge on it
CAR = 250; CW = 49 # nose at the bottom, 250 long and 98 wide. The page shows it at a third
def car():
    ease = lambda v: v * v * (3 - 2 * v); Y = lambda t: (t - .5) * CAR; both = lambda p: [(-x * CW, Y(t)) for x, t in p] + [(x * CW, Y(t)) for x, t in reversed(p)]
    side = np.array(smooth([(0, 0), (.42, .002), (.70, .022), (.86, .075), (.95, .15), (.985, .25), (.97, .40), (.975, .60), (1., .76), (.97, .87), (.88, .945), (.72, .985), (.40, 1), (0, 1)], 24)); order = np.argsort(side[:, 1]); half = lambda t: np.interp(t, side[order, 1], side[order, 0]) * CW
    from scipy.interpolate import PchipInterpolator as line_; belt = line_([0, .02, .06, .14, .27, .5, .8, .93, .98, 1], [11, 17, 22, 27, 32, 34, 36, 37, 34, 27]); roof_ = line_([.255, .30, .36, .42, .48, .56, .64, .72, .80, .87, .90], [0, 7, 15, 21, 24, 25, 23.5, 19, 11, 2.5, 0]); roof = lambda t: roof_(np.clip(t, .255, .90))
    def top(x, y):
        t = np.clip(y / CAR + .5, 0, 1); w = np.maximum(half(t), 1); s = np.clip(np.abs(x) / w, 0, 1); z = belt(t) * (1 - s ** 7) ** .42
        z = z + roof(t) * ease(np.clip((.90 - s) / .34, 0, 1)); hood = np.clip((t - .05) / .06, 0, 1) * np.clip((.29 - t) / .05, 0, 1)
        z = z - 1.9 * hood * np.exp(-((s - (.60 + .5 * (t - .1))) / .07) ** 2) # two creases run down the bonnet
        return z + 2.2 * np.exp(-((s - .86) / .10) ** 2) * (np.exp(-((t - .185) / .06) ** 2) + np.exp(-((t - .80) / .065) ** 2)) # and it's wider over the wheels
    paint_ = mat('midnight', Base_Color=(.20, .215, .235), Metallic=.62, Roughness=.30, Coat_Weight=1., Coat_Roughness=.05); glass = mat('tint', Base_Color=(.006, .008, .011), Roughness=.32, Specular_IOR_Level=.22, Coat_Weight=.10, Coat_Roughness=.12); trim = black()
    front = Polygon(smooth(both([(0, .268), (.45, .276), (.70, .300), (.635, .40), (.59, .44), (.55, .458), (.3, .460), (0, .460)]), 10)).buffer(0); mid = Polygon(both([(.58, .468), (.575, .60)])).buffer(1.5); back = Polygon(smooth(both([(0, .616), (.3, .616), (.54, .618), (.585, .64), (.60, .70), (.595, .78), (.52, .845), (.3, .866), (0, .872)]), 10)).buffer(0)
    windows = [Polygon(smooth([(s * x * CW, Y(t)) for x, t in [(.80, .345), (.70, .43), (.665, .52), (.665, .62), (.69, .70), (.765, .745), (.80, .66), (.815, .50), (.80, .345)]], 10)).buffer(0) for s in (-1, 1)]
    from shapely import contains_xy
    dark = unary_union([front, mid, back, *windows]); N, M = 420, 200; V = []; F = {0: [], 1: []}
    for a in range(N + 1):
        y = Y(.0015 + .997 * a / N); w = half(y / CAR + .5)
        for b in range(M + 1): u = math.sin((b / M - .5) * math.pi) * .999; V.append((u * w, y))
    V = np.array(V); Z = top(V[:, 0], V[:, 1]) + 3
    c = lambda a, b: a * (M + 1) + b
    quads = [(c(a, b), c(a, b + 1), c(a + 1, b + 1), c(a + 1, b)) for a in range(N) for b in range(M)]; mid_ = V[np.array(quads)].mean(1); inside = contains_xy(dark, mid_[:, 0], mid_[:, 1])
    for q, d in zip(quads, inside): F[int(d)].append(q)
    for k, m in ((0, paint_), (1, glass)): obj('car', np.column_stack([V, Z]) * .01, F[k], m, 60)
    def seam(p, r=.55, m=None): p = np.array(smooth(p, 16)); return tube('seam', np.column_stack([p, top(p[:, 0], p[:, 1]) + 3.05]), r, m or trim)
    seam(both([(.80, .085), (.86, .16), (.80, .262)])[:3]); seam([(x * CW, Y(t)) for x, t in [(.80, .085), (.86, .16), (.80, .262)]]); seam([(x * CW, Y(t)) for x, t in [(-.80, .085), (-.5, .052), (0, .044), (.5, .052), (.80, .085)]]) # the bonnet
    seam([(x * CW, Y(t)) for x, t in [(-.62, .868), (-.72, .935), (-.5, .962), (0, .968), (.5, .962), (.72, .935), (.62, .868)]]) # the boot
    for s in (-1, 1):
        P = lambda p: [(s * x * CW, Y(t)) for x, t in p]
        for t in (.325, .525, .735): seam(P([(.83, t), (.90, t + .004), (.95, t + .006)]), .5)
        for t in (.49, .69): seam(P([(.885, t - .022), (.888, t + .012)]), .9, steel()) # handles, flat in the door
        lampbox = Polygon(smooth(P([(.46, .034), (.70, .046), (.86, .10), (.90, .172), (.80, .135), (.62, .078), (.46, .034)]), 10)).buffer(0); cutout(lampbox, 30, mat('lens', Base_Color=(.42, .44, .47), Roughness=.12, Metallic=.5, Coat_Weight=1.), (0, 0), 1.5, .8); q = np.array(smooth(P([(.56, .050), (.71, .064), (.82, .105), (.862, .150)]), 16)); tube('eye', np.column_stack([q, np.full(len(q), 32.)]), 2.1, lamp(60, (1, .97, .88), (.98, .98, .97)))
        rear = Polygon(smooth(P([(.93, .885), (.86, .945), (.70, .982), (.50, .988), (.62, .965), (.80, .925), (.93, .885)]), 10)).buffer(.6); cutout(rear, 34, paint('tail', (.62, .012, .012), .18), (0, 0), 3.5, .8)
        mirror = Polygon(smooth(P([(.93, .318), (1.10, .322), (1.20, .336), (1.19, .352), (1.05, .356), (.93, .346)]), 10)).buffer(.6); puff(mirror, [(0, 0), (0, 4), (1.5, 7), (3, 8)], paint_, (0, 0), 30)
        for t in (.185, .80): loft('tyre', rrect(9, 34, 4), [(0, 0), (0, 16), (2, 18)], black(), (s * CW * .895, Y(t)), 1)
bake('car', 'plain', 118, 256, car, 40)

# ------------------------------------------------------------ Ten medals, one for each machine
line = lambda p, r=2.4: LineString(p).buffer(r, 12); dot = lambda x, y, r: Point(x, y).buffer(r, 24)
def icons():
    ring = lambda r, w: dot(0, 0, r).difference(dot(0, 0, r - w))
    yield 'pocket', box(-4.6, -14, 4.6, 14).union(box(-14, -4.6, 14, 4.6)).buffer(1)
    yield 'pinball', unary_union([Polygon([(-15, -2), (-12, -8), (8, -13), (9, -9), (-11, 3)]).buffer(1.4, 12), dot(6, 6, 6.4)])
    yield 'claw', unary_union([line([(0, 16), (0, 7)]), line([(0, 7), (-11, 0), (-11, -8), (-5, -14)]), line([(0, 7), (11, 0), (11, -8), (5, -14)]), dot(0, 7, 4.4)])
    yield 'visor', rr(32, 21, 8).difference(rr(24, 13, 5)).union(dot(-5, 0, 3.2)).union(dot(5, 0, 3.2)).difference(box(-3, -12, 3, -6.6))
    yield 'room', unary_union([box(-14, -14, 14, -5), box(-14, -14, -5, 5), box(-14, 8, 4, 14), box(8, -2, 14, 14), box(-2, -2, 5, 5)]).buffer(-.8).buffer(1.2)
    yield 'specs', unary_union([rr(15, 13, 5, -9, -1).difference(rr(8.6, 6.6, 2.6, -9, -1)), rr(15, 13, 5, 9, -1).difference(rr(8.6, 6.6, 2.6, 9, -1)), line([(-3, 2), (3, 2)], 1.7)])
    yield 'range', unary_union([ring(15.5, 4.4), dot(0, 0, 5)])
    yield 'beat', unary_union([rr(7.4, 7.4, 1.8, x, y) for x, y in ((-10.5, 10.5), (0, 10.5), (10.5, 0), (-10.5, 0), (0, -10.5), (10.5, -10.5), (10.5, 10.5))])
    yield 'arm', unary_union([line([(-9, -10), (-6, 9), (9, 5)], 2.8), dot(-6, 9, 4.6), box(-15, -15, -2, -10), line([(9, 5), (5, -3)], 2), line([(9, 5), (13, -3)], 2)])
    yield 'sound', unary_union([Polygon([(-14, -5), (-8, -5), (0, -12), (0, 12), (-8, 5), (-14, 5)]).buffer(1), *[LineString([(1 + d * math.cos(t), d * math.sin(t)) for t in np.linspace(-.8, .8, 14)]).buffer(1.8) for d in (6, 12.5)]])
    yield 'die', rr(29, 29, 7).difference(unary_union([dot(0, 0, 3), *[dot(x, y, 3) for x in (-7.4, 7.4) for y in (-7.4, 7.4)]]))
def medal(q, won):
    def build():
        shell(Point(0, 0).buffer(29, 48), .20, 'orange' if won else 'milk', .12 if won else .5, 16, 3, step=.25, edge=0)
        if won: loft('face', disc(22), [(0, 0), (0, 3), (1, 4)], hot(), (0, 0), 3); dome(Point(0, 0).buffer(12), 2, lamp(12, (1, .5, .15)), z=3)
        for g in parts(q): cutout(g, 6, lamp(5, (1, .96, .9), (.97, .97, .96)) if won else grey(), (0, 0), 7, .9)
    return build
for n, q in icons(): bake('medal', n, 60, 60, medal(q, 1), 12, glow=True); bake('medal', n + '0', 60, 60, medal(q, 0), 12)
