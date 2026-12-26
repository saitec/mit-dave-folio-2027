import { info } from "@/lib/machines";
import { atan2, floor, hypot, matrix, max, min, PI, random, round, Spring, text, wide, type Make } from "./kit";
import { NEON } from "./fx";

/** Ten targets, eight holes, less and less time. The middle counts double, and your holes stay in the wall. A good round makes the next one quicker and worth more. */
export const range: Make = (io) => {
  const I = info("range"), H = I.holes as [number, number][], N = 10; let on = false, n = 0, hits = 0, heads = 0, combo = 0, score = 0, face = "PRESS TO START", total = 0, miss = 0, done = -1e4, run = 0, live = -1, since = 0, fake = -1, best = 0, level = 1;
  const up = H.map(() => new Spring(0, 620, 24)), spin = H.map(() => new Spring(0, 200, 14)); let marks: { x: number; y: number; ok: boolean }[] = [], shots: [number, number, boolean][] = []; const card = new Spring(0, 240, 20); let printed = 0, clock = 0;
  const clear = () => up.forEach((s) => { s.to = 0; });
  const next = () => {
    const me = ++run; if (live >= 0) up[live].to = 0; if (fake >= 0) up[fake].to = 0; fake = -1; if (n >= N) { live = -1; io.later(end, 320); return; } let i = live; while (i === live) i = floor(random() * 8);
    n++; live = i; since = performance.now(); up[i].to = 1; face = `${hits}/${n - 1}  ${score}`; io.later(() => { if (me === run && on) { io.sound("tock"); if (combo > 1) io.pop(0, 0, "COMBO LOST", NEON.red); combo = 0; next(); } }, max(420, (1200 - n * 45) * 0.86 ** (level - 1)));
    if (n >= max(2, 6 - level) && (n % 2 || level > 2)) { fake = (i + 3 + floor(random() * 3)) % 8; if (fake === i) fake = -1; else up[fake].to = 0.62; } // half up, blue, and not for shooting
  };
  const end = () => {
    on = false; done = performance.now(); const mean = hits ? round(total / hits) : 0; face = `${hits}/${N}  ${mean} MS`; io.best(score); printed = 0; clock = -0.35; best = max(best, score);
    card.to = 1; if (hits >= 8 && miss < 5) { level++; io.say(`${hits} of ${N}, ${heads} in the middle, ${score} points. That's the medal. Round ${level} is quicker, and worth ${level} times the points.`); io.sound("win"); io.win(); io.burst(0, 0, 50, [NEON.green, NEON.blue, NEON.white], { speed: 700, life: 1 }); } else { level = 1; io.say(hits >= 8 ? `${hits} of ${N}, but ${miss} wasted shots. Fewer than five gets the medal. Press to go again.` : `${hits} of ${N}, ${score} points. Eight gets the medal. Press to go again.`); io.sound("no"); }
  };
  const start = () => { if (performance.now() - done < 900) return; on = true; n = hits = heads = total = combo = score = miss = 0; live = fake = -1; marks = []; shots = []; card.to = 0; clear(); face = level > 1 ? `ROUND ${level}` : "READY"; io.say("Ready? On keys, faster is nearer the middle. Not the blue ones."); io.sound("start"); io.later(next, 700); };
  const shoot = (i: number, dx: number, dy: number) => {
    const [x, y] = H[i] ?? [0, 0]; if (i >= 0 && i === fake && i !== live) { combo = 0; score = max(0, score - 100); io.pop(x, y + 30, "-100", NEON.red); io.sound("no"); io.shake(7, 0); spin[i].v = 20; up[i].to = 0; fake = -1; return; }
    if (i < 0 || i !== live) { combo = 0; miss++; score = max(0, score - 50); io.pop(x + dx, y + dy + 26, "-50", NEON.red, 3); io.shake(3, 0); io.sound("tock"); io.burst(x + dx, y + dy, 5, "#c9d4dc", { speed: 180 }); return; }
    const head = hypot(dx, dy) < 18; hits++; combo++; shots.push([dx, dy, head]); if (head) heads++; total += performance.now() - since; const p = (head ? 200 : 100) * min(5, combo) * level; score += p; spin[i].v = 26; io.sound("ping", min(12, combo * 2 - 2) + (head ? 5 : 0)); io.freeze(head ? 55 : 30); io.shake(head ? 6 : 3, atan2(dy || 1, dx)); io.burst(x + dx, y + dy, head ? 24 : 12, head ? [NEON.gold, NEON.white] : [NEON.green, NEON.white], { speed: head ? 560 : 380 }); if (head) io.ring(x, y, 62, NEON.gold);
    io.pop(x, y + (y > 0 ? -58 : 44), head ? `MIDDLE +${p}` : `+${p}`, head ? NEON.gold : NEON.green, head ? 3.8 : 3.4); io.say(`${hits} hit${combo > 1 ? `, ${combo} in a row` : ""}.`); next();
  };
  return {
    size: { w: 880, h: 560 },
    step(dt, w) { if (!on && card.to && printed < shots.length) { clock += dt; while (clock > 0.1 && printed < shots.length) { clock -= 0.1; printed++; io.sound(shots[printed - 1][2] ? "ping" : "tock", printed); } } return [card.step(dt, w.calm), ...up.map((s) => s.step(dt, w.calm)), ...spin.map((s) => s.step(dt, w.calm))].some(Boolean) || on || (!!card.to && printed < shots.length); },
    draw(p, w) {
      p.put("body", 0, 0, { light: w.dark }); H.forEach(([x, y], i) => { const s = up[i].x, blue = i === fake; if (s > 0.03) { p.put("target", x, y, { sx: max(0.05, s) * (1 - min(0.5, Math.abs(spin[i].x) * 0.3)), sy: max(0.05, s), light: blue ? 0 : 0.2 + w.dark * 0.35 }); if (!blue) p.raw(x, y, s, (c) => { c.fillStyle = NEON.gold; c.beginPath(); c.arc(0, 0, 18, 0, 7); c.fill(); c.strokeStyle = "#05080b"; c.lineWidth = 3; c.stroke(); }); if (blue) p.raw(x, y, s, (c) => { c.globalCompositeOperation = "source-atop"; c.fillStyle = "#1d4fd8"; c.beginPath(); c.arc(0, 0, 45, 0, 7); c.fill(); c.fillStyle = "#eaf2ff"; c.fillRect(-24, -6, 48, 12); c.fillRect(-6, -24, 12, 48); }); } });
      for (const m of marks) p.raw(m.x, m.y, 1, (c) => { c.fillStyle = "rgba(0,0,0,.75)"; c.beginPath(); c.arc(0, 0, 5.5, 0, 7); c.fill(); c.strokeStyle = m.ok ? NEON.green : "rgba(255,255,255,.55)"; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 7.5, 0, 7); c.stroke(); });
      if (card.x > 0.02) p.raw(0, -28 + (1 - card.x) * -460, 1, (c) => { // your shots, on one card
        c.rotate(-0.045 * card.x); c.fillStyle = "rgba(0,0,0,.5)"; c.fillRect(-112, -146, 236, 312); c.fillStyle = "#f3f5ee"; c.fillRect(-120, -156, 240, 312); c.strokeStyle = "#101a1c"; [92, 66, 40].forEach((q, i) => { c.lineWidth = i ? 2 : 3; c.beginPath(); c.arc(0, -44, q, 0, 7); c.stroke(); }); c.fillStyle = "#0fbf55"; c.beginPath(); c.arc(0, -44, 36, 0, 7); c.fill();
        shots.slice(0, printed).forEach(([x, y, head]) => { c.fillStyle = "#05080b"; c.beginPath(); c.arc(x * 2, -44 - y * 2, 7, 0, 7); c.fill(); c.strokeStyle = head ? "#ffb800" : "#8b9896"; c.lineWidth = 2.5; c.beginPath(); c.arc(x * 2, -44 - y * 2, 9.5, 0, 7); c.stroke(); });
        const put = (s: string, y: number, k: number, col: string) => { c.save(); c.translate(0, y); c.scale(k, k); text(c, s, -wide(s) / 2, 0, col); c.restore(); }; put(`${hits}/${N}`, 70, 7, "#05080b"); put(`${hits + miss ? round((hits / (hits + miss)) * 100) : 0}% ON TARGET`, 122, 3.4, "#4c5a58");
      });
      if (w.over && !w.calm) p.raw(w.mx, w.my, 1, (c) => { const g = on ? 9 : 14; c.strokeStyle = NEON.green; c.lineWidth = 3; for (let q = 0; q < 4; q++) { c.rotate(PI / 2); c.beginPath(); c.moveTo(g, 0); c.lineTo(g + 14, 0); c.stroke(); } }); matrix(p, I.face, face, NEON.green, 0.5 + w.dark * 0.5, 4.6);
    },
    quick: () => on,
    down(x, y) { if (!on) return start(); const i = H.findIndex(([a, b]) => hypot(x - a, y - b) < 60); marks.push({ x, y, ok: i >= 0 && i === live }); shoot(i, i < 0 ? x : x - H[i][0], i < 0 ? y : y - H[i][1]); },
    key(k, down) { if (k === "go") { if (down && !on) start(); return true; } if (k >= "1" && k <= "8") { if (down && on) { const far = min(34, max(4, (performance.now() - since - 250) / 14)), a = random() * PI * 2; shoot(+k - 1, far * Math.cos(a), far * Math.sin(a)); }; return true; } },
    demo() { [0, 5, 2, 7].forEach((i, q) => { io.later(() => { if (!on) up[i].to = 1; }, q * 240); io.later(() => { if (!on) { up[i].to = 0; spin[i].v = 20; io.burst(H[i][0], H[i][1], 10, NEON.green); } }, q * 240 + 420); }); },
    mine: clear, p: () => `${on ? "on" : "off"} ${hits}/${n} live${live}`,
  };
};
