import { info } from "@/lib/machines";
import { NEON } from "./fx";
import { acos, atan2, clamp, cos, hypot, near, PI, round, sin, text, wide, Spring, abs, type Make } from "./kit";

/** Two bones and a hand. You say where, it works out how. */
export const arm: Make = (io) => {
  const I = info("arm"), A = I.upper as number, B = I.fore as number, BY = -190, OX = io.wide ? 170 : 0, hub = [OX, BY + I.hub[1]], LY = 14, LX = 268 + OX, SLOT = [-76, 0, 76], FLOOR = -262;
  let tx = 130 + OX, ty = 120, x = 130 + OX, y = 120, held = -1, dir = [0, 0], ea = 0, eb = 0, mine = false, follow = false, sag = 0, lastGrab = 0, t = 0, sw = 0, sv = 0, dip = 0, soon = false, began = 0, won = false, reach = -1, put = false, pressing = false, from = [0, 0]; const shut = new Spring(0, 700, 32);
  const blocks = ["m", "i", "t"].map((ch, i) => ({ ch, x: [-250, -340, -160][i] + OX, y: FLOOR + 31, vy: 0, slot: -1, tilt: 0 })), homes = blocks.map((b) => b.x);
  const solve = () => { const dx = x - hub[0], dy = y + 40 - hub[1], d = clamp(hypot(dx, dy), 60, A + B - 4), to = atan2(dy, dx), a = acos(clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1)), s = dx < 0 ? -1 : 1; ea = to + a * s; const ex = hub[0] + A * cos(ea), ey = hub[1] + A * sin(ea); eb = atan2(hub[1] + d * sin(to) - ey, hub[0] + d * cos(to) - ex); return [ex, ey, hub[0] + d * cos(to), hub[1] + d * sin(to)]; };
  const spelled = () => blocks.every((b, i) => b.slot === i);
  const slotAt = () => (held >= 0 && y > LY - 10 && abs(x - LX) < 150 ? SLOT.map((v, i) => [abs(LX + v - x), i]).filter(([, i]) => !blocks.some((q) => q.slot === i)).sort((p, q) => p[0] - q[0])[0]?.[1] : undefined);
  const again = () => io.later(() => { if (!won || !spelled()) return; won = false; const p = [...homes].sort(() => Math.random() - 0.5); blocks.forEach((b, i) => { b.slot = -1; b.x = homes[i] = p[i]; b.y = 330; }); io.say("Down they come again, in another order. Faster this time?"); }, 5200);
  const grab = () => {
    if (t - lastGrab < 0.35) return true; lastGrab = t;
    if (held >= 0) { // let go: over the shelf it finds the nearest free place, anywhere else it falls
      const over = slotAt(), b = blocks[held]; b.tilt = 0; shut.to = 0; held = -1; if (over !== undefined) { b.slot = over; b.x = LX + SLOT[over]; }
      io.sound("letgo"); if (b.slot >= 0) { if (spelled() && won) { io.say("Still spells Mit."); again(); } else if (spelled()) { won = true; const s = Math.max(1, round(t - began)); io.say(`M, I, T, in ${s} ${s === 1 ? "second" : "seconds"}${io.best(s, true) ? ", your best" : ""}. That's the medal.`); again(); io.sound("win"); io.win(); io.later(() => { io.burst(LX, LY + 60, 50, [NEON.green, NEON.blue, NEON.grape, NEON.white], { speed: 620, life: 1 }); io.pop(LX, LY + 110, "MIT", NEON.green, 6); follow = false; tx = 20 + OX; ty = 210; }, 260);  } else if (blocks.every((q) => q.slot >= 0)) io.say("Right letters, wrong order."); else io.say(`${b.ch.toUpperCase()} is up.`); } else io.say(`${b.ch.toUpperCase()} is down.`); return true;
    }
    const i = blocks.map((b, j) => [hypot(b.x - x, b.y - y + 12), j]).sort((p, q) => p[0] - q[0])[0]; shut.to = 1; if (i[0] < 62) { held = i[1]; if (!won && blocks.every((b) => b.slot < 0)) began = t; blocks[held].slot = -1; blocks[held].vy = 0; io.sound("grab"); io.shake(2.5, PI / 2); io.burst(x, y - 20, 8, NEON.green, { speed: 240, life: 0.35 }); io.say(`Holding ${blocks[held].ch.toUpperCase()}. Put it on the shelf.`); return true; }
    io.sound("tock"); io.later(() => { if (held < 0) shut.to = 0; }, 220); return false;
  };
  return {
    size: { w: io.wide ? 1200 : 900, h: 700 },
    step(dt, w) {
      t += dt; mine = w.mine; dip = near(dip, 0, dt, 9); sag = near(sag, held >= 0 ? 7 : 0, dt, 12); if (follow && w.near && mine && !put) { tx = w.mx; ty = w.my; } if (dir[0] || dir[1]) { tx = clamp(tx + dir[0] * 300 * dt, OX - 400, OX + 400); ty = clamp(ty + dir[1] * 300 * dt, -250, 300); }
      ty = Math.max(FLOOR + 26, ty); const over = slotAt(), near_ = reach < 0 && follow && over !== undefined && hypot(LX + SLOT[over] - tx, LY + 115 - ty) < 60; const goal = reach >= 0 ? blocks[reach] : null, gx = goal ? goal.x : near_ ? LX + SLOT[over!] : tx, gy = goal ? goal.y + 12 : (near_ ? LY + 118 : ty) - sag; const ox = x, oy = y; x = near(x, gx, dt, w.calm ? 40 : 10); y = near(y, gy, dt, w.calm ? 40 : 10); const [, , hx, hy] = solve(); let falling = false;
      blocks.forEach((b, i) => { if (i === held) { b.x = near(b.x, hx + sin(b.tilt) * 20, dt, 30); b.y = near(b.y, hy - 40 - 24, dt, 30); b.tilt = sw; return; } const f = b.slot >= 0 ? LY + 51 : FLOOR + 31; if (b.y > f || b.vy) { b.vy -= 1500 * dt; b.y += b.vy * dt; falling = true; if (b.y <= f) { b.y = f; if (b.vy < -160) { b.vy *= -0.25; io.sound("land"); io.burst(b.x, f - 30, 8, b.slot >= 0 ? NEON.green : "#aab4bd", { aim: PI / 2, wide: 2.6, speed: 260 }); if (b.slot >= 0) { dip = 1; io.shake(3, PI / 2); } } else b.vy = 0; if (b.slot < 0 && abs(b.x - OX) < 118) b.x = homes[i]; } } });
      if (goal && abs(gx - x) + abs(gy - y) < 12 && t - lastGrab > 0.36) { reach = -1; grab(); if (held < 0) put = false; } else if (put && reach < 0 && held >= 0 && abs(gx - x) + abs(gy - y) < 12 && t - lastGrab > 0.36) { put = false; grab(); } // pressed and dragged: it lets go where you let go
      if (soon && abs(gx - x) + abs(gy - y) < 9) { soon = false; grab(); }
      const vx = (x - ox) / dt; if (w.calm) sw = sv = 0; else { sv += (-60 * sw - 3.2 * sv - vx * 0.035) * dt; sw = clamp(sw + sv * dt, -0.3, 0.3); }
      return shut.step(dt, w.calm) || falling || soon || reach >= 0 || put || abs(ox - x) + abs(oy - y) > 0.02 || abs(gx - x) + abs(gy - y) > 0.5 && hypot(tx - hub[0], ty - hub[1]) < A + B || !!dir[0] || !!dir[1] || dip > 0.02 || abs(sw) + abs(sv) > 0.01;
    },
    draw(p, w) {
      const [ex, ey, hx, hy] = solve(), l = w.dark * 0.8; const ledge = LY - dip * 5; p.put("bench", 0, FLOOR - 43, { light: l }); p.put("ledge", LX, ledge, { light: l }); const s = slotAt(); if (s !== undefined) p.raw(LX + SLOT[s], LY + 51, 1, (c) => { c.strokeStyle = NEON.green; c.lineWidth = 3; c.setLineDash([9, 8]); c.lineDashOffset = -t * 30; c.beginPath(); c.roundRect(-31, -31, 62, 62, 13); c.stroke(); }); blocks.forEach((b, i) => { if (i !== held) p.put(`block-${b.ch}`, b.x, b.y - (b.slot >= 0 ? dip * 5 : 0), { light: l }); }); p.put("base", OX, BY, { light: w.dark });
      p.put("fore", (ex + hx) / 2, (ey + hy) / 2, { turn: eb, light: l }); p.put("upper", (hub[0] + ex) / 2, (hub[1] + ey) / 2, { turn: ea, light: l }); if (held >= 0) p.put(`block-${blocks[held].ch}`, blocks[held].x, blocks[held].y, { light: l, turn: sw }); p.put(shut.x > 0.5 ? "shut" : "open", hx, hy - 40);
      const say = (x: number, y: number, a: number, r: number, from: number) => { const d = round((a * 180) / PI), s = `${d}`; p.raw(x, y, 1, (c) => { c.strokeStyle = NEON.green; c.globalAlpha = 0.75; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r, -from, -from - a, a > 0); c.stroke(); const m = from + a / 2; c.translate(Math.cos(m) * (r + 26), -Math.sin(m) * (r + 26)); c.scale(2.4, 2.4); text(c, s, -wide(s) / 2, -2.5, NEON.green); }); };
      if (w.mine || w.over) { say(hub[0], hub[1], ea, 66, 0); say(ex, ey, Math.atan2(sin(eb - ea), cos(eb - ea)), 58, ea); } // the two angles it works out, live
    },
    quick: (px, py) => blocks.some((b) => hypot(b.x - px, b.y - py) < 60) || (held >= 0 && hypot(px - x, py - y) < 110),
    down(px, py, w) {
      follow = pressing = true; put = soon = false; tx = px; ty = py; from = [px, py]; const i = blocks.map((b, j) => [hypot(b.x - px, b.y - py), j]).sort((p, q) => p[0] - q[0])[0];
      if (held >= 0) { if (w.near && hypot(px - x, py - y) < 70) { pressing = false; return grab(); } return true; } if (i[0] < 60) { reach = i[1]; return true; } if (w.near && hypot(px - x, py - y) < 70) return grab();
    },
    up() { if (!pressing) return; pressing = false; if (hypot(tx - from[0], ty - from[1]) > 24 ? held >= 0 || reach >= 0 : held >= 0 && reach < 0 && t - lastGrab > 0.5) put = true; },
    move(px, py) { tx = px; ty = py; },
    key(k, on) { follow = soon = put = false; reach = -1; const d = { left: [-1, 0], right: [1, 0], up: [0, 1], down: [0, -1] }[k as "left"]; if (d) { if (on) dir = [d[0] || dir[0], d[1] || dir[1]]; else dir = [d[0] ? 0 : dir[0], d[1] ? 0 : dir[1]]; return true; } if (k === "go") { if (on) grab(); return true; } },
    demo() { const go = (a: number, b: number, ms: number) => io.later(() => { if (!mine) { tx = a + OX; ty = b; } }, ms); go(-120, 190, 0); go(220, 170, 600); go(130, 60, 1200); },
    ask(what) { if (!mine && what.startsWith("look:")) { const u = +what.slice(5); tx = OX - 330; ty = 230 - u * 400; io.sound("tick"); } }, // on a long page it points at where you are
    p: () => `${Math.round(x)} ${Math.round(y)} held${held} ${blocks.map((b) => b.slot).join("")}`,
  };
};
