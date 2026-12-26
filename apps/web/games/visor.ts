import { info } from "@/lib/machines";
import { clamp, Lamp, matrix, near, PI, random, round, sin, wide, type Make } from "./kit";
import { NEON } from "./fx";

export const COACH = 1200;
const REST: [number, number][] = [[-250, 96], [214, 112], [-20, -36]];
const rank = (ms: number) => (ms < 230 ? "pro" : ms < 300 ? "gold" : ms < 400 ? "silver" : "bronze");
const FOUR = ["SPEECH", "TEXT", "LLM", "VOICE"];
/** The coach listened, thought and answered in under 1.2 seconds. Wait for the green, then see how long you take to do much less. */
export const visor: Make = (io) => {
  const I = info("visor"), flash = new Lamp(0, 1.2); let state: "idle" | "wait" | "now" = "idle", face = io.won() ? "BE THE COACH" : "PRESS TO START", since = 0, tries: number[] = [], run = 0, done = -1e4, t = 0, trick = 0, scared = 0, step = -1, sum = 0, ready = io.won(), mood: string = NEON.green;
  const moths = [0, 1, 2].map((i) => ({ on: false, x: i ? 338 : -338, y: 60 - i * 40, k: 0 }));
  const again = () => {
    state = "wait"; face = step < 0 ? "WAIT" : FOUR[step]; mood = step < 0 ? NEON.green : NEON.blue; const me = ++run, ms = step < 0 ? 1100 + random() * 1900 : 700 + random() * 700, still = () => me === run && state === "wait";
    if (tries.length && random() < 0.75) io.later(() => { if (!still()) return; face = trick++ % 2 ? "NOT YET" : "NO"; mood = NEON.blue; io.sound("tick"); io.shake(2, 0); io.later(() => { if (still()) { face = "WAIT"; mood = NEON.green; } }, 260); }, 500 + random() * (ms - 950)); // it tries to catch you out
    io.later(() => { if (me !== run) return; state = "now"; since = performance.now(); face = step < 0 ? "NOW" : FOUR[step]; mood = NEON.green; flash.hit(1.6); io.sound("go"); io.shake(3, PI / 2); io.tell(step < 0 ? "go" : `coach:${step}`); for (const s of [-112, 112]) io.ring(s, -26, 60, NEON.green); }, ms);
  };
  const press = () => {
    if (state === "idle") { if (performance.now() - done < 900) return; if (tries.length >= 3) { tries = []; } if (!tries.length) io.tell(ready ? "again" : "reset"); if (ready) { ready = false; step = sum = 0; io.tell("slot:1"); io.say("Four steps, one press each. Together they have 1200 ms."); io.sound("start"); again(); return; } mood = NEON.green; io.say("Wait for the green."); io.sound("start"); again(); return; }
    if (state === "wait") { run++; state = "idle"; face = "TOO SOON"; mood = NEON.red; tries = []; if (step >= 0) { step = -1; ready = true; } io.tell(ready ? "again" : "reset"); io.say("Too soon. It hadn't said anything yet."); io.sound("no"); io.shake(7, 0); return; }
    const ms = round(performance.now() - since); state = "idle";
    if (step >= 0) { // the second act: you are the coach, all four steps of it
      sum += ms; io.tell(`took:${step}:${ms}`); io.sound("yes", step * 3); io.freeze(50); io.pop(0, 150, `${FOUR[step]} ${ms}`, NEON.blue, 4); io.ring(0, -26, 90, NEON.blue); step++;
      if (sum > COACH) { face = "TOO SLOW"; mood = NEON.red; io.sound("no"); io.shake(7, 0); io.say(step > 3 ? `All four, but in ${sum} ms. The coach had 1200. Press to go again.` : `${sum} ms, and only ${step} of 4 done. The coach would have answered by now. Press to go again.`); step = -1; ready = true; done = performance.now(); return; }
      if (step < 4) { face = `${sum} MS`; const me = ++run; io.later(() => { if (me === run && state === "idle") again(); }, 420); return; }
      face = `${sum} MS`; mood = NEON.gold; step = -1; ready = true; const top = io.best(sum, true, 1); done = performance.now(); io.sound("win"); io.say(`Four presses, ${sum} ms. The coach had 1200, and had to think too.${top ? " Your best yet." : ""}`); for (const s of [-112, 112]) { io.burst(s, -26, 40, [NEON.gold, NEON.green, NEON.blue], { speed: 620, life: 1 }); io.ring(s, -26, 130, NEON.gold); } scared = 1.4; return;
    } tries.push(ms); io.tell(`stop:${ms}`); face = `${ms} MS`; io.freeze(70);
    if (ms > COACH) { mood = NEON.red; io.say(`${ms} ms. The coach at DePaul answered in under 1200.`); io.sound("no"); io.shake(6, 0); tries = []; return; }
    const top = io.best(ms, true), n = tries.length; moths[n - 1].on = true; io.sound("yes", n * 2); io.pop(0, 150, top && n ? `BEST ${ms}` : rank(ms), ms < 300 ? NEON.gold : NEON.green, 4.6); for (const s of [-112, 112]) io.burst(s, -26, 12, [NEON.green, NEON.blue, NEON.white], { speed: 380 }); if (ms < 230) scared = 1.4; io.tell(`fact:${n - 1}`);
    if (n === 3) { const mean = round((tries[0] + tries[1] + tries[2]) / 3); face = `AVG ${mean} MS`; io.tell("fact:3"); io.say(mean < 400 ? `${mean} ms on average. But the coach had to think. Medal.` : `${mean} ms on average. Under 400 gets the medal.`); if (mean < 400) { io.win(); ready = true; io.later(() => { if (ready && state === "idle") { face = "BE THE COACH"; mood = NEON.blue; io.say("Now be the coach. Speech, text, LLM, voice: one press for each. Press to start."); } }, 3200); } done = performance.now(); } else { io.say(`${ms} ms, ${rank(ms)}. ${3 - n} more.`); const me = ++run; io.later(() => { if (me === run && state === "idle") again(); }, 1100); }
  };
  return {
    size: { w: 800, h: 400 },
    step(dt, w) {
      t += dt; scared -= dt; let fly = false; moths.forEach((m, i) => { if (!m.on) return; const [x, y] = REST[i], run_ = scared > 0 ? 1.5 : 1, far = Math.hypot(x - m.x, y - m.y); if (w.calm) { m.x = x; m.y = y; m.k = 0; return; } m.x = near(m.x, clamp(x * run_, -338, 338), dt, 2.6); m.y = near(m.y, clamp(y * run_, -140, 140) + Math.min(60, far) * 0.6 * sin(t * 7 + i), dt, 3); m.k = far > 6 || w.over ? 1 : 0; if (m.k) fly = true; });
      const f = flash.step(dt * (state === "now" ? 0.3 : 1)); return f || fly || state !== "idle";
    },
    draw(p, w) {
      const breath = 0, light = Math.max(flash.flare, state === "now" ? 0.9 : 0, breath);
      p.put("body", 0, 0, { light: w.dark }); if (light > 0.01) for (const q of [-112, 112]) p.raw(q, -26, 1, (c) => { c.globalAlpha = Math.min(1, light * 1.4) * 0.92; c.fillStyle = "#02140a"; c.beginPath(); c.arc(0, 0, 41, 0, 7); c.fill(); }); if (light > 0.01) p.put("flash", 0, 0, { light }); matrix(p, I.face, face, mood, 0.5 + w.dark * 0.5, 4.3);
      moths.forEach((m, i) => { if (m.on) p.put(m.k && sin(t * 26 + i) > 0 ? "moth1" : "moth0", m.x, m.y, { turn: 0.3 * (i - 1) }); });
    },
    quick: () => state !== "idle",
    down() { press(); },
    key(k, on) { if (k !== "go") return; if (on) press(); return true; },
    demo() { flash.hit(1.3); io.shake(2); },
    ask(what) { if (what.startsWith("look:") && state === "idle" && !tries.length) { const all = what.slice(5).toUpperCase().replace(/[^A-Z0-9 ]/g, ""); face = wide(all) < 52 ? all : all.split(" ").find((q) => !/^(THE|THIS|WHY|WHAT|I|ID|DO|TO|ME|MY)$/.test(q) && wide(q) < 52) ?? "NEXT"; mood = NEON.blue; flash.hit(0.7); } }, // it reads the headings with you
    p: () => `${state} tries${tries.length} ${face}`,
  };
};
