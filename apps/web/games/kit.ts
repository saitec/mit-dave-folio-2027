import type { Burst } from "./fx";

/** What every game is made of. Units are the oven's: (0, 0) is the middle of the picture, y goes up. */
export type World = {
  /** The pointer, in the machine's own units */ mx: number; my: number;
  /** A mouse is somewhere on the page */ near: boolean; over: boolean; held: boolean;
  /** 0 by day, 1 at night */ dark: number; time: number;
  /** Somebody asked for less motion */ calm: boolean;
  /** A person has played, so this is not the machine showing itself off */ mine: boolean;
};
export type PutOptions = { turn?: number; sx?: number; sy?: number; alpha?: number; light?: number };
export type Pen = {
  put(layer: string, x?: number, y?: number, o?: PutOptions): void;
  /** Draw by hand, for the screens. (x, y) becomes the corner, y goes down, one step is `s` units */
  raw(x: number, y: number, s: number, f: (c: CanvasRenderingContext2D) => void): void;
};
export type Key = "left" | "right" | "up" | "down" | "go" | "alt" | `${number}`;
export type IO = {
  /** The line of text under the machine. Screen readers hear it too */ say(text: string): void;
  sound(name: string, transpose?: number): void;
  /** Hand over the medal */ win(): void;
  later(f: () => void, ms: number): void;
  /** Other things the page may want to know: which side the die fell on, or `fact:2` when a game touches one of Mit's facts */ tell(what: string): void;
  /** Bits fly, a ring spreads, a number jumps out, the case gets a knock, time holds its breath. None of it with less motion, except the number */
  burst(x: number, y: number, n: number, col: string | string[], o?: Burst): void; ring(x: number, y: number, r: number, col: string): void;
  pop(x: number, y: number, text: string, col?: string, size?: number): void; shake(px: number, angle?: number): void; freeze(ms: number): void;
  /** Keep the best result. `low` when less is better. True if this one is a record */ best(n: number, low?: boolean, slot?: number): boolean; record(): number | undefined; /** Somebody already has this medal */ won(): boolean;
  tall: boolean; /** There is more room to the sides than usual */ wide: boolean;
};
export type Game = {
  size: { w: number; h: number };
  /** Moves time on. Says whether anything is still going, so a quiet machine costs nothing */ step(dt: number, w: World): boolean;
  draw(p: Pen, w: World): void;
  /** Return true if something was picked up, and the page holds still under a finger */ down(x: number, y: number, w: World, finger: number): boolean | void;
  /** Does it want this finger at once? Otherwise it waits to see whether the finger is only scrolling past */ quick?(x: number, y: number, w: World): boolean;
  move?(x: number, y: number, w: World, finger: number): void;
  up?(w: World, finger: number): void;
  key?(k: Key, on: boolean, w: World): boolean | void;
  /** What it does by itself, once, the first time you see it */ demo?(w: World): void;
  /** Somebody touched it for the first time: whatever the demo left behind goes */ mine?(w: World): void;
  /** What a button on the page asks for */ ask?(what: string, w: World): void;
  /** Still going when nobody can see it, like a drum machine */ keeps?(): boolean;
  /** The checks read this */ p(): string;
};
export type Make = (io: IO) => Game;

export const { sin, cos, abs, min, max, hypot, PI, sign, exp, sqrt, floor, round, atan2, acos, random } = Math;
export const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v));
export const pick = <T,>(a: readonly T[]) => a[floor(random() * a.length)];
export const near = (a: number, b: number, dt: number, rate: number) => a + (b - a) * (1 - exp(-dt * rate));

export class Spring {
  v = 0;
  constructor(public x: number, private k = 260, private c = 22, public to = x) {}
  step(dt: number, calm = false) {
    if (calm) { this.x = this.to; this.v = 0; return false; }
    for (let i = 0; i < 4; i++) { this.v += (this.k * (this.to - this.x) - this.c * this.v) * (dt / 4); this.x += this.v * (dt / 4); }
    const busy = abs(this.v) > 0.01 || abs(this.to - this.x) > 0.002; if (!busy) { this.x = this.to; this.v = 0; } return busy;
  }
}
/** A lamp flares and dies down. At night it also glows by itself. */
export class Lamp {
  flare = 0;
  constructor(private night = 0.8, private fade = 2.4) {}
  hit(v = 1) { this.flare = v; }
  step(dt: number) { this.flare *= exp(-dt * this.fade); if (this.flare < 0.01) this.flare = 0; return this.flare > 0; }
  level(w: World) { return this.night * w.dark + this.flare; }
}

/** Letters for the little screens, five dots high. Drawn for this site. */
const ART = `A.#.#.#####.##.#|B##.#.###.#.###.|C.###..#..#...##|D##.#.##.##.###.|E####..##.#..###|F####..##.#..#..|G.###..#.##.#.##|H#.##.#####.##.#|I###.#..#..#.###|J..#..#..##.#.#.|K#.##.###.#.##.#|L#..#..#..#..###|O####.##.##.####|P####.#####..#..|Q####.##.####..#|R##.#.###.#.##.#|S.###...#...###.|T###.#..#..#..#.|U#.##.##.##.####|V#.##.##.##.#.#.|X#.##.#.#.#.##.#|Y#.##.#.#..#..#.|Z###..#.#.#..###|0####.##.##.####|1.#.##..#..#.###|2##...#.#.#..###|3##...#.#...###.|4#.##.####..#..#|5####..##...###.|6.###..####.####|7###..#.#..#..#.|8####.#####.####|9####.####..###.|-......###......|+....#.###.#....|..............#.|!.#..#..#.....#.|?##...#.#.....#.|:....#.....#....|%#.#..#.#.#..#.#|'.#..#..........|/..#..#.#.#..#..|>#...#...#.#.#..|<..#.#.#...#...#|=...###...###...`;
const WIDE = `M#...###.###.#.##...##...#|N#..###.##.###..##..#|W#...##...##.#.###.###...#`;
const FONT: Record<string, { w: number; dots: string }> = { " ": { w: 2, dots: "" } };
for (const g of ART.split("|")) FONT[g[0]] = { w: 3, dots: g.slice(1) };
for (const g of WIDE.split("|")) FONT[g[0]] = { w: (g.length - 1) / 5, dots: g.slice(1) };
export const wide = (s: string) => [...s.toUpperCase()].reduce((a, c) => a + (FONT[c] ?? FONT["?"]).w + 1, -1);
/** Text in dots. `fat` leaves a gap between the dots, like a real matrix. */
export function text(c: CanvasRenderingContext2D, s: string, x: number, y: number, col: string, gap = 0) {
  c.fillStyle = col;
  for (const ch of s.toUpperCase()) {
    const g = FONT[ch] ?? FONT["?"];
    for (let i = 0; i < g.dots.length; i++) if (g.dots[i] === "#") c.fillRect(x + (i % g.w) + gap / 2, y + floor(i / g.w) + gap / 2, 1 - gap, 1 - gap);
    x += g.w + 1;
  }
}
/** A dot-matrix display of any size. `f` draws on it, one unit to a dot. */
export function dots(p: Pen, box: [number, number, number, number], cell: number, light: number, f: (c: CanvasRenderingContext2D, cols: number, rows: number) => void) {
  const [x, y, w, h] = box, cols = floor(w / cell), rows = floor(h / cell);
  p.raw(x - (cols * cell) / 2, y + (rows * cell) / 2, cell, (c) => { c.fillStyle = "rgba(255,255,255,.05)"; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) c.fillRect(i + 0.14, j + 0.14, 0.72, 0.72); if (light) { c.shadowColor = "#4dff8e"; c.shadowBlur = 8 * light; } f(c, cols, rows); c.shadowBlur = 0; });
}
/** A dot-matrix display: every dot is there, only some are lit. */
export function matrix(p: Pen, box: [number, number, number, number], s: string, col: string, light: number, cell = 5.4) {
  const [x, y, w, h] = box, cols = floor(w / cell), rows = floor(h / cell), len = wide(s);
  p.raw(x - (cols * cell) / 2, y + (rows * cell) / 2, cell, (c) => {
    c.fillStyle = "rgba(255,255,255,.055)"; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) c.fillRect(i + 0.12, j + 0.12, 0.76, 0.76);
    if (light) { c.shadowColor = col; c.shadowBlur = 10 * light; }
    text(c, s, floor((cols - len) / 2), floor((rows - 5) / 2), col, 0.2); c.shadowBlur = 0;
  });
}
