import { info } from "@/lib/machines";
import { NEON } from "./fx";
import { abs, clamp, floor, max, min, near, sin, Spring, text, wide, type Game, type Make, type World } from "./kit";

/**
 * Nine years in six levels. g is how high the ground is in each column (0 is a hole), o is what stands on it:
 * b a bug, c a coin, P the thing you made there. The machine can finish it alone, and a check makes it.
 */
type Zone = { name: string; when: string; say: string; got: string; sky: string; far: string; near: string; top: string; soil: string; g: string; o: string };
const ZONES: Zone[] = [
  { name: "SURAT", when: "2015", say: "Surat, 2015. An AR project of the city's future, shown at Vibrant Gujarat.", got: "Got the city that didn't exist yet.", sky: "#1b1238", far: "#3b2266", near: "#a13d78", top: "#ff9a4d", soil: "#43203a",
    g: "222222222233222222022222333322", o: "............c.....c...P......." },
  { name: "NEW DELHI", when: "", say: "New Delhi. AR and VR at Digital Agents, for clients like DRDO and Ingersoll Rand.", got: "Got the 3D models industry already had.", sky: "#2a1420", far: "#57283a", near: "#a8563a", top: "#ffd84d", soil: "#4f281c",
    g: "222222002222233322222002222222", o: "......c....b....P......c...b.." },
  { name: "SCAPIC", when: "2018", say: "2018. Founding engineer at Scapic. 3D on the web, later acquired by Flipkart.", got: "Got a sofa you can try before you buy.", sky: "#071c3a", far: "#0f3a6e", near: "#1d66b8", top: "#5cb0ff", soil: "#0d2a55",
    g: "222233344422220022224440022222", o: ".....c...c....c...c..c.....P.." },
  { name: "DEPAUL", when: "2021", say: "Chicago, end of 2021. A Master's in human-computer interaction at DePaul.", got: "Got the line: I am not the user. The user is not me.", sky: "#06231d", far: "#0d4236", near: "#1c7357", top: "#4dff8e", soil: "#0f3a30",
    g: "222222200222333330002222222222", o: "...b.......c.....c....P...b..." },
  { name: "SHOPOS", when: "2024", say: "2024. Founding engineer at ShopOS, building image and video pipelines for big retail brands.", got: "Got a catalogue nobody had to shoot.", sky: "#2b0d24", far: "#5a1a47", near: "#a63272", top: "#ff7a90", soil: "#43143a",
    g: "222333330022222000222233440022", o: "..b......c.....c...b.....P..c." },
  { name: "SENTIENT", when: "NOW", say: "Now. Leading a team on self-evolving AI at Sentient.", got: "Got an agent that gets better on its own.", sky: "#140f33", far: "#2c2266", near: "#5b43b0", top: "#8df0d4", soil: "#1f1850",
    g: "222222000223333300022222222222", o: ".......c.........c...P..b..F.." },
  // the seventh cartridge, for whoever wins all ten medals
  { name: "AGE FIVE", when: "", say: "Age five. It started with games: Dave, Prince of Persia, Contra.", got: "Got a computer, in pieces.", sky: "#000000", far: "#0b5a5a", near: "#8a1f8a", top: "#55ffff", soil: "#7a1a7a",
    g: "222222233322244400222220022222", o: "...c.c....b...c.....P..c...b.." },
  { name: "SPARE PARTS", when: "", say: "Then taking things apart, putting them back together, and building PCs from components.", got: "Got it back together. Nothing left over.", sky: "#000000", far: "#5a0b5a", near: "#1f8a8a", top: "#ff55ff", soil: "#1a6a6a",
    g: "222330022244422220022233322222", o: "..c...c..b...c...c...P..c..F.." },
];
const W = 152, H = 88, T = 8, Z = 30, LEVELS = 6, ONE = Z * T, SPEED = 72, JUMP = 194, FALL = 640;
const ground = (c: number) => { const z = ZONES[clamp(floor(c / Z), 0, ZONES.length - 1)]; return c < 0 ? 9 : +(z.g[c % Z] ?? 2); };
const floorAt = (x: number) => { const g = ground(floor(x / T)); return g ? H - g * T : 999; };

const SPRITES: Record<string, string[]> = {
  stand: ["..kkkk..", ".kkkkkk.", ".kwwwwk.", "..ssss..", "..ssss..", ".oooooo.", "soooooos", "soooooos", "..bbbb..", "..b..b..", "..k..k.."],
  run0: ["..kkkk..", ".kkkkkk.", ".kwwwwk.", "..ssss..", "..ssss..", ".oooooo.", ".ooooos.", "s.oooo..", "..bbbb..", ".bb..bb.", ".k....k."],
  run1: ["..kkkk..", ".kkkkkk.", ".kwwwwk.", "..ssss..", "..ssss..", ".oooooo.", ".sooooo.", "..oooo.s", "..bbbb..", "...bb...", "...kk..."],
  jump: ["..kkkk..", ".kkkkkk.", ".kwwwwk.", "..ssss..", "s.ssss.s", ".oooooo.", ".oooooo.", "..oooo..", ".bbbbbb.", ".b....b.", ".k......"],
  bug0: ["r......r", ".rrrrrr.", "rrwrrwrr", "rrrrrrrr", ".r.rr.r."], bug1: [".r....r.", ".rrrrrr.", "rrwrrwrr", "rrrrrrrr", "r.r..r.r"],
};
const INK: Record<string, string> = { k: "#f4f8ff", w: "#1f7dff", s: "#d79a68", o: "#4dff8e", b: "#5c7cff", r: "#ff4d6a" };
type Dust = { x: number; y: number; vx: number; vy: number; age: number; col: string };
function stamp(c: CanvasRenderingContext2D, name: string, x: number, y: number, flip = false) {
  SPRITES[name].forEach((row, j) => { for (let i = 0; i < 8; i++) { const ch = row[flip ? 7 - i : i]; if (ch !== ".") { c.fillStyle = INK[ch]; c.fillRect(x + i, y + j, 1, 1); } } });
}

/** What stands behind each level, far and near. Boxes only, one pixel at a time. */
function backdrop(c: CanvasRenderingContext2D, i: number, x0: number, layer: 0 | 1) {
  const z = ZONES[i], box = (x: number, y: number, w: number, h: number) => c.fillRect(floor(x0 + x), H - y - h, w, h); c.fillStyle = layer ? z.near : z.far;
  if (i === 0 && !layer) for (let k = 0; k < 9; k++) { const h = 26 + ((k * 23) % 30); box(k * 26, 16, 14, h); box(k * 26 + 5, 16 + h, 3, 7); c.clearRect(0, 0, 0, 0); }
  if (i === 0 && layer) for (let k = 0; k < 5; k++) { box(k * 52, 30, 52, 2); box(k * 52 + 24, 16, 4, 40); for (let q = 0; q < 6; q++) { box(k * 52 + 26 + q * 4, 52 - q * 4, 2, 2); box(k * 52 + 24 - q * 4, 52 - q * 4, 2, 2); } }
  if (i === 1 && !layer) for (let k = 0; k < 4; k++) { const x = k * 62; box(x, 16, 34, 20); for (let q = 0; q < 10; q++) box(x + 17 - floor(Math.sqrt(100 - q * q)), 36 + q, 2 * floor(Math.sqrt(100 - q * q)), 1); box(x + 16, 46, 2, 7); box(x - 6, 16, 4, 38); box(x + 36, 16, 4, 38); }
  if (i === 1 && layer) for (let k = 0; k < 4; k++) { const x = k * 74 + 30; box(x, 16, 7, 28); box(x + 17, 16, 7, 28); box(x - 2, 42, 28, 7); box(x + 5, 38, 3, 4); box(x + 16, 38, 3, 4); }
  if (i === 2) for (let k = 0; k < 8; k++) { const x = k * (layer ? 44 : 30), y = 26 + ((k * (layer ? 17 : 29)) % 36), s = layer ? 11 : 7; box(x, y, s, s); c.globalAlpha = 0.45; box(x + 3, y + s, s, 3); box(x + s, y + 3, 3, s); c.globalAlpha = 1; }
  if (i === 3) for (let k = 0; k < 9; k++) { const h = layer ? 14 + ((k * 13) % 14) : 24 + ((k * 31) % 34); box(k * (layer ? 30 : 22), 16, layer ? 16 : 13, h); if (!layer && k % 3 === 1) { box(k * 22 + 3, 16 + h, 2, 10); box(k * 22 + 8, 16 + h, 2, 10); } }
  if (i === 4) for (let k = 0; k < 7; k++) { const x = k * (layer ? 48 : 30); if (layer) { box(x, 44, 34, 2); for (let q = 0; q < 4; q++) { box(x + 2 + q * 8, 34, 6, 9); box(x + 1 + q * 8, 39, 8, 3); } box(x, 16, 2, 30); box(x + 32, 16, 2, 30); } else box(x, 16, 20, 46); }
  if (i >= 6) for (let k = 0; k < 6; k++) { const x = k * (layer ? 58 : 40), y = layer ? 16 : 34 + ((k * 17) % 22); if (layer) { box(x, y, 30, 5); box(x + 3, y + 8, 24, 20); c.fillStyle = z.sky; box(x + 6, y + 11, 18, 14); c.fillStyle = z.near; box(x + 9, y + 20, 8, 1); box(x + 9, y + 17, 5, 1); } else { box(x, y, 12, 1); box(x, y - 8, 1, 8); box(x + 11, y, 1, 14); box(x - 1, y - 10, 3, 3); } }
  if (i === 5) for (let k = 0; k < 9; k++) { const x = k * 24, y = 30 + ((k * (layer ? 19 : 37)) % 44); box(x, y, layer ? 4 : 2, layer ? 4 : 2); if (layer) { const y2 = 30 + (((k + 1) * 19) % 44); for (let q = 1; q < 6; q++) box(x + 4 + q * 3.4, y + 1 + ((y2 - y) * q) / 6, 1, 1); } }
}

export const pocket: Make = (io) => {
  const PC = matchMedia("(hover: hover)").matches, I = info("pocket"), P = io.tall ? { ...I, ...I.tall } : I, K = P.k ?? 1, lit = document.createElement("canvas"); lit.width = W; lit.height = H; const c = lit.getContext("2d")!;
  let x = 20, y = 40, vx = 0, vy = 0, face = 1, on = false, coyote = 0, want = 0, cam = 0, zone = -1, parts = 0, auto = true, over = false, t = 0, walk = 0, safe = 20, blink = 0, title = 0, sleeping = true, ended = 0, lo = 0, hi = LEVELS * ONE, warped = false, coins = 0, chain = 0, score = 0, squash = 0, hold = 0, boot = 0, ran = -1, dust: Dust[] = [];
  let taken = new Set<number>(), flat = new Map<number, number>();
  const keys = { left: false, right: false, jump: false, fast: false }, fingers = new Map<number, string>(), tilt = { x: new Spring(0, 500, 26), y: new Spring(0, 500, 26) }, a = new Spring(0, 700, 32), b = new Spring(0, 700, 32);
  const puff = (n: number, col: string, up = 40) => { for (let i = 0; i < n; i++) dust.push({ x: x + 4, y: y + 10, vx: (Math.random() - 0.5) * 90, vy: -Math.random() * up, age: 0, col }); };
  const reset = () => { lo = 0; hi = LEVELS * ONE; warped = false; coins = chain = score = 0; dust = []; x = 20; y = 40; vx = vy = 0; cam = 0; zone = -1; parts = 0; taken = new Set(); flat = new Map(); over = false; safe = 20; ended = 0; };
  const start = () => { if (auto || over) { reset(); auto = false; boot = 0; io.sound("start"); } sleeping = false; };
  const warp = (i: number) => { reset(); auto = false; boot = 0; sleeping = false; warped = i > 0; if (i >= LEVELS) { lo = LEVELS * ONE; hi = (LEVELS + 2) * ONE; } x = safe = i * ONE + 16; cam = i * ONE; y = 30; io.sound("start"); };
  const jump = () => { if (on || coyote > 0) { vy = -JUMP; on = false; coyote = 0; want = 0; squash = -0.09; puff(3, "#ffffff", 20); if (!auto) io.sound("hop"); } else want = 0.12; };
  const press = (what: string, down: boolean) => {
    if (down && over && ended < 1) return; if (down && (auto || over)) { start(); if (what === "jump") return; }
    if (what === "jump") { keys.jump = down; if (down) jump(); else if (vy < -80) vy = -80; } else if (what === "left" || what === "right" || what === "fast") keys[what] = down;
  };
  const enter = (i: number) => { zone = i; title = 1.7; io.tell(`zone:${i}`); if (!auto) { io.say(ZONES[i].say); if (i) io.sound("level", i); } };
  const bugX = (col: number) => col * T + sin(t * 1.6 + col) * 9;

  const live = (dt: number) => {
    t += dt; title = max(0, title - dt); boot = max(0, boot - dt); squash = near(squash, 0, dt, 14); for (const d of dust) { d.age += dt; d.vy += 260 * dt; d.x += d.vx * dt; d.y += d.vy * dt; } dust = dust.filter((d) => d.age < 0.4); if (sleeping || boot > 0) return; if (hold > 0) { hold -= dt; return; }
    let go = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), fast = keys.fast;
    if (auto && !over) { // look a little ahead: a hole, a step up or a bug means jump
      go = 1; fast = false; const feet = y + 11, ahead = floorAt(x + 15), hole = floorAt(x + 8) > 200 && (vx > 52 || floorAt(x + 5) > 200);
      let bug = false; for (let q = floor(x / T) - 1; q < floor(x / T) + 6; q++) if (ZONES[floor(q / Z)]?.o[q % Z] === "b" && !flat.has(q)) { const d = bugX(q) - x; if (d > -4 && d < 20) bug = true; }
      if (on && (hole || ahead < feet - 3 || bug)) { jump(); if (!hole && !bug && ahead > feet - 12) vy *= 0.74; }
    }
    if (over) go = 0;
    const to = go * SPEED * (fast ? 1.45 : 1); vx = near(vx, to, dt, on ? 14 : 8); if (go) face = go; if (abs(vx) > 6 && on) walk += abs(vx) * dt;
    const nx = clamp(x + vx * dt, lo, hi - 12), foot = y + 11, edge = vx > 0 ? nx + 7 : nx + 1; if (floorAt(edge) < foot - 3) vx = 0; else x = nx; // walls
    vy = min(vy + FALL * (vy > 0 ? 1.45 : abs(vy) < 28 ? 0.55 : 1) * dt, 270); y += vy * dt; coyote -= dt; want -= dt;
    const g = min(floorAt(x + 2), floorAt(x + 6)), was = on; on = false;
    if (y + 11 >= g && vy >= 0 && y + 11 < g + 9) { if (!was) { if (vy > 90) { squash = 0.09; puff(5, ZONES[max(0, zone)].top, 30); } chain = 0; } y = g - 11; vy = 0; on = true; coyote = 0.09; if (!was && want > 0) jump(); if (ground(floor((x - 14) / T)) && ground(floor((x + 20) / T))) safe = x; }
    if (y > H + 20) lose();
    const col = floor((x + 4) / T);
    for (let q = col - 2; q <= col + 2; q++) {
      const z = floor(q / Z), what = ZONES[z]?.o[q % Z]; if (!what || what === "." || taken.has(q)) continue; const gy = what === "c" ? H - 44 : (ground(q) ? H - ground(q) * T : H - 24);
      if (what === "b") { if (flat.has(q)) continue; const d = abs(bugX(q) + 4 - x - 4); if (d < 7 && y + 11 > gy - 6) { if (vy > 0 && y + 11 < gy + 2 && !on) { flat.set(q, t); vy = -140; chain++; score += 100 * chain; puff(9, INK.r, 90); if (!auto) { io.sound("squash", (chain - 1) * 3); io.freeze(60); io.shake(3, Math.PI / 2); } } else lose(); } }
      else if (what === "c" ? abs(q * T + 1 - x) < 9 && abs(gy - y - 5) < 14 : abs(q * T - x) < 8 && y + 11 > gy - (what === "P" ? 34 : 16)) {
        if (what === "F") { if (!over) finish(); continue; }
        taken.add(q); if (what === "P") { if (z < LEVELS) parts++; score += 500; hold = 0.55; puff(14, NEON.gold, 110); io.tell(`part:${z}`); if (!auto) { io.say(ZONES[z].got); io.sound("part", z * 2); } } else { coins++; score += 50; puff(4, "#ffcf33", 60); if (!auto) io.sound("coin", min(12, coins - 1)); }
      }
    }
    const zi = clamp(floor(x / ONE), 0, ZONES.length - 1); if (zi !== zone) enter(zi);
    cam = near(cam, clamp(x - 52, lo, hi - W), dt, 7);
    if (over) { ended += dt; if (auto && ended > 3) { const n = parts; reset(); sleeping = true; ran = n; } }
  };
  const lose = () => { chain = 0; if (!auto) io.shake(6, 0); if (!auto) { io.sound("lose"); io.say("Knocked back. Carry on from here."); } const room = (at: number) => at > lo && [2, 6].every((d) => ground(floor((at + d) / T))); x = [30, 20, 10, 0].map((d) => safe - d).find(room) ?? safe; y = min(floorAt(x + 2), floorAt(x + 6), H - 16) - 11; vx = vy = 0; blink = 1; };
  const finish = () => { over = true; ended = 0; if (!auto) { io.sound("win"); const top = io.best(score); if (lo) io.say("That was the first computer. Everything else came out of it."); else if (warped) io.say(`Made it to now, ${score} points. Start from Surat for the medal.`); else { io.say(`Nine years, one go, ${parts} of 6 pieces, ${score} points${top ? ", your best" : ""}. That's the medal.`); io.win(); } io.burst(0, P.screen[1], 50, [NEON.green, NEON.blue, NEON.gold, NEON.white], { speed: 640, life: 1 }); } };

  const paint = (w: World) => {
    const zi = max(0, zone), z = ZONES[zi]; c.clearRect(0, 0, W, H);
    const from = floor(cam); c.fillStyle = z.sky; c.fillRect(0, 0, W, H);
    for (let i = 0; i < ZONES.length; i++) { // each level keeps its own sky, so you see the next one coming
      const zx = i * ONE - from; if (zx > W || zx + Z * T < 0) continue; c.save(); c.beginPath(); c.rect(zx, 0, Z * T, H); c.clip(); c.fillStyle = ZONES[i].sky; c.fillRect(zx, 0, Z * T, H);
      c.fillStyle = ZONES[i].near; c.globalAlpha = 0.16; for (let q = 0; q < 5; q++) c.fillRect(zx, H - 20 - q * q * 3, Z * T, 1); c.globalAlpha = 1;
      backdrop(c, i, zx * 0.35 + (i ? 20 : 0), 0); backdrop(c, i, zx * 0.65 + (i ? 10 : 0), 1); c.restore();
    }
    for (let q = floor(from / T); q <= floor((from + W) / T) + 1; q++) {
      const g = ground(q), zz = ZONES[clamp(floor(q / Z), 0, ZONES.length - 1)], px = q * T - from, what = q * T >= lo && q * T < hi ? zz.o[q % Z] : "."; const gy = g ? H - g * T : H - 24;
      if (g && g < 9) { c.fillStyle = zz.soil; c.fillRect(px, gy, T, g * T); c.fillStyle = zz.top; c.fillRect(px, gy, T, 2); c.fillStyle = "rgba(255,255,255,.12)"; c.fillRect(px + ((q * 5) % 7), gy + 5, 1, 1); c.fillRect(px + ((q * 3) % 6), gy + 10, 2, 1); c.fillStyle = "rgba(0,0,0,.18)"; if (ground(q + 1) < g) c.fillRect(px + 7, gy, 1, g * T); }
      if (taken.has(q)) continue; const bob = w.calm ? 0 : floor(sin(t * 4 + q) * 1.5);
      if (what === "c") { const s = [6, 4, 2, 4][floor(t * 7 + q) % 4]; c.fillStyle = "#b5580a"; c.fillRect(px + 4 - s / 2, H - 45, s, 7); c.fillStyle = "#ffcf33"; c.fillRect(px + 4 - s / 2, H - 45, max(1, s - 1), 6); }
      if (what === "P") { prize(px, gy - 15 + bob); }
      if (what === "F") { c.fillStyle = "#fff"; c.fillRect(px + 3, gy - 34, 2, 34); const f = over ? 34 : 14; c.fillStyle = NEON.green; for (let k = 0; k < 12; k++) c.fillRect(px + 5 + k, gy - f + floor(sin(t * 6 + k * 0.6) * 1.2), 1, 8); }
      if (what === "b") { const f = flat.get(q); if (f === undefined) stamp(c, floor(t * 6) % 2 ? "bug0" : "bug1", floor(bugX(q) - from), gy - 5); else if (t - f < 0.4) { c.fillStyle = INK.r; c.fillRect(floor(bugX(q) - from), gy - 2, 8, 2); } }
    }
    for (const d of dust) { c.fillStyle = d.col; c.fillRect(floor(d.x - from), floor(d.y), d.age > 0.25 ? 1 : 2, d.age > 0.25 ? 1 : 2); }
    if (hold > 0) prize(floor(x - from), floor(y) - 15);
    if (blink <= 0 || floor(t * 14) % 2) { c.save(); c.translate(floor(x - from) + 4, floor(y) + 11); c.scale(1 + squash * 2.6, 1 - squash * 2.6); stamp(c, hold > 0 || !on ? "jump" : abs(vx) > 6 ? (floor(walk / 7) % 2 ? "run0" : "run1") : "stand", -4, -11, face < 0); c.restore(); }
    c.fillStyle = "rgba(20,14,28,.78)"; c.fillRect(0, 0, W, 9); const name = `${z.name} ${z.when}`.trim(); text(c, name, 3, 2, "#fff"); const right = `${score}`; text(c, right, W - 3 - wide(right), 2, "#ffcf33"); if (!lo) for (let i = 0; i < 6; i++) { c.fillStyle = i < parts ? NEON.gold : i <= zi ? NEON.green : "#4b5560"; c.fillRect(W - 58 + i * 5, 3, 4, 3); }
    const sign = (s: string, sy: number, col: string) => { const n = wide(s), sx = floor((W - n) / 2); c.fillStyle = "rgba(20,14,28,.86)"; c.fillRect(sx - 4, sy - 3, n + 8, 11); text(c, s, sx, sy, col); };
    if (title > 0 && !over && boot <= 0) { const s = name, u = min(1, (1.7 - title) * 5, title * 5), k = 2, n = wide(s) * k; c.fillStyle = `rgba(4,8,14,${0.72 * u})`; c.fillRect(0, 28, W, 18); c.save(); c.translate(floor((W - n) / 2 + (1 - u) * 40), 32); c.scale(k, k); c.globalAlpha = u; text(c, s, 0, 0, z.top); c.restore(); }
    if (boot > 0) { const u = 1.5 - boot; c.fillStyle = "#04080e"; c.fillRect(0, 0, W, H); const open = min(1, u * 5); c.fillStyle = NEON.green; if (u < 0.3) c.fillRect(W / 2 - (W / 2) * open, H / 2, W * open, 1); else { const n = floor((u - 0.3) * 16), s = "MIT DAVE".slice(0, n); c.save(); c.translate(floor((W - wide("MIT DAVE") * 3) / 2), 28); c.scale(3, 3); text(c, s, 0, 0, NEON.green); c.restore(); if (n >= 8) text(c, "SIX PLACES. ONE GO.", floor((W - wide("SIX PLACES. ONE GO.")) / 2), 54, NEON.blue); } }
    else if (over && !auto) { sign(lo ? "THE FIRST ONE" : "9+ YEARS", 32, "#ffcf33"); sign(PC ? "SPACE TO PLAY AGAIN" : "A TO PLAY AGAIN", 46, "#fff"); }
    else if (auto && title <= 0 && (w.calm || floor(t * 1.6) % 2 === 0)) sign(PC ? "PRESS SPACE TO PLAY" : "PRESS A TO PLAY", 40, "#fff");
  };
  const prize = (px: number, py: number) => { c.fillStyle = "#06121a"; c.fillRect(px - 2, py, 12, 12); c.fillStyle = NEON.gold; c.fillRect(px - 1, py + 1, 10, 10); c.fillStyle = "#06121a"; c.fillRect(px + 1, py + 3, 6, 6); c.fillStyle = NEON.green; c.fillRect(px + 2, py + 4, 4, 4); };
  return {
    size: io.tall ? { w: 640, h: 940 } : { w: 1020, h: 560 },
    step(dt, w) {
      blink -= dt; const still = w.calm && auto; let left = still ? 0 : dt; while (left > 0) { live(min(left, 1 / 120)); left -= 1 / 120; }
      tilt.x.to = (keys.right ? 1 : 0) - (keys.left ? 1 : 0); tilt.y.to = [...fingers.values()].includes("up") ? 1 : 0; a.to = keys.jump ? 1 : 0; b.to = keys.fast ? 1 : 0;
      const m = [tilt.x, tilt.y, a, b].map((s) => s.step(dt, w.calm)); return !still && (!sleeping || auto) || m.some(Boolean);
    },
    draw(p, w) {
      p.put(io.tall ? "tall" : "body", 0, 0, { light: w.dark }); paint(w); const [sx, sy, sw, sh] = P.screen;
      p.raw(sx - sw / 2, sy + sh / 2, sw / W, (g) => { g.imageSmoothingEnabled = false; g.drawImage(lit, 0, 0, W, H); g.fillStyle = "rgba(0,0,0,.055)"; for (let i = 0; i < H; i++) g.fillRect(0, i + 0.72, W, 0.28); });
      p.put("pad", P.pad[0] + tilt.x.x * 2.4, P.pad[1] + tilt.y.x * 2.4, { sx: K * (1 - abs(tilt.x.x) * 0.03), sy: K * (1 - abs(tilt.y.x) * 0.03), light: w.dark * 0.7 });
      p.put("b", P.b[0], P.b[1], { sx: K * (1 - b.x * 0.07), sy: K * (1 - b.x * 0.07), light: w.dark * 0.6 + b.x * 0.8 }); p.put("a", P.a[0], P.a[1], { sx: K * (1 - a.x * 0.07), sy: K * (1 - a.x * 0.07), light: w.dark * 0.6 + a.x * 0.8 });
    },
    quick: (x, y) => !(abs(x - P.screen[0]) < P.screen[2] / 2 && abs(y - P.screen[1]) < P.screen[3] / 2) && [P.pad, P.a, P.b].some((q, i) => Math.hypot(x - q[0], y - q[1]) < (i ? 50 : 92) * K),
    down(px, py, w, id) {
      const at = (q: number[], r: number) => Math.hypot(px - q[0], py - q[1]) < r; let what = "";
      if (at(P.pad, 92 * K)) { const dx = px - P.pad[0], dy = py - P.pad[1]; what = dy > abs(dx) ? "up" : dx < 0 ? "left" : "right"; } else if (at(P.a, 50 * K)) what = "a"; else if (at(P.b, 50 * K)) what = "b"; else if (abs(px - P.screen[0]) < P.screen[2] / 2 && abs(py - P.screen[1]) < P.screen[3] / 2) what = "a"; else return;
      fingers.set(id, what); press(what === "a" || what === "up" ? "jump" : what === "b" ? "fast" : what, true); return true;
    },
    move(px, py, w, id) { // slide a thumb across the pad without lifting it
      const was = fingers.get(id); if (!was || was === "a" || was === "b") return; const dx = px - P.pad[0], dy = py - P.pad[1], now = dy > abs(dx) * 1.2 ? "up" : dx < 0 ? "left" : "right";
      if (now !== was) { press(was === "up" ? "jump" : was, false); fingers.set(id, now); press(now === "up" ? "jump" : now, true); }
    },
    up(w, id) { const was = fingers.get(id); if (!was) return; fingers.delete(id); press(was === "a" || was === "up" ? "jump" : was === "b" ? "fast" : was, false); },
    key(k, down) { if (k === "down") return; press(k === "go" || k === "up" ? "jump" : k === "alt" ? "fast" : k, down); return true; },
    demo() { sleeping = false; boot = 1.5; },
    ask(what) { if (what === "auto") { reset(); auto = true; sleeping = false; } if (what.startsWith("level:")) warp(+what.slice(6)); }, // the checks watch it play
    p: () => `${auto ? "auto" : "you"} ${floor(x)} ${zone} ${auto && ran >= 0 ? ran : parts}${over || (auto && ran >= 0) ? " done" : ""}`,
  } satisfies Game;
};
