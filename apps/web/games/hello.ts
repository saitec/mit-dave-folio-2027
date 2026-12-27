import { NEON } from "./fx";
import { abs, hypot, Lamp, PI, Spring, type Make } from "./kit";
/** The big one. Press it and the address is on your clipboard. Keep pressing and it minds. */
export const hello: Make = (io) => {
  const s = new Spring(0, 900, 34), wob = new Spring(0, 420, 9), lamp = new Lamp(0.75, 1.6); let n = 0, stuck = false;
  const push = () => {
    if (stuck) { wob.v = 4; io.sound("tock"); return; } s.to = 1; lamp.hit(1.4); n++; io.sound("press"); io.tell("copy"); io.shake(7, PI / 2); io.ring(0, 0, 150, NEON.orange); io.burst(0, 0, 34, [NEON.orange, NEON.blue, NEON.white, NEON.rose, NEON.gold, NEON.grape], { speed: 760, life: 1.1, size: 9 });
    if (n > 1) io.pop(0, 110, n === 10 ? "STUCK" : `X${n}`, n === 10 ? NEON.red : NEON.white, 5); if (n === 10) { stuck = true; n = 0; io.later(() => { stuck = false; s.to = 0; wob.v = 14; io.sound("shoot"); io.burst(0, 40, 20, NEON.green, { aim: PI / 2, wide: 1.4, speed: 700 }); }, 1500); }
  };
  return { size: { w: 440, h: 440 }, step(dt, w) { return [s.step(dt, w.calm), wob.step(dt, w.calm), lamp.step(dt)].some(Boolean); }, draw(p, w) { const q = 1 + Math.max(-0.08, Math.min(0.08, wob.x * 0.2)); p.put(s.x > 0.45 ? "down" : "up", 0, 0, { light: lamp.level(w) + (w.over ? 0.2 : 0), sx: q, sy: 2 - q, turn: abs(wob.x) > 0.01 ? wob.x * 0.06 : 0 }); },
    down(x, y) { if (hypot(x, y) < 125) push(); }, up() { if (!stuck) { s.to = 0; wob.v = 3; } }, key(k, on) { if (k !== "go") return; if (on) push(); else if (!stuck) s.to = 0; return true; }, demo() { lamp.hit(1.2); s.to = 1; io.later(() => { s.to = 0; }, 160); }, p: () => s.x.toFixed(2) };
};
