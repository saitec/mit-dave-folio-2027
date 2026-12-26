import { clamp, cos, exp, max, min, PI, random, sin, text, wide } from "./kit";

/** What flies about when something happens: bits, rings, numbers, a knock on the case, a held breath. Every machine has one. */
type Bit = { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; col: string; g: number };
type Ring = { x: number; y: number; age: number; r: number; col: string };
type Pop = { x: number; y: number; s: string; col: string; age: number; k: number };
export type Burst = { speed?: number; size?: number; g?: number; life?: number; aim?: number; wide?: number };
export const NEON = { green: "#4dff8e", blue: "#5cb0ff", white: "#f2fff8", red: "#ff5470", gold: "#ffd84d", grape: "#b48cff", rose: "#ff7a90", orange: "#ff9a4d" };

export class Fx {
  bits: Bit[] = []; rings: Ring[] = []; pops: Pop[] = []; hold = 0; private knock = 0; private a = 0; private t = 0;
  burst(x: number, y: number, n: number, col: string | string[], o: Burst = {}) {
    for (let i = 0; i < n && this.bits.length < 260; i++) { const a = (o.aim ?? 0) + (random() - 0.5) * (o.wide ?? PI * 2), v = (o.speed ?? 300) * (0.35 + random() * 0.65); this.bits.push({ x, y, vx: cos(a) * v, vy: sin(a) * v, age: 0, life: (o.life ?? 0.6) * (0.6 + random() * 0.4), size: (o.size ?? 6) * (0.6 + random() * 0.6), col: typeof col === "string" ? col : col[i % col.length], g: o.g ?? 700 }); }
  }
  ring(x: number, y: number, r: number, col: string) { this.rings.push({ x, y, r, col, age: 0 }); }
  pop(x: number, y: number, s: string, col: string = NEON.white, k = 3.4) { if (this.pops.length > 7) this.pops.shift(); this.pops.push({ x, y, s, col, age: 0, k }); }
  shake(px: number, angle = random() * PI * 2) { this.knock = max(this.knock, px); this.a = angle; this.t = 0; }
  step(dt: number) {
    this.t += dt; this.knock *= exp(-dt * 13); if (this.knock < 0.15) this.knock = 0;
    for (const b of this.bits) { b.age += dt; b.vy -= b.g * dt; b.vx *= exp(-dt * 1.6); b.x += b.vx * dt; b.y += b.vy * dt; }
    this.bits = this.bits.filter((b) => b.age < b.life); for (const r of this.rings) r.age += dt; this.rings = this.rings.filter((r) => r.age < 0.42); for (const p of this.pops) p.age += dt; this.pops = this.pops.filter((p) => p.age < 0.95);
    return this.knock > 0 || this.bits.length + this.rings.length + this.pops.length > 0;
  }
  /** Where the case has been knocked to */
  get off(): [number, number] { const s = this.knock * cos(this.t * 62); return [cos(this.a) * s, sin(this.a) * s]; }
  draw(c: CanvasRenderingContext2D, k: number, W: number, H: number) {
    c.save(); c.translate((W / 2) * k, (H / 2) * k); c.scale(k, k);
    for (const r of this.rings) { const u = r.age / 0.42, e = 1 - (1 - u) ** 3; c.globalAlpha = 1 - u; c.strokeStyle = r.col; c.lineWidth = 5 * (1 - u) + 1; c.beginPath(); c.arc(r.x, -r.y, r.r * (0.5 + e * 0.8), 0, PI * 2); c.stroke(); }
    for (const b of this.bits) { const u = b.age / b.life, s = b.size * (1 - u * u); c.globalAlpha = min(1, (1 - u) * 2.4); c.fillStyle = b.col; c.fillRect(b.x - s / 2, -b.y - s / 2, s, s); }
    for (const p of this.pops) {
      const u = p.age / 0.95, up = 46 * (1 - (1 - min(1, u * 1.4)) ** 3), s = p.k * (u < 0.1 ? 0.5 + u * 8 : 1.3 - 0.3 * min(1, (u - 0.1) * 6)), n = wide(p.s);
      c.save(); c.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1; c.translate(clamp(p.x, n * s / 2 - W / 2 + 6, W / 2 - 6 - n * s / 2), -min(p.y + up, H / 2 - 5 * s - 6)); // never cut off by the edge
       c.scale(s, s); c.fillStyle = "rgba(4,8,12,.82)"; c.beginPath(); c.roundRect(-n / 2 - 2, -4.5, n + 4, 9, 2); c.fill(); text(c, p.s, -n / 2, -2.5, p.col); c.restore();
    }
    c.restore();
  }
}
