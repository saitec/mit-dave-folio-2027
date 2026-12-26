import { info } from "@/lib/machines";
import { abs, PI, round, sin, Spring, type Make } from "./kit";
import { NEON } from "./fx";

/** Five things, fifteen squares. cells are counted from the top left of each piece. */
const PIECES = [
  { pic: "shelf", w: 4, h: 1, cells: [[0, 0], [1, 0], [2, 0], [3, 0]], x: -150, y: -154, name: "The shelf" },
  { pic: "washer", w: 1, h: 1, cells: [[0, 0]], x: 118, y: -154, name: "The washing machine" },
  { pic: "fridge", w: 1, h: 2, cells: [[0, 0], [0, 1]], x: 270, y: -204, name: "The fridge" },
  { pic: "table", w: 2, h: 2, cells: [[0, 0], [1, 0], [0, 1], [1, 1]], x: -250, y: -322, name: "The table" },
  { pic: "sofa", w: 3, h: 2, cells: [[0, 0], [0, 1], [1, 1], [2, 1]], x: 20, y: -322, name: "The sofa" },
];
/** Three flats, # is a pillar. Each one leaves fifteen squares and has exactly one answer */
/** On the long page one piece goes in with every chapter: which one, and where. The table is Airbus's, the shelf is Flipkart's */
const STORY = [[1, 3, 2], [2, 4, 1], [3, 0, 2], [4, 2, 2], [0, 0, 1]];
const FLATS = [["#####", ".....", ".....", "....."], ["##..#", "#....", ".....", "#...."], ["##..#", "....#", "#....", "....."]], OPEN = (f: number, x: number, y: number) => FLATS[f][y]?.[x] === ".";

/** Does it fit? Drag the furniture in until the floor is gone. */
export const room: Make = (io) => {
  const I = info("room"), C = I.cell as number, [X, Y] = I.at as number[]; let full = false, won = false, flat = 0, tour = 0, done = 0, sel = -1, off = [0, 0], began = 0, moves = 0, bad = 0, sweep = 9, robot = false, told = -1;
  const P = PIECES.map((q) => ({ ...q, sx: new Spring(q.x, 420, 32), sy: new Spring(q.y, 420, 32), up: new Spring(0, 500, 26), squash: new Spring(0, 700, 20), at: null as null | [number, number] })), order = P.map((_, i) => i); let held = -1, looked = -1;
  const spot = (i: number, c: number, r: number) => [X + (c + P[i].w / 2 - 2.5) * C, Y + (2 - r - P[i].h / 2) * C];
  const at = (i: number) => io.tell(`at:${i}:${round(P[i].sx.to)}:${round(P[i].sy.to)}`);
  const free = (i: number, c: number, r: number) => P[i].cells.every(([a, b]) => { const x = c + a, y = r + b; return OPEN(flat, x, y) && !P.some((q, j) => j !== i && q.at && q.cells.some(([d, e]) => q.at![0] + d === x && q.at![1] + e === y)); });
  const go = (i: number, x: number, y: number) => { P[i].sx.to = x; P[i].sy.to = y; };
  const count = () => P.filter((q) => q.at).reduce((a, q) => a + q.cells.length, 0);
  const place = (i: number, c: number, r: number) => {
    P[i].at = [c, r]; const [x, y] = spot(i, c, r), n = count(); go(i, x, y); io.sound("snap", n / 2); io.tell(`fact:${i}`); at(i); io.shake(3, -PI / 2); P[i].squash.v = 9; P.forEach((q, j) => { if (j !== i && q.at) { q.sx.v += (q.sx.x - x) * 1.1; q.sy.v += (q.sy.x - y) * 1.1; } }); // the neighbours feel it
    P[i].cells.forEach(([a, b]) => { const cx = x + (a + 0.5 - P[i].w / 2) * C, cy = y + (P[i].h / 2 - b - 0.5) * C; io.burst(cx, cy, 6, [NEON.blue, NEON.white], { speed: 260, g: 0, life: 0.45 }); }); io.pop(x, y + 20, `${n}/15`, n === 15 ? NEON.green : NEON.white, 3.8);
    if (n === 15 && won) { full = true; io.say("Still fits."); io.tell("flat:next"); } else if (n === 15 && !full) { full = won = true; sweep = 0; io.tell("flat:next"); const s = Math.max(1, round((performance.now() - began) / 1000)); if (began) io.best(s, true, flat); tour = flat ? tour + s : s; done = flat ? done + 1 : 1; const all = flat === 2 && done === 3; io.say(all ? `All three flats, in ${tour} seconds. There is nothing left to carry.` : `Fits, in ${s} ${s === 1 ? "second" : "seconds"} and ${moves} moves. Nobody had to carry a sofa. Medal.`); io.sound("win"); io.win(); if (all) { io.freeze(200); io.pop(X, Y, "3 OF 3", NEON.green, 9); for (let n = 0; n < 5; n++) io.later(() => { io.burst(X + (n - 2) * C, Y, 40, [NEON.green, NEON.blue, NEON.white, NEON.grape], { speed: 760, life: 1.2 }); io.ring(X + (n - 2) * C, Y, 150, n % 2 ? NEON.blue : NEON.green); io.sound("yes", n * 2); io.shake(5, PI / 2); }, 200 + n * 170); } P.forEach((q, j) => io.later(() => { q.up.v = 16; }, 260 + j * 80)); io.burst(X, Y, 50, [NEON.green, NEON.blue, NEON.white, NEON.grape], { speed: 620, life: 1 }); } else io.say(`${P[i].name} fits. ${15 - n} ${n === 14 ? "square" : "squares"} left.`);
  };
  const letgo = (i: number) => {
    const q = P[i], c = round((q.sx.to - X) / C + 2.5 - q.w / 2), r = round(2 - (q.sy.to - Y) / C - q.h / 2), inside = q.sy.to > Y - 2.3 * C; q.up.to = 0;
    moves++; if (free(i, c, r)) place(i, c, r); else { q.at = null; if (inside) { io.say(`${q.name} doesn't fit there.`); io.sound("no"); bad = 0.4; badAt = [i, c, r]; io.shake(6, 0); } else io.sound("land"); go(i, q.x, q.y); }
  };
  let badAt = [0, 0, 0]; const lift = (i: number) => { if (!won && !count()) { began = performance.now(); moves = 0; } held = i; sel = i; full = false; P[i].at = null; P[i].up.to = 1; order.splice(order.indexOf(i), 1); order.push(i); io.sound("lift"); };
  const under = (x: number, y: number) => [...order].reverse().find((i) => { const q = P[i]; return q.cells.some(([a, b]) => abs(x - (q.sx.x + (a + 0.5 - q.w / 2) * C)) < C / 2 && abs(y - (q.sy.x + (q.h / 2 - b - 0.5) * C)) < C / 2); }) ?? -1;
  return {
    size: { w: 760, h: 920 },
    quick: (x, y) => under(x, y) >= 0, // furniture comes along at once, the floor lets you scroll
    step(dt, w) { bad -= dt; sweep += dt; return P.map((q) => [q.squash.step(dt, w.calm), q.sx.step(dt, w.calm), q.sy.step(dt, w.calm), q.up.step(dt, w.calm)].some(Boolean)).some(Boolean) || bad > 0 || sweep < 1.2; },
    draw(p, w) {
      p.put("body", 0, Y - I.lip / 2, { light: w.dark }); FLATS[flat].forEach((row, r) => [...row].forEach((ch, c) => { if (ch === "#") p.put("wall", X + (c - 2) * C, Y + (1.5 - r) * C, { light: w.dark * 0.12 }); }));
      const cell = (c: number, r: number, col: string, a: number) => p.raw(X + (c - 2.5) * C, Y + (2 - r) * C, C, (g) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.roundRect(0.07, 0.07, 0.86, 0.86, 0.12); g.fill(); });
      if (sweep < 1.2 && !w.calm) for (let n = 0; n < 20; n++) { const u = (sweep - n * 0.04) / 0.4; if (u > 0 && u < 1) cell(n % 5, (n / 5) | 0, n % 2 ? NEON.green : NEON.blue, sin(u * PI)); }
      if (bad > 0) P[badAt[0]].cells.forEach(([a, b]) => { const c = badAt[1] + a, r = badAt[2] + b; if (c >= 0 && c < 5 && r >= 0 && r < 4) cell(c, r, NEON.red, Math.min(1, bad * 4) * 0.8); });
      if (held >= 0 || sel >= 0) { const i = held >= 0 ? held : sel, q = P[i], c = round((q.sx.to - X) / C + 2.5 - q.w / 2), r = round(2 - (q.sy.to - Y) / C - q.h / 2); if (!q.at && free(i, c, r)) p.raw(X - 2.5 * C, Y + 2 * C, C, (g) => { g.fillStyle = "rgba(77,255,142,.55)"; q.cells.forEach(([a, b]) => { g.beginPath(); g.roundRect(c + a + 0.07, r + b + 0.07, 0.86, 0.86, 0.12); g.fill(); }); }); }
      for (const i of order) { const q = P[i], s = 1 + q.up.x * 0.045, z = Math.max(-0.07, Math.min(0.07, q.squash.x * 0.2)), ghost = robot && i === 4 || held === i; p.put(q.pic, q.sx.x, q.sy.x + q.up.x * 6, { sx: s * (1 + z), sy: s * (1 - z), light: w.dark * 0.2 + (sweep < 1.2 ? 0.5 : 0) + (looked === i ? 0.7 : 0), alpha: ghost && !w.calm ? 0.82 : 1 });
        if (held === i || (sel === i && held < 0)) p.raw(q.sx.x, q.sy.x + q.up.x * 6, 1, (g) => { const a = (q.w * C) / 2 + 8, b = (q.h * C) / 2 + 8, l = 18; g.strokeStyle = NEON.green; g.lineWidth = 3.5; for (const [m, n] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { g.beginPath(); g.moveTo(m * a, n * (b - l)); g.lineTo(m * a, n * b); g.lineTo(m * (a - l), n * b); g.stroke(); } }); }
    },
    down(x, y) { const i = under(x, y); if (i < 0) return; lift(i); off = [P[i].sx.x - x, P[i].sy.x - y]; return true; },
    move(x, y) { if (held >= 0) { const q = P[held]; go(held, x + off[0], y + off[1]); q.sx.x += (q.sx.to - q.sx.x) * 0.7; q.sy.x += (q.sy.to - q.sy.x) * 0.7; } },
    mine() { if (told > 0) { told = -1; P.forEach((q, i) => { q.at = null; go(i, q.x, q.y); }); } if (robot) { robot = false; if (held !== 4) go(4, P[4].x, P[4].y); P[4].up.to = 0; } },
    up() { if (held >= 0) { const i = held; held = -1; letgo(i); sel = -1; } },
    key(k, on) { // go: next piece, or put this one down. Arrows: one square at a time
      if (!on) return k !== "alt"; if (k === "go") { if (held >= 0) { const i = held; held = -1; letgo(i); if (P[i].at) sel = -1; } else { const i = sel >= 0 ? sel : P.findIndex((q) => !q.at); if (i < 0) return true; const was = P[i].at; lift(i); const [x, y] = spot(i, ...(was ?? [0, 1])); go(i, x, y); io.say(`${P[i].name}. Arrows move it, space puts it down.`); } return true; }
      if (k === "alt") { if (held >= 0) { const i = held; held = -1; P[i].up.to = 0; go(i, P[i].x, P[i].y); order.unshift(order.pop()!); } return true; }
      if (held < 0) { if (k !== "left" && k !== "right") return; sel = (sel + (k === "left" ? 4 : 1) + (sel < 0 && k === "left" ? 1 : 0)) % 5; io.sound("tick"); io.say(`${P[sel].name}. Space picks it up.`); return true; } const d = { left: [-1, 0], right: [1, 0], up: [0, 1], down: [0, -1] }[k as "left"]; if (!d) return; go(held, P[held].sx.to + d[0] * C, P[held].sy.to + d[1] * C); io.sound("tick"); return true;
    },
    demo() { if (told >= 0) return; robot = true; const [x, y] = spot(4, 3, 2); P[4].up.to = 1; go(4, x, y); io.later(() => { if (!robot) return; bad = 0.4; badAt = [4, 3, 2]; io.shake(6, 0); }, 700); io.later(() => { if (!robot) return; robot = false; P[4].up.to = 0; go(4, P[4].x, P[4].y); }, 1150); }, // it gets it wrong, so you can get it right
    ask(what, w) { if (what.endsWith(":stay")) { const n = +what.split(":")[1]; if (w.mine || n === told) return; if (robot) { robot = false; P[4].up.to = 0; } STORY.forEach(([i, c, r], k) => { const q = P[i]; if (k < n === !!q.at) return; q.at = k < n ? [c, r] : null; const [x, y] = k < n ? spot(i, c, r) : [q.x, q.y]; go(i, x, y); q.up.v = 14; q.squash.v = 6; }); go(4, ...(P[4].at ? spot(4, ...P[4].at) : [P[4].x, P[4].y]) as [number, number]); if (n === 5) sweep = 0; told = n; return; } if (what.startsWith("look")) { looked = +what.slice(5); if (looked >= 0) { P[looked].up.v = 10; at(looked); } } if (what === "clear") { const next = full || won; full = won = false; P.forEach((q, i) => { q.at = null; go(i, q.x, q.y); }); io.tell("flat:no"); if (next) { flat = (flat + 1) % 3; sweep = 0; io.tell(`slot:${flat}`); io.say(["Back in the first flat.", "The second flat. This one has pillars, so it wants another answer.", "The third flat. Different pillars."][flat]); } else io.say("Empty again."); io.sound("land"); } },
    p: () => `${count()}/15${full ? " full" : ""} ${P.map((q) => q.at?.join("") ?? "-").join(" ")} flat${flat}`,
  };
};
