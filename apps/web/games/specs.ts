import { info } from "@/lib/machines";
import { abs, cos, exp, Lamp, max, min, PI, random, sin, Spring, type Make } from "./kit";
import { NEON } from "./fx";

const COL = [NEON.blue, NEON.green];
/** It talks first. Listen, then say it back. Five in a row wins the medal, and then it keeps going, a little meaner. Once you have the medal, everybody gets the same tune on the same day. */
export const specs: Make = (io) => {
  const I = info("specs"), lamps = [new Lamp(0.35, 2.6), new Lamp(0.35, 2.6)], push = [new Spring(0, 800, 30), new Spring(0, 800, 30)], voice = [9, 9]; let tune: number[] = [], at = 0, turn: "idle" | "it" | "you" = "idle", run = 0, dim = 0, again = true, note = 0, seed = 0;
  const rnd = () => { if (!seed) return random(); seed = (seed * 48271) % 2147483647; return seed / 2147483647; }, coin = (n = 0) => (n >= 5 && rnd() < 0.34 ? 2 : rnd() < 0.5 ? 0 : 1), back = () => tune.length > 6 && tune.length % 3 === 1, want = (i: number) => tune[back() ? tune.length - 1 - i : i]; // every third one from seven on wants the tune backwards
  const gap = () => max(230, 430 - (tune.length - 2) * 22), pitch = (i: number) => (i ? 7 : 0) + [0, 0, 5, 3][note++ % 4];
  const light = (i: number, loud = true) => { if (i === 2) { light(0, false); light(1, false); if (loud) { io.sound("voice", 12); io.pop(0, 96, "BOTH", NEON.gold, 3.4); } return; } lamps[i].hit(0.9); push[i].v = 7; voice[i] = 0; io.ring(I.at[i][0], 0, 104, COL[i]); if (loud) io.sound("voice", pitch(i)); io.tell(`talk:${i}`); };
  const play = (from = 0) => { turn = "it"; note = from; const me = ++run, g = gap(), first = back() ? 0 : from; tune.slice(first).forEach((n, i) => io.later(() => { if (me === run) light(n); }, 500 + i * g)); io.later(() => { if (me === run) { turn = "you"; at = from; note = from; io.say(back() ? `Now say it backwards, last one first. ${tune.length} in a row.` : `Your turn. ${tune.length} in a row.`); } }, 420 + (tune.length - first) * g); };
  const start = () => { const d = new Date(), day = io.won(); seed = day ? d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate() : 0; for (let i = 0; day && i < 5; i++) rnd(); tune = [coin(), coin()]; again = true; io.tell("reset"); io.say(day ? "Listen. This is today's tune, the same for everybody. There's a new one tomorrow." : "Listen."); play(); };
  const answer = (i: number) => {
    if (turn === "it") return; if (turn === "idle") return start(); light(i);
    if (want(at) !== i) {
      dim = 1; io.shake(6, 0); io.later(() => io.sound("no"), 160);
      if (again) { again = false; turn = "it"; io.say("It heard something else. One more chance, from where you were."); io.later(() => play(at), 500); return; }
      turn = "idle"; const top = io.best(tune.length - 1); io.say(`Not that one. You got to ${tune.length - 1}${top ? ", your best" : ""}. Press to try again.`); return;
    }
    io.burst(i === 2 ? 0 : I.at[i][0], 0, 8, COL[i] ?? NEON.gold, { speed: 320 }); if (++at < tune.length) return;
    const n = tune.length; io.pop(0, 120, `${n} IN A ROW`, NEON.green, 4); io.tell(`fact:${n - 2}`); io.best(n);
    if (n === 5) { io.later(() => { lamps[0].hit(1.5); lamps[1].hit(1.5); io.sound("win"); }, 260); for (const s of [0, 1]) io.burst(I.at[s][0], 0, 30, [NEON.blue, NEON.green, NEON.white], { speed: 560, life: 0.9 }); io.say("That's the medal. Now it says both at once too: press the middle, or up."); io.win(); } else io.say("Yes. One longer.");
    tune.push(coin(n)); again = true; turn = "it"; io.later(() => play(), n === 5 ? 1500 : 450);
  };
  return {
    size: { w: 820, h: 340 },
    step(dt, w) { voice[0] += dt; voice[1] += dt; dim = max(0, dim - dt * 2.2); return [...lamps.map((l) => l.step(dt)), ...push.map((s) => s.step(dt, w.calm))].some(Boolean) || dim > 0 || min(...voice) < 0.7; },
    draw(p, w) {
      ["left", "right"].forEach((n, i) => {
        const s = 1 + min(0.05, push[i].x * 0.09), [x, y] = I.at[i] as [number, number]; p.put(n, x, y, { sx: s, sy: s, light: lamps[i].level(w) * (1 - dim), alpha: 1 - dim * 0.4 });
        if (voice[i] < 0.7 && !w.calm) p.raw(x, y + 2, 1, (c) => { c.globalCompositeOperation = "lighter"; c.fillStyle = COL[i]; c.globalAlpha = 0.8 * exp(-voice[i] * 3.4); for (let q = 0; q < 5; q++) { const h = 26 + 74 * abs(sin(voice[i] * 22 + q * 1.3)) * cos((q - 2) * 0.5) * exp(-voice[i] * 2); c.beginPath(); c.roundRect((q - 2) * 26 - 6.5, -h / 2, 13, h, 6.5); c.fill(); } });
      });
      p.put("body", 0, 0, { light: w.dark * 0.7 }); if (tune.length && turn !== "idle") p.raw(0, 48, 1, (c) => { for (let q = 0; q < min(12, tune.length); q++) { const a = -PI / 2 + ((q - (min(12, tune.length) - 1) / 2) * PI) / 9; c.fillStyle = turn === "you" && (back() ? tune.length - 1 - q : q) < at ? COL[tune[q]] ?? NEON.gold : "rgba(255,255,255,.3)"; c.beginPath(); c.arc(cos(a) * 58, sin(a) * 58 - 6, 4.2, 0, 7); c.fill(); } });
    },
    quick: () => turn === "you",
    down(x) { answer(tune.length > 5 && abs(x) < 62 ? 2 : x < 0 ? 0 : 1); },
    key(k, on) { if (k !== "left" && k !== "right" && k !== "up" && k !== "go") return; if (on) { if (k === "go") { if (turn === "idle") start(); } else answer(k === "left" ? 0 : k === "up" ? 2 : 1); } return true; },
    demo() { [0, 1, 1, 0].forEach((n, i) => io.later(() => { if (turn === "idle") light(n, false); }, i * 260)); },
    ask(what) { if (what.startsWith("look:") && turn === "idle") { const i = +what.slice(5) % 2; light(i, false); } }, // it says something as you reach each chapter
    p: () => `${turn} ${tune.join("")} at${at}${back() ? " back" : ""}`,
  };
};
