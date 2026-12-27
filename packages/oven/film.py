"""Turns the frames from packages/check/film.mjs into docs/front.gif. Run film.mjs first."""
from pathlib import Path
from PIL import Image

here = Path(__file__).parent
film = here / "out/film"
n = int((film / "count.txt").read_text())
frames = [Image.open(film / f"{i:04}.jpg").convert("RGB").resize((800, 500), Image.LANCZOS) for i in range(n)]
frames = [f.quantize(128, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE) for f in frames]
to = here.parents[1] / "docs/front.gif"
frames[0].save(to, save_all=True, append_images=frames[1:], duration=80, loop=0, optimize=True)
print(f"{n} frames, {to.stat().st_size // 1024} KB")
