"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Far } from "./Far";
import { play } from "tonette";
import { Fx } from "@/games/fx";
import type { Game, IO, Key, Pen, World } from "@/games/kit";
import { asset } from "@/lib/asset";
import { layers } from "@/lib/machines";
import { best, bestOf, has, useBest, win, type GameName } from "@/lib/save";

type Name = GameName | "hello";
type Props = { name: Name; label: string; hint: string; w: number; h: number; tall?: { w: number; h: number }; eager?: boolean; className?: string; unit?: string; share?: string; children?: ReactNode };
const PHONE = "(max-width: 640px)";
/** Cases only catch a little light. The lamps and the moving parts do the shining */
const CASES = new Set(["body", "tall", "base", "bench", "ledge", "upper", "fore"]);
const asks = new Map<string, (what: string) => boolean>(), waiting = new Map<string, string>();
/** Something on the page wants a word with a machine: another beat, an empty room. */
export const ask = (name: Name, what: string) => { if (!asks.get(name)?.(what) && (what.endsWith(":stay") || !/^(look|auto)/.test(what))) waiting.set(name, what); }; // not loaded yet? It hears it as soon as it is

/** Listen to what a machine tells the page: `fact:2`, `side:5`, `start`. */
export function useTell(name: Name, f: (what: string) => void) {
  const now = useRef(f); useEffect(() => { now.current = f; });
  useEffect(() => { const on = (e: Event) => { const d = (e as CustomEvent<{ name: Name; what: string }>).detail; if (d.name === name) now.current(d.what); }; addEventListener("tell", on); return () => removeEventListener("tell", on); }, [name]);
}

/** A machine: a pile of baked pictures, moved about by its game, and one line of text under it that says what happened. */
export function Machine({ name, label, hint, w, h, tall, eager, className = "", unit = "", share, children }: Props) {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), [line, say] = useState(hint), [slot, put] = useState(0), top = useBest(slot ? `${name}:${slot}` : name);
  useTell(name, (s) => { if (s.startsWith("slot:")) put(+s.slice(5)); });
  useEffect(() => {
    const phone = matchMedia(PHONE); let stop = run(name, canvas.current!, root.current!, !!tall && phone.matches, say);
    const turn = () => { if (!tall) return; stop(); say(hint); stop = run(name, canvas.current!, root.current!, phone.matches, say); };
    phone.addEventListener("change", turn); return () => { phone.removeEventListener("change", turn); stop(); };
  }, [name, tall, hint]);
  return (
    <div className={`machine ${className}`} style={{ "--ar": w / h, ...(tall && { "--ar-tall": tall.w / tall.h }), ...(share && { viewTransitionName: share }) } as React.CSSProperties}>
      <p className="says" id={`${name}-says`} aria-live="off"><span key={line}>{line}</span>{!!top && <b className="best">Best {top.toLocaleString("en")}{unit}</b>}</p>
      <div ref={root} className="stage" tabIndex={0} role="application" aria-label={label} aria-describedby={`${name}-says`} data-machine={name}>
        <Far now={eager}><picture>{tall && <source media={PHONE} srcSet={asset(`/toys/${name}-still-tall.webp`)} />}<img src={asset(`/toys/${name}.webp`)} alt="" draggable={false} width={w} height={h} fetchPriority={eager ? "high" : undefined} /></picture></Far>
        <canvas ref={canvas} width={2} height={2} aria-hidden />{children}
      </div>
    </div>
  );
}

const KEYS: Record<string, Key> = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", KeyA: "left", KeyD: "right", KeyW: "up", KeyS: "down", Space: "go", Enter: "go", ShiftLeft: "alt", ShiftRight: "alt", KeyX: "alt", Escape: "alt" };
const mouse = { x: 0, y: 0, here: false };
if (typeof window !== "undefined") for (const n of ["pointermove", "pointerdown"]) addEventListener(n, (e) => { const p = e as PointerEvent; mouse.x = p.clientX; mouse.y = p.clientY; mouse.here = p.pointerType !== "touch"; }, { passive: true });
const picture = async (file: string) => { const i = new Image(); i.src = asset(`/toys/${file}.webp`); await i.decode(); return i; };

function run(name: Name, canvas: HTMLCanvasElement, root: HTMLElement, tall: boolean, say: (s: string) => void) {
  const all = layers(name), sheet = Object.fromEntries(Object.entries(all).filter(([n]) => (tall ? n !== "body" : n !== "tall"))), ctx = canvas.getContext("2d")!; let won = -1e4;
  const still = matchMedia("(prefers-reduced-motion: reduce)"), night = () => document.documentElement.dataset.theme === "dark";
  const pics: Record<string, HTMLImageElement> = {}, lights: Record<string, HTMLImageElement> = {}, timers = new Set<number>(), off = new AbortController(), on = { signal: off.signal };
  const w: World = { mx: 0, my: 0, near: false, over: false, held: false, dark: night() ? 1 : 0, time: 0, calm: still.matches, mine: false };
  let game: Game | null = null, ready = false, lit = false, seen = false, shown = false, raf = 0, last = 0, k = 1, W = 1, H = 1; const dead = () => off.signal.aborted, fx = new Fx(), quick = () => Number(root.dataset.fast ?? 1) > 1;
  const later = (f: () => void, ms: number) => { const t = window.setTimeout(() => { timers.delete(t); f(); wake(); }, ms); timers.add(t); };
  const io: IO = {
    say: (s) => say(name !== "hello" && has(name) && performance.now() - won > 2500 ? s.replace(/ ?(That's the medal\.|Medal\.)/g, "") : s), later, tall, wide: root.clientWidth > root.clientHeight * 1.55, tell: (what) => dispatchEvent(new CustomEvent("tell", { detail: { name, what } })),
    burst: (...a) => { if (!w.calm) fx.burst(...a); }, ring: (...a) => { if (!w.calm) fx.ring(...a); }, pop: (...a) => fx.pop(...a), shake: (...a) => { if (!w.calm) fx.shake(...a); }, freeze: (ms) => { if (!w.calm && !quick() && w.mine) fx.hold = ms / 1000; },
    best: (n, low, slot) => w.mine && name !== "hello" && best(slot ? `${name}:${slot}` : name, n, low), won: () => name !== "hello" && has(name), record: () => (name === "hello" ? undefined : bestOf(name)),
    sound: (n, transpose) => { if (w.mine) play(n as "tick", transpose ? { transpose } : undefined); },
    win: () => { if (w.mine && name !== "hello" && win(name)) { won = performance.now(); later(() => play("medal" as "tick"), 380); dispatchEvent(new CustomEvent("medal", { detail: name })); } },
  };

  const load = async () => {
    try { const [{ games }] = await Promise.all([import("@/games"), ...Object.entries(sheet).filter(([, l]) => l.glow !== 2).map(async ([n]) => { pics[n] = await picture(`${name}-${n}`); })]); if (dead()) return; game = games[name](io); } catch { return; } // the plain picture stays up
    W = game.size.w; H = game.size.h; ready = true; measure(); canvas.dataset.live = ""; wake(); shine(); const told = waiting.get(name); if (told) { waiting.delete(name); shown = true; ask(name, told); } else maybe();
  };
  const shine = async () => { if (lit) return; lit = true; await Promise.all(Object.entries(sheet).filter(([, l]) => l.glow).map(async ([n]) => { try { lights[n] = await picture(`${name}-${n}-glow`); } catch {} })); if (!dead()) wake(); }; // the lamps are pictures of their own, and come second

  const pen: Pen = {
    put(layer, x = 0, y = 0, o = {}) {
      const l = sheet[layer]; if (!l) return; ctx.save(); ctx.translate((W / 2 + x) * k, (H / 2 - y) * k); if (o.turn) ctx.rotate(-o.turn); ctx.scale(k * (o.sx ?? 1), k * (o.sy ?? 1));
      if (pics[layer]) { ctx.globalAlpha = o.alpha ?? 1; ctx.drawImage(pics[layer], -l.w / 2, -l.h / 2, l.w, l.h); }
      if (lights[layer] && o.light && o.light > 0.01) { ctx.globalCompositeOperation = "lighter"; for (let q = CASES.has(layer) ? o.light * 0.22 : o.light; q > 0.01; q -= 1) { ctx.globalAlpha = Math.min(1, q); ctx.drawImage(lights[layer], -l.w / 2, -l.h / 2, l.w, l.h); } }
      ctx.restore();
    },
    raw(x, y, s, f) { ctx.save(); ctx.translate((W / 2 + x) * k, (H / 2 - y) * k); ctx.scale(k * s, k * s); f(ctx); ctx.restore(); },
  };
  const paint = () => { if (!ready || !game || canvas.width < 3) return; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); k = canvas.width / W; const [ox, oy] = fx.off; ctx.setTransform(1, 0, 0, 1, ox * k, -oy * k); game.draw(pen, w); fx.draw(ctx, k, W, H); root.dataset.p = game.p(); };
  const unit = (x: number, y: number) => { const b = root.getBoundingClientRect(), s = W / b.width; return [(x - b.left) * s - W / 2, H / 2 - (y - b.top) * s] as const; };
  const tick = (now: number) => {
    raf = 0; if (!game || dead()) return; const dt = Math.min(0.034, last ? (now - last) / 1000 : 0.016); last = now; [w.mx, w.my] = unit(mouse.x, mouse.y); w.near = mouse.here;
    const to = night() ? 1 : 0, fading = Math.abs(to - w.dark) > 0.004; w.dark = w.calm || !fading ? to : w.dark + (to - w.dark) * (1 - Math.exp(-dt * 7)); w.time += dt;
    let busy = false; if (fx.hold > 0) { fx.hold -= dt; busy = true; } else for (let i = Number(root.dataset.fast ?? 1); i > 0; i--) busy = game.step(dt, w); if (fx.step(dt)) busy = true; paint(); // the checks play faster than people do
    if ((busy || fading) && seen) raf = requestAnimationFrame(tick);
  };
  let away = 0; const hum = () => { clearInterval(away); away = 0; if (seen || dead() || !game?.keeps?.()) return; let was = performance.now(); away = window.setInterval(() => { if (seen || dead() || !game?.keeps?.()) return hum(); const t = performance.now(), dt = Math.min(0.2, (t - was) / 1000); was = t; if (!document.hidden) game.step(dt, w); }, 24); }; // the music goes on while you read something else
  const wake = () => { if (ready && seen && !raf && !dead()) { last = 0; raf = requestAnimationFrame(tick); } };
  const mine = () => { if (w.mine) return; w.mine = true; root.dataset.mine = ""; root.parentElement?.querySelectorAll("[aria-live]").forEach((e) => e.setAttribute("aria-live", "polite")); game?.mine?.(w); }; // from now on it makes noise and gives medals
  const maybe = () => { if (ready && shown && !w.calm && !w.mine) later(() => { if (!w.mine) game?.demo?.(w); }, 500); };

  const measure = () => { const q = Math.min(2.2 * W, Math.round(root.clientWidth * Math.min(devicePixelRatio || 1, 2.5))); if (q > 2 && q !== canvas.width) { canvas.width = q; canvas.height = Math.round((q * H) / W); } paint(); };
  const size = new ResizeObserver(measure); size.observe(root);
  const soon = new IntersectionObserver(([e]) => { if (e.isIntersecting) { soon.disconnect(); load(); } }, { rootMargin: "280px" }); soon.observe(root);
  const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); hum(); if (e.intersectionRatio > 0.55 && !shown) { shown = true; maybe(); } }, { threshold: [0, 0.6] }); view.observe(root);
  const theme = new MutationObserver(wake); theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  still.addEventListener("change", () => { w.calm = still.matches; wake(); }, on);

  const held = new Map<number, boolean>();
  const lean = (x: number, y: number) => { root.style.setProperty("--ry", `${(x * 3.4).toFixed(2)}deg`); root.style.setProperty("--rx", `${(-y * 2.6).toFixed(2)}deg`); };
  root.addEventListener("pointermove", (e) => { if (e.pointerType === "touch" || held.size || w.calm) return; const b = root.getBoundingClientRect(); lean((e.clientX - b.left) / b.width - 0.5, (e.clientY - b.top) / b.height - 0.5); }, on); // it leans a little towards the mouse
  root.addEventListener("pointerleave", () => lean(0, 0), on);
  const maybes = new Map<number, { x: number; y: number; t: number }>(), forget = (id: number) => { const m = maybes.get(id); if (m) clearTimeout(m.t); return maybes.delete(id); };
  const begin = (e: PointerEvent) => { forget(e.pointerId); if (!game) return; mine(); [w.mx, w.my] = unit(e.clientX, e.clientY); w.near = e.pointerType !== "touch"; w.held = true; const kept = !!game.down(w.mx, w.my, w, e.pointerId); held.set(e.pointerId, kept); if (kept) try { root.setPointerCapture(e.pointerId); } catch {} wake(); };
  root.addEventListener("pointermove", (e) => { const m = maybes.get(e.pointerId); if (!m) return; const dx = Math.abs(e.clientX - m.x), dy = Math.abs(e.clientY - m.y); if (dy > 9 && dy > dx) forget(e.pointerId); else if (dx > 9) begin(e); }, on);
  root.addEventListener("pointercancel", (e) => forget(e.pointerId), on); root.addEventListener("pointerup", (e) => { if (forget(e.pointerId)) begin(e); }, on);
  root.addEventListener("pointerdown", (e) => {
    if (e.button || !game || (e.target as Element).closest("button")) return; const [x, y] = unit(e.clientX, e.clientY); if (e.pointerType !== "touch" || game.quick?.(x, y, w)) return begin(e);
    maybes.set(e.pointerId, { x: e.clientX, y: e.clientY, t: window.setTimeout(() => { if (maybes.has(e.pointerId)) begin(e); }, 140) }); // a finger that is only passing by plays nothing
  }, on);
  root.addEventListener("pointermove", (e) => { if (game && held.has(e.pointerId)) { const [x, y] = unit(e.clientX, e.clientY); game.move?.(x, y, w, e.pointerId); } wake(); }, on);
  for (const n of ["pointerup", "pointercancel"] as const) root.addEventListener(n, (e) => { if (!held.delete(e.pointerId)) return; w.held = held.size > 0; game?.up?.(w, e.pointerId); wake(); }, on);
  root.addEventListener("pointerenter", (e) => { w.over = e.pointerType !== "touch"; wake(); }, on); root.addEventListener("pointerleave", (e) => { w.over = false; if (held.has(e.pointerId) && !held.get(e.pointerId)) { held.delete(e.pointerId); game?.up?.(w, e.pointerId); } wake(); }, on);
  // A finger scrolls the page as usual, unless it has just picked something up
  root.addEventListener("touchstart", (e) => { if ([...held.values()].some(Boolean)) e.preventDefault(); }, { passive: false, signal: off.signal });
  root.addEventListener("touchmove", (e) => { if ([...held.values()].some(Boolean)) e.preventDefault(); }, { passive: false, signal: off.signal }); root.addEventListener("contextmenu", (e) => e.preventDefault(), on);

  const pressed = new Set<Key>(); root.addEventListener("blur", () => { for (const q of pressed) game?.key?.(q, false, w); pressed.clear(); wake(); }, on); // look away and it lets go of everything
  const key = (e: KeyboardEvent, down: boolean) => { if ((e.target as Element).closest?.(".stage button")) return; const q = /^Digit[1-8]$/.test(e.code) ? (e.code.slice(5) as Key) : KEYS[e.code]; if (!q || !game || e.metaKey || e.ctrlKey || e.altKey) return; if (e.repeat) { e.preventDefault(); return; } if (down) { mine(); pressed.add(q); } else pressed.delete(q); if (game.key?.(q, down, w)) e.preventDefault(); wake(); };
  root.addEventListener("keydown", (e) => key(e, true), on); root.addEventListener("keyup", (e) => key(e, false), on);
  if (name === "pocket") addEventListener("keydown", (e) => { if ((["ArrowRight", "ArrowLeft"].includes(e.code) || (!w.mine && ["Space", "Enter", "KeyA"].includes(e.code))) && !e.metaKey && !e.ctrlKey && document.activeElement === document.body && seen && shown && scrollY < 300) { root.focus({ preventScroll: true }); key(e, true); } }, on); // at the top of the page the first thing just works
  asks.set(name, (what) => { if (!game || !ready) return false; if (what !== "auto" && !what.startsWith("look")) mine(); game.ask?.(what, w); wake(); return true; });

  return () => { clearInterval(away); off.abort(); cancelAnimationFrame(raf); timers.forEach(clearTimeout); size.disconnect(); soon.disconnect(); view.disconnect(); theme.disconnect(); delete canvas.dataset.live; asks.delete(name); };
}
