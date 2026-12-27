import { info } from "@/lib/machines";
import { abs, atan2, clamp, cos, dots, floor, hypot, Lamp, min, random, round, sin, Spring, text, wide, type Make, type Pen } from "./kit";
import { NEON } from "./fx";

type P2 = [number, number];
type Ball = { x: number; y: number; vx: number; vy: number; inside: boolean; stuck: number; at?: [number, number, number]; trail: P2[] };
/** The five bumpers: what the display shouts, what the line says, and the colour of the sparks */
const FIVE = [
  { big: "11M USERS", say: "Sentient Chat. It reached 11M users.", col: NEON.rose }, { big: "NEURIPS", say: "ROMA, a recursive research framework. NeurIPS 2025.", col: NEON.blue },
  { big: "NEW SKILL", say: "EvoSkills. Agents that keep the skills they learn.", col: NEON.orange }, { big: "1605 IN", say: "Arena. 1605 people in the first cohort.", col: NEON.grape }, { big: "+30%", say: "Eldros. 30% better requirement adherence for a leading bank.", col: NEON.green },
];
const FIXES = [["V2 FLIPPERS +", "Lost it. So the table made its own flippers longer. That's version 2."], ["V3 FLIPPERS ++", "Lost it. The flippers grew again. Version 3."], ["V4 NEW PEG", "Lost it. Now it has put a peg in the way. Version 4."], ["ALL YOU", "Lost it. It has nothing left to fix. That one was you."]];
const LONG = [0.62, 0.8, 0.94, 0.94], UP = 0.5, REST = -0.42, G = 900, OFF = -70;

/** A table that improves itself. Every lost ball teaches it something. Light all five and it throws you two more. */
export const pinball: Make = (io) => {
  const I = info("pinball"), [X0, X1, Y0, Y1] = I.walls as number[], R = I.r as number, A = I.arch as number, lane = I.lane + 5, home: P2 = [I.rod[0], I.rod[1] + 60];
  const lines: { a: P2; b: P2; r: number; kick?: number }[] = [{ a: [lane, -330], b: [lane, 190], r: 5.2 }, ...I.guides.map((g: P2[]) => ({ a: g[0], b: g[1], r: 6 })), ...I.slings.flatMap((s: P2[]) => s.map((_, i) => ({ a: s[i], b: s[(i + 1) % 3], r: 9, kick: i === 2 ? 330 : 0 })))];
  let balls: Ball[] = [], waiting = true, pull = 0, held = false, lost = 0, score = 0, shown = 0, peg = 0, robot = false, combo = 0, since = 9, big = "", bigAt = 0, t = 0, multi = false, B: Ball, five = false, won = false, final = false, chap = -1;
  const hit = new Set<number>(), lamps = I.bumps.map(() => new Lamp(0.28, 3)), pops = I.bumps.map(() => new Spring(0, 900, 24)), rod = new Spring(0, 900, 30), grow = new Spring(LONG[0], 120, 11);
  const flips = [{ a: REST, was: REST, up: false, side: 1 }, { a: REST, was: REST, up: false, side: -1 }], fingers = new Map<number, 0 | 1 | "rod">();
  let hush = 0, grip = 0; const line = (s: string, keep = 0) => { if (!keep && t < hush) return; hush = t + keep; io.say(s); }; // the big lines get three seconds to be read
  const fresh = (): Ball => ({ x: home[0], y: home[1], vx: 0, vy: 0, inside: false, stuck: 0, trail: [] });
  const burst = (x: number, y: number, n: number, col: string | string[], o = {}) => io.burst(x, y + OFF, n, col, o), shout = (s: string, sec = 1.5) => { big = s; bigAt = sec; };
  const back = () => { balls = [fresh()]; waiting = true; pull = 0; held = false; combo = 0; multi = false; peg = lost > 2 ? 1 : 0; flips.forEach((f) => { f.up = false; }); fingers.clear(); }; back(); B = balls[0];
  const fire = () => { if (!waiting || pull < 0.12) { pull = 0; rod.to = 0; return; } if (final) { final = false; score = shown = 0; hit.clear(); } B = balls[0]; B.vy = 760 + 620 * min(1, pull); waiting = false; rod.to = 0; io.sound("shoot"); io.shake(2 + pull * 4, Math.PI / 2); burst(home[0], home[1] - 20, 10, [NEON.green, NEON.white], { aim: Math.PI / 2, wide: 1, speed: 260 }); pull = 0; };
  const bounce = (nx: number, ny: number, e: number, kick = 0) => { const n = B.vx * nx + B.vy * ny; if (n < 0) { B.vx -= (1 + e) * n * nx; B.vy -= (1 + e) * n * ny; } B.vx += nx * kick; B.vy += ny * kick; };
  const seg = (a: P2, b: P2, r: number, e: number, kick = 0) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], u = clamp(((B.x - a[0]) * dx + (B.y - a[1]) * dy) / (dx * dx + dy * dy)), px = B.x - a[0] - dx * u, py = B.y - a[1] - dy * u, d = hypot(px, py); if (d >= r + R || d === 0) return false;
    const nx = px / d, ny = py / d; B.x += nx * (r + R - d); B.y += ny * (r + R - d); const fast = -(B.vx * nx + B.vy * ny); bounce(nx, ny, e, fast > 60 ? kick : 0); return fast > 60;
  };
  const points = (n: number, x: number, y: number, col: string) => { combo = since < 1.2 ? min(combo + 1, 9) : 1; since = 0; const p = n * (multi ? 2 : min(5, combo > 2 ? combo - 1 : 1)); score += p; io.pop(x, y + OFF, `+${p}`, col, combo > 3 ? 4.2 : 3.2); };
  const bump = (i: number, b: P2, nx: number, ny: number) => {
    lamps[i].hit(0.75); pops[i].v = 9; points(100, b[0], b[1] + 34, FIVE[i].col); io.sound("bump", [0, 3, 5, 7, 10][i] + min(combo - 1, 7)); io.ring(b[0], b[1] + OFF, 46, FIVE[i].col); burst(b[0] + nx * 36, b[1] + ny * 36, 12, [FIVE[i].col, NEON.white], { aim: atan2(ny, nx), wide: 2 }); io.shake(5, atan2(ny, nx)); io.freeze(38); io.tell(`fact:${i}`);
    const first = !hit.has(i); hit.add(i); if (first || bigAt <= 0) shout(FIVE[i].big); line(FIVE[i].say);
    if (first && !robot && hit.size === 4) { const left = FIVE.findIndex((_, k) => !hit.has(k)); line("One left, and it's a magnet now.", 3); lamps[left].hit(1.6); }
    if (first && !robot && hit.size === 5) { five = multi = true; shout("ALL FIVE", 2.6); if (lost || won) { won = true; io.win(); line("All five. That's the medal. Here, have three balls.", 3.5); } else line("All five! Now lose one, so the table learns something.", 3.5); io.sound("win"); io.freeze(260); burst(0, 60, 60, FIVE.map((q) => q.col), { speed: 620, life: 1 }); for (const ms of [500, 1000]) io.later(() => { if (!waiting && multi) { balls.push({ ...fresh(), x: 60 - random() * 80, y: 300, vx: -120, inside: true }); io.sound("shoot"); } }, ms); }
  };
  /** One small step for ball B. False when it's gone */
  const roll = (dt: number) => {
    B.vy -= G * dt; const v = hypot(B.vx, B.vy); if (v > 1500) { B.vx *= 1500 / v; B.vy *= 1500 / v; } B.x += B.vx * dt; B.y += B.vy * dt;
    if (B.x < X0 + R) { B.x = X0 + R; bounce(1, 0, 0.55); } if (B.x > X1 - R) { B.x = X1 - R; bounce(-1, 0, B.inside ? 0.55 : 0); } if (B.y > Y1 - R) { B.y = Y1 - R; bounce(0, -1, 0.4); }
    for (const s of [1, -1]) { const cx = s > 0 ? X1 - A : X0 + A, cy = Y1 - A; if ((B.x - cx) * s > 0 && B.y > cy) { const d = hypot(B.x - cx, B.y - cy), m = A - R - 5; if (d > m) { const nx = (cx - B.x) / d, ny = (cy - B.y) / d; B.x = cx - nx * m; B.y = cy - ny * m; bounce(nx, ny, 0.15); } } }
    if (!B.inside && B.x < lane - R - 8) B.inside = true; if (B.inside) seg([lane, 190], [X1, 226], 4, 0.4); else if (B.x > lane && B.y < home[1] && B.vy < 0) { back(); return true; }
    for (const l of lines) if (seg(l.a, l.b, l.r, 0.35, l.kick) && l.kick) { io.sound("tock"); points(10, B.x, B.y + 16, NEON.green); burst(B.x, B.y, 6, NEON.green, { speed: 220 }); }
    const last = !robot && hit.size === 4; // the one that's left pulls a little, so nobody chases it all evening
    I.bumps.forEach((b: P2, i: number) => { const d = hypot(B.x - b[0], B.y - b[1]), m = 37 + R; if (last && !hit.has(i) && d < 190 && d > m) { B.vx += ((b[0] - B.x) / d) * 1500 * dt; B.vy += ((b[1] - B.y) / d) * 1500 * dt; } if (d >= m) return; const nx = (B.x - b[0]) / d, ny = (B.y - b[1]) / d; B.x = b[0] + nx * m; B.y = b[1] + ny * m; bounce(nx, ny, 0.5, 260); bump(i, b, nx, ny); });
    flips.forEach((f, i) => {
      const p = I.flips[i] as P2, L = 78 * grow.x, tip: P2 = [p[0] + f.side * cos(f.a) * L, p[1] + sin(f.a) * L], dx = tip[0] - p[0], dy = tip[1] - p[1], u = clamp(((B.x - p[0]) * dx + (B.y - p[1]) * dy) / (L * L)), r = 14 - 6 * u, px = B.x - p[0] - dx * u, py = B.y - p[1] - dy * u, d = hypot(px, py);
      if (d >= r + R || d === 0) return; const nx = px / d, ny = py / d, w = ((f.a - f.was) / dt) * f.side, sx = -w * dy * u, sy = w * dx * u; B.x += nx * (r + R - d); B.y += ny * (r + R - d); B.vx -= sx; B.vy -= sy; const hard = abs(w) > 5 && B.vx * nx + B.vy * ny < -200; bounce(nx, ny, 0.25); B.vx += sx; B.vy += sy; if (hard) burst(B.x, B.y, 7, [NEON.green, NEON.white], { aim: Math.PI / 2, wide: 1.6, speed: 340, life: 0.35 });
    });
    if (peg > 0.5) { const q = I.peg as P2, d = hypot(B.x - q[0], B.y - q[1]); if (d < 13 + R && d > 0) { const nx = (B.x - q[0]) / d, ny = (B.y - q[1]) / d; B.x = q[0] + nx * (13 + R); B.y = q[1] + ny * (13 + R); bounce(nx, ny, 0.6, 500); peg = 0; burst(q[0], q[1], 14, NEON.rose, { speed: 260 }); io.say("The peg saves you once a ball. It's down now."); io.sound("tock"); points(50, q[0], q[1] + 20, NEON.rose); } }
    const here = B.at ?? [1e4, 0, 0]; if (hypot(B.x - here[0], B.y - here[1]) > 26 || flips.some((f) => f.up)) B.at = [B.x, B.y, 0]; else here[2] += dt; // rattling in one place counts as stuck too
    B.stuck = hypot(B.vx, B.vy) < 26 ? B.stuck + dt : 0; if (B.stuck > 1.4 || here[2] > 2.5) { here[2] = 0; B.vx = (random() - 0.5) * 260; B.vy = 330; B.stuck = 0; }
    return B.y >= Y0 - 26;
  };
  const drain = () => {
    if (robot) { robot = false; back(); return; } const best = io.best(score), [short, long] = FIXES[min(lost, 3)]; line(`${long}${best && lost > 2 ? ` ${score} points, your best.` : ""}`, 3); shout(short, 2.4); io.sound("lose"); lost++; io.tell(`version:${min(lost, 3) + 1}`); io.freeze(240);
    if (lost < 3) for (const p of I.flips as P2[]) burst(p[0], p[1], 14, [NEON.green, NEON.blue], { speed: 260, g: -80 }); else if (lost === 3) { peg = 1; burst(I.peg[0], I.peg[1], 24, NEON.rose, { speed: 300 }); } grow.to = LONG[min(lost, 3)]; if (lost > 3) { final = true; io.later(() => { if (final) shout(`FINAL ${score}`, 4); }, 1500); } back(); if (five && !won) { won = true; io.later(() => { io.win(); line("Lost it, so it built longer flippers. That's the medal.", 3.5); }, 700); }
  };
  const live = (dt: number) => {
    flips.forEach((f) => { f.was = f.a; f.a = clamp(f.a + (f.up ? 15 : -11) * dt, REST, UP); }); if (waiting) { balls[0].y = home[1] - pull * 26; return; }
    for (const q of [...balls]) { B = q; if (roll(dt) || waiting) continue; balls = balls.filter((o) => o !== q); if (balls.length) { burst(q.x, Y0, 10, NEON.blue, { aim: Math.PI / 2, wide: 1 }); if (balls.length === 1) { multi = false; hit.clear(); shout("LIGHTS OFF"); line("One ball left. The lamps are off again, so go and light them.", 3); } } else { drain(); return; } }
  };
  const press = (what: "rod" | 0 | 1, on: boolean) => { if (what === "rod") { held = on; if (!on) fire(); } else { if (on && !flips[what].up) io.sound("flip", what); flips[what].up = on; } };
  const face = (p: Pen, dark: number) => dots(p, [0, I.glass[1], I.glass[2], I.glass[3]], 4.5, 0.4 + dark * 0.5, (c, cols, rows) => {
    if (chap >= 0) big = FIVE[chap]?.big ?? "5 OF 5"; if (bigAt > 0 || chap >= 0) { const k = wide(big) * 2 < cols ? 2 : 1, x = (cols - wide(big) * k) / 2; c.save(); c.translate(floor(x), floor((rows - 5 * k) / 2)); c.scale(k, k); if (chap >= 0 || bigAt > 1.2 || floor(t * 9) % 2 || bigAt < 0.9) text(c, big, 0, 0, NEON.green, 0.14 / k); c.restore(); return; }
    const s = String(shown).padStart(5, "0"); c.save(); c.translate(cols - wide(s) * 2 - 2, floor((rows - 10) / 2)); c.scale(2, 2); text(c, s, 0, 0, NEON.green, 0.08); c.restore(); text(c, `V${min(lost, 3) + 1}`, 2, 1, NEON.blue, 0.16); text(c, waiting ? "HOLD" : multi ? "X2" : combo > 2 && since < 1.2 ? `X${min(5, combo - 1)}` : "", 2, rows - 6, NEON.gold, 0.16);
    for (let i = 0; i < 5; i++) { c.fillStyle = hit.has(i) ? FIVE[i].col : "rgba(255,255,255,.16)"; c.fillRect(24 + i * 4, 2, 3, 3); }
  });
  return {
    size: { w: 600, h: 1000 },
    step(dt, w) {
      t += dt; since += dt; bigAt -= dt; if (held && waiting) { pull = min(1, pull + dt * 1.5); rod.x = rod.to = pull; if (pull === 1 && !w.calm) io.shake(0.8); } shown += Math.ceil((score - shown) * min(1, dt * 14)); if (shown > score) shown = score;
      if (robot) grip = grip > 0.7 ? -0.3 : grip < 0 ? min(0, grip + dt) : flips.some((f) => f.up) ? grip + dt : 0; // a ball can lie on a flipper that's held up, so it lets go now and then
      if (robot) flips.forEach((f, i) => { const q = balls[0]; f.up = grip >= 0 && q.y < -205 && q.y > -300 && (i ? q.x >= -20 && q.x < 80 : q.x < -20 && q.x > -120); });
      for (const b of balls) { b.trail.unshift([b.x, b.y]); b.trail.length = min(b.trail.length, 7); }
      for (let i = 0; i < 10; i++) live(dt / 10);
      const s = [rod.step(dt, w.calm), grow.step(dt, w.calm), ...lamps.map((l: Lamp) => l.step(dt)), ...pops.map((q: Spring) => q.step(dt, w.calm))].some(Boolean); return s || !waiting || held || bigAt > 0 || shown !== score || flips.some((f) => f.a > REST + 0.01);
    },
    draw(q, w) {
      const p: Pen = { put: (l, x = 0, y = 0, o) => q.put(l, x, y + OFF, o), raw: (x, y, s, f) => q.raw(x, y + OFF, s, f) }; q.put("glass", I.glass[0], I.glass[1], { light: w.dark * 0.25 }); face(q, w.dark);
      const ball = (b: Ball) => { const v = hypot(b.vx, b.vy); if (v > 520 && !w.calm) b.trail.forEach(([x, y], i) => i && p.raw(x, y, 1, (c) => { c.globalAlpha = (1 - i / 7) * min(0.5, (v - 520) / 900); c.fillStyle = multi ? NEON.gold : NEON.green; c.beginPath(); c.arc(0, 0, 10 * (1 - i / 9), 0, 7); c.fill(); })); p.put("ball", b.x, b.y); }, low = (b: Ball) => b.y < I.bumps[0][1] - 20 || waiting;
      p.put("body", 0, 0, { light: w.dark }); p.raw(lane, 190, 1, (c) => { if (balls[0].inside) { c.strokeStyle = "#a9a9b2"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(0, 0); c.lineTo(X1 - lane, -36); c.stroke(); } });
      p.put("rod", I.rod[0], I.rod[1] - rod.x * 26); if (peg) p.put("peg", I.peg[0], I.peg[1], { light: w.dark * 0.6 }); balls.filter(low).forEach(ball);
      I.bumps.forEach((b: P2, i: number) => { const s = 1 + clamp(pops[i].x, -0.6, 0.9) * 0.14; p.put(`bump${i}`, b[0], b[1], { sx: s, sy: s, light: chap >= 0 ? (chap === i || chap > 4 ? 1 : 0) : min(0.95, lamps[i].level(w) + (hit.has(i) ? 0.3 : 0)), alpha: chap >= 0 && chap < 5 && chap !== i ? 0.4 : 1 }); });
      flips.forEach((f, i) => p.put("flip", I.flips[i][0], I.flips[i][1], { turn: f.a * f.side, sx: f.side * grow.x, sy: 1 })); balls.filter((b) => !low(b)).forEach(ball);
    },
    quick: (x, y, w) => w.mine && !waiting && !robot && y < 40,
    down(px, py, w, id) { const what = waiting ? "rod" : px < -20 ? 0 : 1; fingers.set(id, what); press(what, true); return py < 40 || !w.near; },
    up(w, id) { const q = fingers.get(id); if (q !== undefined) { fingers.delete(id); press(q, false); } },
    key(k, on) { if (k === "left") press(0, on); else if (k === "right") press(1, on); else if (k === "go" || k === "down") { if (waiting || held) press("rod", on); else { press(0, on); press(1, on); } } else return; return true; },
    demo() { if (chap >= 0) return; robot = true; pull = 0.5 + random() * 0.3; fire(); }, // it plays itself one ball, and not badly
    mine() { chap = -1; if (!robot && !hit.size) return; robot = false; hit.clear(); score = shown = 0; bigAt = 0; io.tell("reset"); back(); },
    ask(what, w) { if (what === "lose") { waiting = false; balls = [{ ...fresh(), x: -21, y: -340, vy: -200, inside: true }]; } if (what.startsWith("look")) { const [, n, stay] = what.split(":"), i = +n; if (stay) { if (w.mine) return; robot = false; back(); bigAt = 0; chap = i; score = shown = 0; } if (i > 4) { pops.forEach((q: { v: number }) => { q.v = 6; }); return; } if (i < 0) return; lamps[i].hit(0.7); pops[i].v = 7; } },
    p: () => `${floor(balls[0].x)} ${floor(balls[0].y)} hit${hit.size} lost${lost} score${score}${waiting ? " waiting" : ""}${balls.length > 1 ? " multi" : ""} long${grow.to}`,
  };
};
