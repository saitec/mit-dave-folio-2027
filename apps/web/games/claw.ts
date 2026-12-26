import { info, layers } from "@/lib/machines";
import { abs, clamp, cos, matrix, near, PI, random, round, sin, Spring, type Make } from "./kit";
import { NEON } from "./fx";

type Item = { pic: string; x: number; y: number; home: number; vy: number; h: number };
const ORDERS = [["shoe-red", "one red shoe"], ["bag-red", "one red bag"], ["shoe-orange", "one orange shoe"]] as const;
export const NAMES: Record<string, string> = { "shoe-orange": "an orange shoe", "shoe-red": "a red shoe", "shoe-blue": "a blue shoe", "shirt-red": "a red shirt", "bag-red": "a red bag" };
const ALL = Object.keys(NAMES), STOCK = [[3, -62, 82, -0.3], [2, 4, 104, 0.38], [0, 40, 70, -0.12], [4, 88, 108, 0.42], [1, 126, 76, -0.34], [2, 170, 100, 0.16], [0, 206, 66, -0.42]].map(([i, x, y, a]) => [i, x, y, 0.72, a]), FIT = 0.84, FIRM = 15, REACH = 36; // five things have to stand side by side

/** Match the order. Everything in there is almost right, and one thing is right. A sloppy grab slips. */
export const claw: Make = (io) => {
  const I = info("claw"), L = layers("claw"), [S0, S1] = I.sides as number[], floorY = I.floor as number, rail = I.rail as number, UP = rail - 104;
  const items: Item[] = ["shoe-blue", "shirt-red", "shoe-red", "bag-red", "shoe-orange"].map((pic, i) => ({ pic, x: I.items[i], y: 0, home: I.items[i], vy: 0, h: (L[pic].h - 52) * FIT })); items.forEach((q) => { q.y = floorY + q.h / 2; });
  let state: "idle" | "drop" | "lift" | "carry" | "let" = "idle", x = 40, to = 40, y = UP, got: Item | null = null, order = 0, right = 0, dir = 0, t = 0, clock = 0, sw = 0, sv = 0, slip = 0, want: string = ORDERS[0][0], wrong = 0, glow = 0, speed = 0, away = 0, queue: number | null = null, aim = false, slips = 0, phase = 0, goal = -1, list: (readonly [string, string])[] = [...ORDERS]; const shut = new Spring(0, 700, 34), lock = new Spring(1, 320, 18);
  const free = () => order > 2, name = () => (free() ? NAMES[want].replace(/^an? /, "one ") : list[order][1]);
  const ask = () => (free() ? `Order ${right + 1}: ${name()}. The belt is moving now.` : `Order ${order + 1} of 3: ${name()}.`);
  const drop = () => { if (state !== "idle") return; state = "drop"; io.sound("lower"); if (!right && !order && goal < 0) io.say(ask()); };
  const shuffle = () => { const spots = [...(I.items as number[])].sort(() => random() - 0.5); items.forEach((q, i) => { q.home = spots[i]; }); };
  const next = () => { order++; slips = 0; if (free()) { let w = want; while (w === want) w = ALL[Math.floor(random() * ALL.length)]; want = w; } else want = list[order][0]; lock.x = 1.5; };
  const judge = (q: Item, mine: boolean) => {
    const ok = q.pic === want, X = -160, Y = -252; io.tell(`${ok ? "right" : "wrong"}:${q.pic}`); q.x = -900; glow = ok ? 1 : -1;
    if (ok) {
      right++; io.sound("yes", Math.min(6, right - 1) * 2); io.freeze(60); io.shake(5, PI / 2); io.ring(X, Y, 70, NEON.green); io.burst(X, Y, 26, [NEON.green, NEON.blue, NEON.white], { aim: PI / 2, wide: 1.7, speed: 460 }); io.pop(X, Y + 50, order === 2 ? "3 OF 3" : "EXACT", NEON.green, 4.4); if (order < 3) io.tell(`fact:${order}`); io.best(right);
      const medal = order === 2; next(); if (medal) { io.tell("fact:3"); if (goal >= 0) io.say("All three orders are filled."); if (mine) { io.say(`Three exact matches. That's the medal. ${ask()}`); io.win(); } } else io.say(goal < 0 ? `Exactly right. ${ask()}` : `Order ${right} of 3 is filled.`);
    } else { wrong++; io.sound("no"); io.shake(6, 0); io.pop(X, Y + 50, "NOPE", NEON.red, 4.4); io.burst(X, Y, 8, NEON.red, { aim: PI / 2, wide: 1.4 }); const ran = right; if (free()) { right = slips = 0; io.pop(40, 160, "RUN OVER", NEON.red, 4.4); } io.say(free() ? `That's ${NAMES[q.pic]}. Almost right is wrong, and that was a run of ${ran}. ${ask()}` : `That's ${NAMES[q.pic]}. Almost right is wrong. ${ask()}`); }
    io.later(() => { shuffle(); items.forEach((o) => { if (o === q) { o.x = o.home; o.y = UP; o.vy = 0; } }); }, 420); // the shelf fills itself again, in another order
  };
  return {
    size: { w: 680, h: 760 },
    step(dt, w) {
      t += dt; clock += dt; const was = x; glow = near(glow, 0, dt, 2.4); if (abs(glow) < 0.01) glow = 0;
      if (goal >= 0 && !w.mine && state === "idle" && !aim && items.every((q) => abs(q.x - q.home) < 2 && q.y < floorY + q.h)) { if (right > goal || goal - right > 1) { right = order = Math.max(0, goal - (right > goal ? 0 : 1)); want = ORDERS[Math.min(2, order)][0]; } if (right < goal) { to = items.find((q) => q.pic === want)!.x; aim = true; } } // on a long page it fills one order for every third you read
      if (state === "idle") { if (queue !== null) { const q = items.find((o) => abs(o.x - queue!) < 24); to = clamp(q && order < 2 ? q.x : queue, S0 + 50, S1); queue = null; aim = true; } if (aim && abs(to - x) < 1.2) { aim = false; drop(); } if (dir) to = clamp(to + dir * 250 * dt, S0 + 50, S1); x = near(x, to, dt, 9); }
      if (state === "drop") { shut.to = 0; const low = floorY + 74; y -= 360 * dt; if (y <= low) { y = low; shut.to = 1; state = "lift"; t = 0; got = items.filter((q) => abs(q.x - x) < REACH && q.y < 0).sort((a, b) => abs(a.x - x) - abs(b.x - x))[0] ?? null; slip = got && abs(got.x - x) > FIRM ? 0.5 : 0; io.sound(got ? "grab" : "tock"); io.shake(got ? 2.5 : 4, PI / 2); io.burst(x, floorY + 6, 7, "#aab4bd", { aim: PI / 2, wide: 2.6, speed: 180 }); if (!got) io.say(`Nothing. ${ask()}`); else if (slip) io.pop(x, y + 40, "HMM", NEON.gold); } }
      else if (state === "lift" && t > 0.28) {
        y += 300 * dt; const u = (y - floorY - 74) / (UP - floorY - 74);
        if (got && slip && u > slip) { const q = got; got = null; q.vy = 0; slip = 0; shut.to = 0.4; io.sound("letgo"); io.pop(q.x, q.y + 30, "SLIPPED", NEON.gold, 3.8); if (free() && ++slips > 2) { right = 0; slips = 0; io.sound("no"); io.pop(40, 160, "RUN OVER", NEON.red, 4.4); io.say("Three slips, and the run is over. Start a new one."); } else io.say(`It slipped. Get it nearer the middle. ${ask()}`); }
        if (y >= UP) { y = UP; state = got ? "carry" : "idle"; shut.to = got ? 1 : 0; if (got) sv += 1.6; }
      } else if (state === "carry") { x += clamp(-172 - x, -260 * dt, 260 * dt); if (abs(x + 172) < 1) { state = "let"; t = 0; } }
      else if (state === "let" && t > 0.22 && got) { shut.to = 0; const q = got; got = null; q.vy = 0; q.x = -172; io.later(() => judge(q, w.mine), 620); io.later(() => { state = "idle"; to = 40; }, 660); }
      const belt = free() && !w.calm && goal < 0 ? sin((phase += dt * 0.9 * Math.min(2, 1.1 ** (right - 3)))) * 34 : 0; let sliding = false;
      if (got) { got.x = near(got.x, x + sin(sw) * 30, dt, 24); got.y = y - 62 - got.h * 0.12; if (slip) got.x += sin(clock * 50) * 1.6; }
      let falling = false; for (const q of items) if (q !== got) {
        const f = floorY + q.h / 2; if (q.y > f) { q.vy -= 1500 * dt; q.y += q.vy * dt; falling = true; if (q.y <= f) { q.y = f; if (q.vy < -120) { io.burst(q.x, floorY, 5, "#aab4bd", { aim: PI / 2, wide: 2.6, speed: 140 }); q.vy *= -0.24; io.sound("land"); } else q.vy = 0; } }
        else if (q.x > -130) { const h = q.home + belt; if (abs(q.x - h) > 0.4) { q.x = w.calm ? h : near(q.x, h, dt, 7); sliding = true; } }
      }
      const now = (x - was) / dt; if (w.calm) sw = sv = 0; else { sv += (-24 * sw - 1.5 * sv) * dt - (now - speed) * 0.0034; sw = clamp(sw + sv * dt, -0.5, 0.5); } speed = now; away = w.over ? 0 : away + dt; const s = [shut.step(dt, w.calm), lock.step(dt, w.calm)].some(Boolean);
      return s || falling || sliding || state !== "idle" || !!dir || !!glow || (free() && !w.calm && goal < 0 && away < 6) || abs(to - x) > 0.3 || abs(sw) + abs(sv) > 0.006;
    },
    draw(p, w) {
      p.put("body", 0, 0, { light: w.dark }); STOCK.forEach(([i, sx, sy, s, a]) => p.put(ALL[i], sx, floorY + sy, { sx: s, sy: s, turn: a })); // the pile behind, out of reach
      matrix(p, [146, -280, 136, 38], free() && goal < 0 ? `RUN ${right}` : `${right} OF 3`, NEON.green, 0.5 + w.dark * 0.5, 4.3);
      const big = 1.75 * lock.x; p.put(want, 40, 66, { sx: big, sy: big, alpha: 0.2 + 0.1 * w.dark + Math.max(0, glow) * 0.6 }); // the order, up on the wall
      p.raw(40, 66, 1, (c) => { const s = 74 * lock.x, a = 20; c.strokeStyle = glow < 0 ? NEON.red : NEON.green; c.lineWidth = 4; c.lineCap = "square"; for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { c.beginPath(); c.moveTo(i * s, j * (s - a)); c.lineTo(i * s, j * s); c.lineTo(i * (s - a), j * s); c.stroke(); } });
      if (state === "idle" && !w.calm && (w.over || dir)) p.raw(x, UP - 60, 1, (c) => { c.strokeStyle = NEON.green; c.globalAlpha = 0.55; c.setLineDash([4, 8]); c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, UP - 60 - floorY); c.stroke(); });
      for (const q of items) if (q !== got && q.x > -800) p.put(q.pic, q.x, q.y, { sx: FIT, sy: FIT, light: w.dark * 0.22 });
      const hx = x + sin(sw) * (rail - y), hy = rail - cos(sw) * (rail - y), len = rail - y - 24; p.put("rope", (x + hx) / 2, rail - 6 - len / 2, { sy: len / 100, turn: sw }); p.put("trolley", x, rail);
      if (got) p.put(got.pic, hx + sin(sw) * 60, got.y, { sx: FIT, sy: FIT, light: w.dark * 0.22, turn: sw }); p.put(shut.x > 0.5 ? "shut" : "open", hx, hy, { turn: sw });
    },
    down(px, py) { if (state !== "idle") queue = px; else { const q = items.find((o) => abs(o.x - px) < 24 && py < floorY + 90); to = clamp(q && order < 2 ? q.x : px, S0 + 50, S1); aim = true; } }, // it drops when it is over the thing
    move() { },
    key(k, on) { if (k === "left" || k === "right") { const d = k === "left" ? -1 : 1; aim = false; if (on) dir = d; else if (dir === d) dir = 0; } else if (k === "go" || k === "down") { if (on) drop(); } else return; return true; },
    demo(w) { if (goal >= 0) return; to = items[0].x + 30; io.later(() => { if (!w.mine && goal < 0) drop(); }, 700); }, // the machine shows off, and misses
    mine() { to = x; if (goal >= 0) { goal = -1; right = order = 0; list = [[want, NAMES[want].replace(/^an? /, "one ")] as const, ...ORDERS.filter(([q]) => q !== want)].slice(0, 3); io.say(ask()); } }, ask(what, w) { if (what.endsWith(":stay")) { if (!w.mine) { goal = +what.split(":")[1]; if (w.calm) { right = order = goal; want = ORDERS[Math.min(2, goal)][0]; } } } else if (what.startsWith("look:") && state === "idle") { const q = items[+what.slice(5) % 5]; to = q.x; sv += 1.2; q.y = Math.max(q.y, floorY + q.h / 2 + 34); lock.x = 1.25; } }, p: () => `${state} ${round(x)} order${order} right${right} wrong${wrong} want=${want} ${items.map((q) => `${q.pic}@${round(q.x)}`).join(" ")}`,
  };
};
