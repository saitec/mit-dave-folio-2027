"""Keeps the light of a lamp round, whatever its picture's edges are"""
import numpy as np
from PIL import Image
from scipy.ndimage import binary_fill_holes, distance_transform_edt

def halo(solid, h, w):
    """How much light to keep at each pixel: all of it on the thing itself, none by the edge of the picture. `solid` is the alpha of the thing (0 to 1)"""
    s = np.asarray(Image.fromarray((np.clip(solid, 0, 1) * 255).astype('uint8')).resize((w, h))) / 255; m = binary_fill_holes(s > .62)
    if m.mean() < .01: return None
    ys, xs = np.where(m); room = max(8, min(xs.min(), w - 1 - xs.max(), ys.min(), h - 1 - ys.max()) - 1); k = np.clip(1 - distance_transform_edt(~m) / room, 0, 1); return k * k * (3 - 2 * k)
