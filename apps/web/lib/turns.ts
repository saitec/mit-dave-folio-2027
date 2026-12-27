/** Things that play by themselves when nobody touches them: one at a time, only the ones on screen, and never for people who asked for less motion. */
const all: { e: HTMLElement; seen: boolean }[] = []; let at = 0, clock = 0;
/** Under a finger right now. Not :active, which stays on when somebody drags off and lets go elsewhere */
const held = new Set<HTMLElement>();
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const press = (e: HTMLElement, ms: number) => { e.dataset.on = ""; setTimeout(() => { if (!held.has(e)) delete e.dataset.on; }, ms); };
const next = () => { if (document.hidden || calm()) return; for (let i = 0; i < all.length; i++) { at = (at + 1) % all.length; const q = all[at]; if (q.seen && !("on" in q.e.dataset)) return press(q.e, 420); } };

export function turns(e: HTMLElement) {
  const me = { e, seen: false }, off = new AbortController(), o = { signal: off.signal }, hand = (e.closest("a, button") ?? e) as HTMLElement; all.push(me);
  const eye = new IntersectionObserver(([q]) => { me.seen = q.isIntersecting; }, { threshold: 0.5 }); eye.observe(e);
  hand.addEventListener("pointerenter", (q) => { if (q.pointerType === "mouse" && !calm()) press(e, 320); }, o);
  hand.addEventListener("pointerdown", () => { held.add(e); e.dataset.on = ""; }, o); for (const n of ["pointerup", "pointercancel", "pointerleave"]) hand.addEventListener(n, () => { held.delete(e); delete e.dataset.on; }, o);
  if (!clock) clock = window.setInterval(next, 1250);
  return () => { off.abort(); held.delete(e); eye.disconnect(); all.splice(all.indexOf(me), 1); if (!all.length) { clearInterval(clock); clock = 0; } };
}
