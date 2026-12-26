import { NEON } from "./fx";
import { abs, clamp, cos, floor, hypot, near, PI, random, sin, Lamp, type Make } from "./kit";

/** Six sides, six things Mit believes. Pick it up and throw it. It never shows one twice until you've had them all. */
export const die: Make = (io) => {
  const [WX, WY, RX, RY] = io.tall ? [210, 300, 0, 230] : [340, 84, -318, 0]; // where it can go, and where it rests
  let bag: number[] = [], face = 5, x = RX, y = RY, fade = 0, was = 0, z = 0, vx = 0, vy = 0, vz = 0, t = 0, rolling = false, turn = 0, held = false, seen = new Set<number>(), quiet = false, call = 0, called = 0, spun = 0, hops = 0, grab = [0, 0], past: [number, number, number][] = []; const lamp = new Lamp(0.7, 2); let slide = false;
  const roll = (a = random() * PI * 2, v = 620 + random() * 280) => { if (rolling) return; if (!bag.length) bag = [1, 2, 3, 4, 5, 6].filter((f) => !seen.has(f) && (f !== face || seen.size === 5)).sort(() => random() - 0.5); rolling = true; slide = false; io.tell("roll"); t = 0; hops = 0; vx = cos(a) * v; vy = sin(a) * v * 0.45; vz = 520; io.sound("roll"); };
  const land = () => {
    rolling = false; const bet = call; call = 0; face = bet ? 1 + floor(random() * 6) : bag.pop()!; if (bet) bag = []; vx = vy = vz = z = 0; turn = 0; lamp.hit(1.1); slide = true; was = floor(spun) % 6; fade = 1; io.shake(5, PI / 2); io.ring(x, y, 104, NEON.rose); io.burst(x, y - 50, 14, [NEON.rose, NEON.white], { speed: 320, aim: PI / 2, wide: 3 }); io.tell(`side:${face}`); if (quiet) { quiet = false; bag = []; return; }
    seen.add(face); io.sound("land"); if (bet === face) { called++; io.best(called); io.freeze(160); lamp.hit(2); io.sound("win"); io.ring(x, y, 180, NEON.gold); io.burst(x, y, 60, [NEON.gold, NEON.rose, NEON.white], { speed: 720, life: 1.1 }); io.pop(x, y + 110, "CALLED IT", NEON.gold, 5); io.shake(10, PI / 2); }
    if (seen.size === 6) { io.later(() => io.win(), 1300); io.say("All six. That's the medal."); io.burst(x, y, 50, [NEON.rose, NEON.green, NEON.blue, NEON.white], { speed: 640, life: 1 }); seen = new Set(); } else io.say(bet === face ? `You said ${face}, and it's ${face}. That's ${called} called right.` : bet ? `You said ${bet}. It says ${face}. ${6 - seen.size} more to see.` : `${6 - seen.size} more to see.`);
  };
  return {
    size: io.tall ? { w: 640, h: 880 } : { w: 960, h: 420 },
    step(dt, w) {
      let l = lamp.step(dt); if (fade > 0) { fade = w.calm ? 0 : fade - dt / 0.13; l = true; } if (held) return true; if (!rolling) { if (slide) { x = w.calm ? RX : near(x, RX, dt, 9); y = w.calm ? RY : near(y, RY, dt, 9); turn = w.calm ? 0 : (x - RX) * 0.004; if (abs(x - RX) + abs(y - RY) < 0.5) { slide = false; x = RX; y = RY; turn = 0; } l = true; } return l; } if (w.calm) { land(); return true; }
      t += dt; const slow = hops > 2 ? 0.45 : 1, d = dt * slow; x += vx * d; y += vy * d; z += vz * d; vz -= 2300 * d; spun += hypot(vx, vy) * d * 0.022 + d * 5; turn += (vx > 0 ? -1 : 1) * d * 2.4 * (hops < 3 ? 1 : 0.4);
      if (abs(x) > WX) { x = clamp(x, -WX, WX); vx *= -0.7; io.sound("tock"); io.shake(4, 0); } if (abs(y) > WY) { y = clamp(y, -WY, WY); vy *= -0.7; }
      if (z <= 0 && vz < 0) { z = 0; hops++; if (hops >= 4) { land(); return true; } vz = [0, 420, 290, 200][hops]; vx *= 0.66; vy *= 0.66; io.sound("tock", -hops * 3); io.burst(x, y - 56, 6, "#b9c4cc", { aim: PI / 2, wide: 2.8, speed: 190 }); io.shake(4 - hops, PI / 2); }
      return true;
    },
    draw(p, w) {
      const s = 1 + z / 620 + (held ? 0.08 : 0); if (z > 2 || held) p.raw(x, y - 70, 1, (c) => { c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(0, 0, 62 / (1 + z / 160), 14 / (1 + z / 160), 0, 0, 7); c.fill(); });
      if (rolling) p.put(`t${floor(spun) % 6}`, x, y + z * 0.62, { sx: s, sy: s, turn, light: w.dark }); else { p.put(`f${face}`, x, y + (held ? 12 : 0), { sx: s, sy: s, turn: held ? sin(t += 0.05) * 0.06 : turn }); if (fade > 0) p.put(`t${was}`, x, y, { turn, alpha: fade }); }
    },
    quick: (px, py) => !rolling && hypot(px - x, py - y) < 100,
    down(px, py) { if (rolling) return; if (hypot(px - x, py - y) < 100) { held = true; slide = false; turn = 0; grab = [x - px, y - py]; past = [[px, py, performance.now()]]; io.sound("lift"); return true; } roll(); },
    move(px, py) { if (!held) return; x = clamp(px + grab[0], -WX, WX); y = clamp(py + grab[1], -WY, WY); past.push([px, py, performance.now()]); if (past.length > 6) past.shift(); },
    up() { if (!held) return; held = false; const a = past[0], b = past[past.length - 1], ms = Math.max(16, performance.now() - a[2]), sx = ((b[0] - a[0]) / ms) * 1000, sy = ((b[1] - a[1]) / ms) * 1000, v = hypot(sx, sy); if (v > 160) { roll(0, 1); vx = clamp(sx, -1500, 1500); vy = clamp(sy, -900, 900) * 0.6; } else roll(); },
    key(k, on) { if (k !== "go") return; if (on) roll(); return true; },
    demo() { quiet = true; x = io.tall ? 0 : -300; roll(0, 760); }, mine() { quiet = false; }, ask(what) { if (what.startsWith("face:") && !rolling) { face = call = +what.slice(5); lamp.hit(1); io.sound("tick"); io.say(`You're calling ${call}. Now throw it.`); } },
    p: () => `${rolling ? "rolling" : "still"} ${face} seen${seen.size} call${call} ${floor(x)}`,
  };
};
