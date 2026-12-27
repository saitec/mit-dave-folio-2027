"""The things on the front page: one for each chapter, see-through, with a part inside that really works.
Each is about 200 units across. What moves is baked on its own and moved by components/Icon.tsx, which repeats a few positions from here."""
import math, numpy as np
from __main__ import bake
from shop import *
from draw import *
from toys import shell, dome, ball, rr, button, cream, capsule, smooth, chip, paint
from shapely.geometry import LineString, Polygon, Point, box

FINE = 2.4; PART = dict(margin=14, shadow=False, fine=FINE)
def ice(): return paint('ice', (.78, .775, .76), .3)
def soft(p, out, inn): return p.buffer(-out, 24).buffer(out + inn, 24).buffer(-inn, 24)
def slab(p, h, m, at=(0, 0), z=0, r=3): return dome(p, h, m, at, z, r, .3)
def collar(x, y, w, h, z, m=None): return loft('collar', rrect(w, h, min(w, h) * .3), [(0, 0), (0, 10)] + arc(0, 10, 3, 14, 'v', 5), m or ice(), (x, y), z)
def ring(R, r, at, z, h, m): return cutout(Point(0, 0).buffer(R, 48).difference(Point(0, 0).buffer(r, 48)), h, m, at, z, 1.6)
def wedge(a, b, r=200, n=60): return Polygon([(0, 0)] + [(r * math.cos(t), r * math.sin(t)) for t in np.linspace(math.radians(a), math.radians(b), n)])

# ---------------- sentient: it goes round and comes back better
R0, R1 = 45, 95
def loop_shape():
    out = []
    for s in (0, 180):
        band = Point(0, 0).buffer(R1 - 5, 64).difference(Point(0, 0).buffer(R0 + 5, 64)).intersection(wedge(-6, 128)); m = (R0 + R1) / 2
        tip = aff.rotate(Polygon([(m - 45, 4), (m + 45, 4), (m, -52)]), -4, origin=(0, 0)); out.append(aff.rotate(soft(band.union(tip), 4, 5), s + 14, origin=(0, 0)))
    return out
def loop():
    for q in loop_shape(): shell(q, .40, 'purple', .22, 34, 5)
    for s in (0, 180):
        m = (R0 + R1) / 2; a = [math.radians(s + 14 + t) for t in np.linspace(14, 114, 40)]; tube('track', [(m * math.cos(t), m * math.sin(t), 13) for t in a], 2.6, steel())
        for t in (12, 116): t = math.radians(s + 14 + t); loft('stop', disc(8.5), [(0, 0), (0, 13)] + arc(0, 13, 3, 17, 'v'), ice(), (m * math.cos(t), m * math.sin(t)), 5)
        t = math.radians(s + 14 - 19); screw(m * math.cos(t), m * math.sin(t), 8.5, 5)
    loft('hub', disc(36), [(0, 0), (0, 4)] + arc(0, 4, 3, 7, 'v'), plastic('clear', .5), (0, 0), 0); rod(0, 0, .01, 0, 7, 6, steel())
bake('icon', 'loop', 210, 210, loop, 46, fine=FINE)
def loop_run():
    m = (R0 + R1) / 2
    for s in (0, 180):
        for d in (-13, 0, 13): t = math.radians(s + 14 + 40 + d); ball(8.2, steel() if d else paint('dot', (.95, .2, .02), .2), (m * math.cos(t), m * math.sin(t)), 14)
bake('icon', 'loop-run', 190, 190, loop_run, **PART)
bake('icon', 'loop-gear', 66, 66, lambda: (gear(0, 0, 32, 14, ice(), 8, 11, spokes=5), loft('cap', disc(8), [(0, 0), (0, 4)] + arc(0, 4, 3, 7, 'v'), steel(True), (0, 0), 18)), **PART)

# ---------------- shopos: a bag, and what's in it has to be right
def bag():
    q = soft(Polygon([(-74, 42), (74, 42), (90, -98), (-90, -98)]), 16, 0)
    h = [(-38, 34), (-37, 66), (-24, 90), (0, 98), (24, 90), (37, 66), (38, 34)]; tube('handle', [(x, y, 17) for x, y in smooth(h)], 6.5, ice())
    shell(q, .56, 'orange', .24, 38, 5)
    for x in (-38, 38): screw(x, 22, 9, 30)
    rod(0, -78, 0, 14, 11, 3, steel()); collar(0, -76, 30, 12, 5)
    for x in (-64, 64): screw(x * 1.06, -80, 7, 5)
bake('icon', 'bag', 200, 210, bag, 46, fine=FINE)
def bag_tee():
    t = Polygon([(-20, 34), (-46, 22), (-58, -4), (-42, -12), (-33, 0), (-33, -40), (33, -40), (33, 0), (42, -12), (58, -4), (46, 22), (20, 34), (10, 25), (-10, 25)]); slab(soft(t, 2, 2), 11, ice(), (0, 0), 14, 4)
    slab(rr(24, 24, 5, 0, -14), 4, paint('mark', (.95, .2, .02), .3), (0, 0), 24.6, 2)
bake('icon', 'bag-tee', 120, 80, bag_tee, **PART)
bake('icon', 'bag-coil', 26, 40, lambda: coil(0, -20, 0, 20, 12, 9, 5, 1.7, steel()), **PART)

# ---------------- the coach: a headset
def visor():
    q = soft(Polygon([(-84, 52), (84, 52), (92, 34), (92, -30), (74, -56), (34, -56), (13, -26), (-13, -26), (-34, -56), (-74, -56), (-92, -30), (-92, 34)]), 9, 8)
    for s in (-1, 1): shell(rr(34, 46, 10, s * 96, 4), .26, 'lime', .2, 24, 4); [collar(s * 103, y, 9, 5, 4) for y in (-6, 4, 14)]
    shell(q, .52, 'lime', .24, 40, 5)
    for s in (-1, 1):
        loft('barrel', disc(33), [(0, 0), (0, 14)] + arc(0, 14, 3, 18, 'v') + arc(3, 18, 8, 13, 'h') + [(9, 4)], steel(True), (s * 44, -6), 5); loft('glass', disc(25), [(0, 0), (0, 2)], black(), (s * 44, -6), 9)
    rod(-34, 38, 34, 38, 11, 2.2, steel()); [collar(x, 38, 7, 13, 5) for x in (-36, 36)]
    for x in (-72, 72): screw(x, 34, 7.5, 5)
bake('icon', 'visor', 232, 124, visor, 46, fine=FINE)
def iris():
    for i in range(6):
        a = 60 * i; b = aff.rotate(Polygon([(23, 2), (10, 20), (-9, 21.5), (4, 9)]).buffer(-.5).buffer(1.2), a, origin=(0, 0)); cutout(b, 3, steel(), (0, 0), 6 + (i % 2) * 1.2, .5)
    ring(24, 21.4, (0, 0), 8, 5, ice()); ball(5, paint('eye', (.95, .2, .02), .2), (0, 0), 7)
bake('icon', 'visor-iris', 50, 50, iris, **PART)
bake('icon', 'visor-slide', 26, 18, lambda: collar(0, 0, 22, 15, 5), **PART)

# ---------------- scapic and flipkart: will it fit
def chair():
    for x in (-62, 62): loft('leg', rrect(18, 34, 6), [(0, 0), (0, 12)] + arc(0, 12, 3, 16, 'v'), ice(), (x, -88), 0)
    shell(rr(132, 142, 40, 0, 24), .50, 'aqua', .24, 34, 5, step=.35); shell(rr(124, 74, 14, 0, -48), .40, 'aqua', .24, 46, 8, step=.35)
    for s in (-1, 1): shell(rr(48, 112, 22, s * 76, -30), .46, 'aqua', .22, 54, 8, step=.35); screw(s * 76, 2, 7.5, 9); rod(s * 76, -62, s * 76, -20, 14, 3, steel()); collar(s * 76, -62, 15, 8, 9)
    for x, y in ((-28, 66), (28, 66), (0, 44), (-28, 22), (28, 22)): loft('tuft', disc(5.5), [(0, 0), (0, 5)] + arc(0, 5, 3, 8, 'v'), ice(), (x, y), 5)
    for x in (-32, 0, 32): loft('cup', disc(10), [(0, 0), (0, 4), (1, 5)], ice(), (x, -68), 8)
bake('icon', 'chair', 200, 206, chair, 46, fine=FINE)
bake('icon', 'chair-seat', 100, 32, lambda: slab(rr(100, 26, 12), 15, ice(), (0, 0), 12, 6), **PART)
bake('icon', 'chair-coil', 22, 40, lambda: coil(0, -19, 0, 19, 12, 8, 4, 1.8, steel()), **PART)

# ---------------- wearableai: glasses that talk
LX, LENS = 56, soft(Polygon([(-46, 40), (46, 40), (44, -20), (26, -42), (-26, -42), (-44, -20)]), 14, 0)
def specs():
    for s in (-1, 1): loft('lens', np.array(LENS.exterior.coords)[:-1][::-1], [(0, 0), (0, 3), (1, 4)], plastic('clear', .4), (s * LX, 0), 5)
    bridge = box(-20, 14, 20, 34).difference(Point(0, 4).buffer(15)); outer = unary_union([aff.translate(LENS.buffer(13, 24), s * LX, 0) for s in (-1, 1)] + [bridge] + [rr(26, 24, 8, s * 113, 30) for s in (-1, 1)])
    shell(soft(outer, 0, 5).difference(unary_union([aff.translate(LENS.buffer(-9, 24), s * LX, 0) for s in (-1, 1)])), .30, 'pink', .2, 27, 4)
    for s in (-1, 1): screw(s * 114, 30, 7, 5)
bake('icon', 'specs', 256, 116, specs, 46, fine=FINE)
bake('icon', 'specs-bar', 10, 44, lambda: loft('bar', rrect(8, 42, 4), [(0, 0), (0, 5)] + arc(0, 5, 3, 9, 'v'), ice(), (0, 0), 9), margin=10, shadow=False, fine=FINE)

# ---------------- after work: games, mostly
def pad():
    q = unary_union([rr(156, 88, 40, 0, 20)] + [aff.translate(aff.rotate(rr(66, 122, 32), s * 17, origin=(0, 0)), s * 68, -12) for s in (-1, 1)]); q = aff.translate(soft(q, 0, 12), 0, 0)
    shell(q, .50, 'yellow', .26, 40, 5)
    for x in (-24, 24): loft('well', disc(19), [(0, 0), (0, 10)] + arc(0, 10, 3, 13, 'v') + arc(3, 13, 6, 6, 'h'), black(), (x, -16), 5)
    loft('dish', disc(27), [(0, 0), (0, 7)] + arc(0, 7, 3, 10, 'v') + [(6, 9)], plastic('clear', .5), (-60, 24), 5)
    for x, y in ((-82, -42), (82, -42)): screw(x, y, 8.5, 5)
    rod(-10, 40, 10, 40, 11, 5, steel()); [collar(x, 40, 5, 14, 5) for x in (-12, 12)]
bake('icon', 'pad', 226, 160, pad, 46, fine=FINE)
def cross(): a, t = 21, 7.5; slab(soft(box(-a, -t, a, t).union(box(-t, -a, t, a)), 0, 3), 13, ice(), (0, 0), 13, 4)
bake('icon', 'pad-cross', 48, 48, cross, **PART)
def fours():
    for (x, y), c in (((0, 14), (.02, .30, .75)), ((14, 0), (.90, .05, .03)), ((0, -14), (.05, .55, .10)), ((-14, 0), (.55, .06, .55))): dome(Point(0, 0).buffer(8, 32), 12, paint('b' + str(x) + str(y), c, .18), (x, y), 12, 6)
bake('icon', 'pad-fours', 48, 48, fours, **PART)
bake('icon', 'pad-stick', 34, 34, lambda: loft('stick', disc(14.5), [(0, 0), (0, 5)] + arc(0, 5, 3, 9, 'v') + arc(3, 9, 6.5, 6, 'h'), steel(True), (0, 0), 14), **PART)

# ---------------- hello: it started with taking things apart
A = math.radians(-45); turn = lambda x, y: (x * math.cos(A) - y * math.sin(A), x * math.sin(A) + y * math.cos(A))
def driver():
    q = unary_union([rr(112, 66, 28, -42, 0), rr(28, 48, 11, 18, 0)]); q = soft(q, 0, 5); shell(aff.rotate(q, -45, origin=(0, 0)), .5, 'sky', .22, 42, 5, step=.35)
    a, b = turn(-80, 0), turn(-2, 0); rod(*a, *b, 13, 2.4, steel()); s = turn(-84, 0); loft('nut', disc(8, 6), [(0, 0), (0, 12), (1.5, 14)], paint('nut', (.95, .2, .02), .25), s, 5)
bake('icon', 'driver', 200, 200, driver, 46, fine=FINE)
def shaft():
    a, b = turn(22, 0), turn(92, 0); rod(*a, *b, 13, 7, steel()); p = Polygon([(88, 7), (98, 10), (112, 6), (112, -6), (98, -10), (88, -7)]); cutout(aff.rotate(p, -45, origin=(0, 0)), 8, steel(), (0, 0), 9, 1.4)
    cutout(aff.rotate(rr(12, 30, 4, 29, 0), -45, origin=(0, 0)), 16, paint('sleeve', (.95, .2, .02), .25), (0, 0), 6, 2.4)
bake('icon', 'driver-shaft', 190, 190, shaft, 30, fine=FINE)
bake('icon', 'driver-coil', 60, 60, lambda: coil(*turn(-28, 0), *turn(28, 0), 13, 10, 6, 2, steel()), **PART)

# ---------------- the keys along the bottom, the bar they sit in, and buttons with words
def loop_mark(): return unary_union(loop_shape())
GLYPH = dict(
    hello=lambda: aff.rotate(unary_union([rr(92, 50, 18, -44, 0), rr(70, 16, 3, 30, 0), rr(24, 32, 3, 76, 0)]), -45, origin=(0, 0)), sentient=loop_mark,
    shopos=lambda: unary_union([soft(Polygon([(-74, 42), (74, 42), (90, -98), (-90, -98)]), 12, 0), LineString(smooth([(-38, 34), (-34, 74), (0, 94), (34, 74), (38, 34)])).buffer(9)]),
    depaul=lambda: soft(Polygon([(-100, 56), (100, 56), (100, -56), (36, -56), (14, -24), (-14, -24), (-36, -56), (-100, -56)]), 12, 0).difference(unary_union([Point(s * 48, 0).buffer(24) for s in (-1, 1)])),
    flipkart=lambda: unary_union([rr(120, 110, 26, 0, 38), rr(190, 74, 20, 0, -38), rr(20, 30, 5, -62, -84), rr(20, 30, 5, 62, -84)]).difference(LineString([(-52, -14), (52, -14)]).buffer(6)),
    wearableai=lambda: unary_union([aff.translate(LENS.buffer(10), s * 58, 0) for s in (-1, 1)] + [box(-20, 12, 20, 32)]).difference(unary_union([aff.translate(LENS.buffer(-7), s * 58, 0) for s in (-1, 1)])),
    opinions=lambda: rr(160, 160, 34).difference(unary_union([Point(x, y).buffer(17) for x, y in ((-44, -44), (44, 44), (0, 0), (-44, 44), (44, -44))])),
    after=lambda: soft(unary_union([rr(156, 88, 40, 0, 20)] + [aff.translate(aff.rotate(rr(62, 118, 30), s * 17, origin=(0, 0)), s * 68, -12) for s in (-1, 1)]), 0, 10).difference(unary_union([box(-78, 16, -42, 28), box(-66, 4, -54, 40), Point(56, 22).buffer(13)])))
COLOUR = dict(hello='sky', sentient='purple', shopos='orange', depaul='lime', flipkart='aqua', wearableai='pink', opinions='red', after='yellow')
def key(n):
    def build():
        shell(rr(62, 52, 15), .30, COLOUR[n], .2 if COLOUR[n] != 'clear' else .5, 24, 4, step=.3); g = GLYPH[n](); x0, y0, x1, y1 = g.bounds; k = 25 / max(x1 - x0, (y1 - y0) * 1.15); g = aff.scale(aff.translate(g, -(x0 + x1) / 2, -(y0 + y1) / 2), k, k, origin=(0, 0))
        cutout(g, 9, paint('dark', (.05, .05, .055), .3) if COLOUR[n] in ('yellow',) else ice(), (0, 0), 5, .8)
    return build
for n in GLYPH: bake('key', n, 62, 52, key(n), 18, fine=2.6)
def bar(w, h, screws=True):
    def build():
        shell(rr(w, h, 25), .44, 'clear', .5, 26, 4)
        if screws: [screw(s * (w / 2 - 23), 0, 8.5, 5) for s in (-1, 1)]
    return build
bake('bar', 'wide', 600, 78, bar(600, 78), 40, fine=2); bake('bar', 'slim', 344, 60, bar(344, 60, False), 26, fine=2.4)
for c in ('clear', 'purple', 'aqua', 'lime', 'orange'): bake('pill', c, 170, 50, lambda c=c: shell(rr(170, 50, 18), .34, c, .22 if c != 'clear' else .5, 26, 4), 24, fine=2)

# ---------------- 1.2 seconds, on a rail
def rail():
    shell(rr(400, 60, 22), .44, 'lime', .24, 32, 5); rod(-168, 0, 168, 0, 10, 2.4, steel()); [collar(s * 172, 0, 12, 26, 5) for s in (-1, 1)]
    for i in range(1, 12): loft('tick', rrect(1.8, 15 if i % 3 == 0 else 8, .8), [(0, 0), (0, 1.6)], ice(), (-164 + i * 328 / 12, -13 if i % 3 else -11), 5)
bake('rail', 'body', 400, 60, rail, 40, fine=2); bake('rail', 'bead', 36, 44, lambda: (collar(0, 0, 26, 36, 6), loft('mark', rrect(3, 20, 1.4), [(0, 0), (0, 1.4)], paint('m', (.95, .2, .02), .3), (0, 0), 20)), margin=14, shadow=False, fine=FINE)
