import { info } from "@/lib/machines";
import { NEON } from "./fx";
import { abs, floor, min, PI, hypot, text, Lamp, Spring, type Make } from "./kit";
import { drum, listening } from "@/lib/drums";

/** Eight steps, three rows: kick, clap, hat. The patterns are the simplest honest version of each thing Mit listens to. */
export const PATTERNS: Record<string, { bpm: number; rows: string[] }> = {
  "hip-hop": { bpm: 88, rows: ["x..x.x..", "..x...x.", "xxxxxxxx"] },
  techno: { bpm: 130, rows: ["x.x.x.x.", "..x...x.", ".x.x.x.x"] },
  psytrance: { bpm: 145, rows: ["x.x.x.x.", "......x.", "xxxxxxxx"] },
  "classic rock": { bpm: 116, rows: ["x...xx..", "..x...x.", "x.x.x.x."] },
};
/** The two bars, on the left of the case */
const BX = -393, BY = [22, -50];
const COL = [NEON.green, NEON.blue, NEON.grape];
export const beat: Make = (io) => {
  const I = info("beat"), X = I.x as number[], Y = I.y as number[], bars = [0, 1].map(() => Y.map(() => X.map(() => 0))), pops = Y.map(() => X.map(() => new Spring(0, 900, 26))), lamps = Y.map(() => X.map(() => new Lamp(0.5, 7)));
  let view = 0, bar = 0, on = false, at = -1, clock = 0, bpm = 116, tone = 1, loops = 0, whole = 0, cur = [0, 0], typing = false, brush: number | null = null, last = "", kick = 0, touched = false; const k0 = new Spring(0, 300, 24), k1 = new Spring(0, 300, 24);
  const some = (b: number) => bars[b].flat().some(Boolean), G = () => bars[view];
  const full = () => bars[0].every((r) => r.some(Boolean)) && bars[0].flat().filter(Boolean).length >= 4;
  const stop = () => { on = false; at = -1; io.tell("off"); }, start = () => { io.tell("on"); on = true; at = -1; bar = 0; clock = 0; loops = whole = 0; listening(); };
  const flip = (r: number, c: number, v = (G()[r][c] + 1) % 3) => { const grid = G(); grid[r][c] = v; if (v === 2) { drum(r, tone, 0, true); io.pop(X[c], Y[r] + 34, "LOUD", COL[r], 3); } pops[r][c].v = 8; io.burst(X[c], Y[r], 5, COL[r], { speed: 220, life: 0.35 }); if (!some(0) && !some(1)) return stop(); if (!on) { listening(); if (v === 1) drum(r, tone); start(); io.say("Playing. Add some more, or press the first knob to stop."); } };
  const show = (b: number) => { view = b; io.sound("tick"); if (b && !some(1)) { bars[1] = bars[0].map((r) => [...r]); pops.flat().forEach((s) => { s.v = 5; }); io.say("B starts as a copy of A. Change something, and they take turns."); } else io.say(b ? "This is B. It plays after A." : "This is A."); };
  const load = (name: string) => { const q = PATTERNS[name], grid = bars[0]; view = 0; bars[1] = Y.map(() => X.map(() => 0)); q.rows.forEach((row, r) => [...row].forEach((ch, c) => { const v = ch === "x" ? 1 : 0; if (grid[r][c] !== v) pops[r][c].v = 7; grid[r][c] = v; })); bpm = q.bpm; k0.to = (bpm - 116) / 22; start(); io.say(`${name[0].toUpperCase()}${name.slice(1)}, ${bpm} beats a minute.`); };
  const code = () => [0, 1].flatMap((b) => [1, 2].map((least) => parseInt(bars[b].flat().map((v) => (v >= least ? 1 : 0)).join(""), 2).toString(36))).join("-").replace(/(-0)+$/, ""), read = (s: string) => s.split("-").slice(0, 4).forEach((q, k) => { const n = parseInt(q, 36); if (Number.isFinite(n)) for (let i = 0; i < 24; i++) if ((n >> (23 - i)) & 1) bars[k >> 1][floor(i / 8)][i % 8] = (k % 2) + 1; }); // on and loud, for A and B
  const mail = new URLSearchParams(location.search).get("beat"); if (mail) read(mail);
  const beatOnce = (mine: boolean, late: number) => {
    at = (at + 1) % 8; if (!at) bar = loops % 2 && some(1) ? 1 : 0; if (!at && !some(bar)) bar = 1 - bar; const here = bar === view; bars[bar].forEach((r, i) => { if (r[at]) { const loud = r[at] === 2; if (here) { lamps[i][at].hit(loud ? 2 : 1.3); pops[i][at].v = loud ? 9 : 5; } if (mine) drum(i, tone, late, loud); if (i === 0) { kick = 1; io.shake(1.8, -PI / 2); if (mine) io.tell("kick"); } } }); if (mine) io.tell(`step:${at}`);
    if (at === 7) loops++; if (at === 7 && mine) { whole = full() ? whole + 1 : 0; }
    if (at === 7 && mine && whole === 2) { io.burst(-48, 0, 50, COL, { speed: 640, life: 1 }); io.pop(0, 150, "TWO BARS", NEON.green, 4.4); io.say("Two bars, three drums, nobody complained. That's the medal."); io.win(); }
  };
  return {
    size: { w: 980, h: 500 },
    keeps: () => on,
    step(dt, w) {
      kick = Math.max(0, kick - dt * 5); if (on) { clock -= dt; while (clock <= 0) { beatOnce(w.mine, -clock); clock += 30 / bpm; } }
      return [...pops.flat().map((s) => s.step(dt, w.calm)), ...lamps.flat().map((l) => l.step(dt)), k0.step(dt, w.calm), k1.step(dt, w.calm)].some(Boolean) || on;
    },
    draw(p, w) {
      p.put("body", 0, 0, { light: w.dark + kick * 0.5, sx: 1 + kick * 0.006, sy: 1 + kick * 0.006 }); if (at >= 0 && bar === view) p.put("led", X[at], I.leds, { light: 0.8 + w.dark * 0.4 });
      Y.forEach((y, r) => X.forEach((x, c) => { const s = 1 + Math.max(-0.08, Math.min(0.08, pops[r][c].x * 0.1)); const v = G()[r][c], z = v === 2 ? 1.05 : 1; p.put(v ? `on${r}` : "off", x, y, { sx: s * z, sy: s * z, light: lamps[r][c].level(w) + (v === 2 ? 0.8 : 0) }); if (v === 2) p.raw(x, y, 1, (g) => { g.strokeStyle = "#04140b"; g.lineWidth = 3; g.beginPath(); g.roundRect(-13, -13, 26, 26, 7); g.stroke(); }); }));
      BY.forEach((y, b) => { const live = view === b; p.put(live ? "on0" : "off", BX, y, { sx: 0.8, sy: 0.8, light: (live ? 0.4 : 0) + (on && bar === b ? 0.7 : 0) }); p.raw(BX, y, 3.4, (g) => text(g, b ? "B" : "A", -1.5, -2.5, live ? "#04140b" : on && bar === b ? "#0b8a3f" : "#5a646b")); });
      p.put("knob0", I.knobs[0][0], I.knobs[0][1], { turn: -k0.x * 1.1 }); p.put("knob1", I.knobs[1][0], I.knobs[1][1], { turn: -k1.x * 1.1 });
      if (typing) p.raw((cur[1] < 0 ? BX : X[cur[1]]) - 33, (cur[1] < 0 ? BY[min(1, cur[0])] : Y[cur[0]]) + 33, 1, (g) => { g.strokeStyle = NEON.white; g.lineWidth = 4; g.beginPath(); g.roundRect(0, 0, 66, 66, 16); g.stroke(); });
    },
    down(x, y) {
      typing = false; const c = X.findIndex((v) => abs(v - x) < 36), r = Y.findIndex((v) => abs(v - y) < 36); if (c >= 0 && r >= 0) { last = `${r}${c}`; flip(r, c); brush = G()[r][c]; return true; } const b = BY.findIndex((v) => abs(v - y) < 34); if (abs(x - BX) < 34 && b >= 0) return show(b);
      if (hypot(x - I.knobs[0][0], y - I.knobs[0][1]) < 34) { if (on) { stop(); io.say("Stopped."); } else if (some(0) || some(1)) start(); io.sound("tick"); k0.v = 6; }
      else if (hypot(x - I.knobs[1][0], y - I.knobs[1][1]) < 34) { tone = tone > 0.9 ? 0.35 : tone > 0.5 ? 1 : 0.65; k1.to = (tone - 1) * 1.6; io.sound("tick"); io.say(tone > 0.9 ? "Bright." : tone > 0.5 ? "Softer." : "From the next room."); }
    },
    move(x, y) { if (brush === null) return; const c = X.findIndex((v) => abs(v - x) < 36), r = Y.findIndex((v) => abs(v - y) < 36); if (c < 0 || r < 0 || last === `${r}${c}`) return; last = `${r}${c}`; if (G()[r][c] !== brush) flip(r, c, brush); }, // paint a row in one go
    up() { brush = null; },
    key(k, down) {
      if (!down) return k !== "alt"; typing = true; const [r, c] = cur; if (k === "left") cur = [r, c < 0 ? 7 : c - 1]; else if (k === "right") cur = [r, c > 6 ? -1 : c + 1]; else if (k === "up") cur = [(r + 2) % 3, c]; else if (k === "down") cur = [(r + 1) % 3, c]; else if (k === "go") { if (c < 0) show(min(1, r)); else flip(r, c); } else if (k === "alt") { if (on) stop(); else start(); } else return; return true;
    },
    mine() { if (!touched && on) { on = false; at = -1; } touched = true; },
    demo() { if (mail) { io.say("Somebody sent you this one. Press the first knob to hear it."); return; } PATTERNS["classic rock"].rows.forEach((row, r) => [...row].forEach((ch, c) => { bars[0][r][c] = ch === "x" ? 1 : 0; })); on = true; at = -1; clock = 0; io.later(() => { if (!touched) stop(); }, 2400); },
    ask(what) { if (PATTERNS[what]) load(what); if (what === "share") io.tell(`code:${code()}`); if (what === "stop") stop(); }, p: () => `${on ? "on" : "off"} at${floor(at)} ${bars[0].map((r) => r.join("")).join("/")}${some(1) ? `|${bars[1].map((r) => r.join("")).join("/")}` : ""} bar${bar} loops${loops}`,
  };
};
