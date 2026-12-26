"""Outlines: company marks and letters, as shapely shapes round (0, 0), y up."""
import re, math, pathlib, numpy as np, shapely.affinity as aff
from shapely.geometry import Polygon, Point, LineString, box
from shapely.ops import unary_union
from svgpathtools import parse_path, Line
HERE = pathlib.Path(__file__).parent

def rings(d):
    out = []
    for sub in parse_path(d).continuous_subpaths():
        pts = [s.point(i / n) for s in sub for n in [1 if isinstance(s, Line) else 28] for i in range(n)]
        p = [(z.real, -z.imag) for z in pts]
        if len(p) > 3: out.append(Polygon(p).buffer(0))
    return out
def solid_of(d):
    q = Polygon()
    for r in rings(d): q = q.symmetric_difference(r)
    return q.buffer(0)
def paths(file): return re.findall(r'<path[^>]*?\sd="([^"]+)"', (HERE / 'logos' / file).read_text())
def fitter(shape, w=None, h=None):
    x0, y0, x1, y1 = shape.bounds; k = w / (x1 - x0) if w else h / (y1 - y0); m = [k, 0, 0, k, -k * (x0 + x1) / 2, -k * (y0 + y1) / 2]
    f = lambda p: aff.affine_transform(p, m); f.pt = lambda x, y: (k * x + m[4], -k * y + m[5]); f.k = k; return f
def soften(p, out=2.0, inn=2.0): p = p.buffer(-out, 24).buffer(out, 24); return p.buffer(inn, 24).buffer(-inn, 24)
def parts(g): return list(getattr(g, 'geoms', [g]))
def biggest(g): return max(parts(g), key=lambda q: q.area)
def trace(png, lo, h):
    """A mark that only exists as a small picture: follow its edge at a fraction of a pixel, then calm the curve"""
    from skimage import io, filters, measure
    a = io.imread(HERE / 'logos' / png)[..., :3].mean(-1); a = np.pad(filters.gaussian(np.kron(a, np.ones((4, 4))), 3.4, preserve_range=True), 8)
    P = [Polygon(np.stack([q[:, 1], -q[:, 0]], 1)).buffer(0) for q in measure.find_contours(a, lo) if len(q) > 60]; P = [p for p in P if p.area > 800]; f = fitter(unary_union(P), h=h)
    return [f(p).simplify(.1) for p in sorted(P, key=lambda p: -p.area)]
def words(text, h, weight=600):
    """Words in Tektur, the site's heading font. Outlines in it overlap, so filled ones are joined first and then the holes come out"""
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    from fontTools.pens.svgPathPen import SVGPathPen
    f = instantiateVariableFont(TTFont(HERE / 'tektur.woff2'), {'wght': weight, 'wdth': 100}); G = f.getGlyphSet(); m = f.getBestCmap(); x = 0; out = []
    for ch in text:
        g = G[m[ord(ch)]]; rec = DecomposingRecordingPen(G); g.draw(rec); fill, hole, one = [], [], []
        for cmd in rec.value:
            one.append(cmd)
            if cmd[0] not in ('closePath', 'endPath'): continue
            p = SVGPathPen(G); [getattr(p, c)(*a) for c, a in one]; one = []; L = parse_path(p.getCommands()); n = 90; c = np.array([(q.real, q.imag) for seg in L for q in (seg.point(t) for t in np.linspace(0, 1, 9)[:-1])])
            if len(c) < 3: continue
            area = float(np.sum(c[:, 0] * np.roll(c[:, 1], -1) - np.roll(c[:, 0], -1) * c[:, 1])); (fill if area < 0 else hole).append(Polygon(c).buffer(0))
        q = unary_union(fill).difference(unary_union(hole)); out.append(aff.translate(q, x)); x += g.width
    q = unary_union(out); a, b, c, d = q.bounds; k = h / 700; return aff.scale(aff.translate(q, -(a + c) / 2, -(b + d) / 2), k, k, origin=(0, 0)).simplify(.03) # points too close together tear the mesh
