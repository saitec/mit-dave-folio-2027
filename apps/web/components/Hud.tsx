"use client";

import { useEffect, useRef, useState } from "react";
import { play } from "tonette";
import { ending, words } from "@/content/site";
import { asset, BASE } from "@/lib/asset";
import { forget, GAMES, useMedals } from "@/lib/save";
import { ask, useTell } from "./Machine";

const CODE = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "KeyB", "KeyA"];
type Medal = keyof typeof words.medals;
const bestDone = () => { try { return GAMES.every((g) => (localStorage.getItem("mitdave.medals") ?? "").includes(g)); } catch { return false; } };

/** A small box in the corner that opens into the ten medals, and a car along the bottom that drives as you scroll. You can drive it too. */
export function Hud() {
  const medals = useMedals(), car = useRef<HTMLDivElement>(null), box = useRef<HTMLElement>(null), [fresh, setFresh] = useState(""), [note, setNote] = useState(""), [up, setUp] = useState(false), [here, setHere] = useState(""), [open, setOpen] = useState(false), [loud, setLoud] = useState(false), [gate, setGate] = useState(false);
  useTell("beat", (s) => { if (s === "on" || s === "off") setLoud(s === "on"); if (s === "kick") car.current?.querySelector("span img")?.animate([{ scale: "1.35" }, { scale: "1" }], { duration: 220 }); });
  useEffect(() => {
    let raf = 0, step = 0, t = 0, was = scrollY; const el = car.current!, off = new AbortController(), o = { signal: off.signal, passive: true } as const, most = () => document.documentElement.scrollHeight - innerHeight;
    let rest = 0; const drive = () => { raf = 0; const v = scrollY - was; el.style.setProperty("--lean", `${Math.max(-16, Math.min(16, v / 7)).toFixed(1)}deg`); clearTimeout(rest); rest = window.setTimeout(() => el.style.setProperty("--lean", "0deg"), 90); const max = most(); el.style.setProperty("--at", (max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0).toFixed(4)); if (scrollY !== was) el.toggleAttribute("data-back", scrollY < was); was = scrollY; let now = ""; for (const g of GAMES) { const b = document.getElementById(g)?.getBoundingClientRect(); if (b && b.top < innerHeight * 0.55 && b.bottom > innerHeight * 0.3) now = g; } setHere(now); el.querySelectorAll<HTMLElement>("i").forEach((e, i) => { const b = document.getElementById(GAMES[i])?.getBoundingClientRect(); e.hidden = !b || !document.querySelector(".hero"); if (b) e.style.setProperty("--p", Math.min(1, Math.max(0, (b.top + scrollY) / max)).toFixed(4)); }); };
    const soon = () => { if (!raf) raf = requestAnimationFrame(drive); }; drive(); addEventListener("scroll", soon, o); addEventListener("resize", soon, o);
    const hush = (s: string, ms: number) => { setNote(s); setUp(!!s); clearTimeout(t); t = window.setTimeout(() => { setUp(false); t = window.setTimeout(() => { setNote(""); setFresh(""); }, 320); }, ms); };
    addEventListener("medal", (e) => {
      const g = (e as CustomEvent<Medal>).detail, from = document.querySelector(`[data-machine="${g}"]`)?.getBoundingClientRect(); const all = bestDone(); setFresh(g); hush(words.medals[g], 2800); if (all) setTimeout(() => { setFresh("all"); setGate(true); hush("", 9000); setFresh("all"); play("win" as "tick"); }, 2600);
      if (!from || matchMedia("(prefers-reduced-motion: reduce)").matches) return; // it jumps out of the machine and flies to its slot
      setTimeout(() => {
        const to = box.current?.querySelector(`[data-game="${g}"]`)?.getBoundingClientRect(); if (!to) return; const i = new Image(); i.src = asset(`/toys/medal-${g}.webp`); i.className = "flying"; i.alt = ""; document.body.append(i);
        const x0 = from.left + from.width / 2, y0 = Math.min(innerHeight - 80, Math.max(80, from.top + from.height / 2)), x1 = to.left + to.width / 2, y1 = to.top + to.height / 2, at = (x: number, y: number, s: number, r: number) => `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${s}) rotate(${r}deg)`;
        i.animate([{ transform: at(x0, y0, 0.2, -200), offset: 0 }, { transform: at(x0, y0 - 40, 2.4, 0), offset: 0.3, easing: "cubic-bezier(.3,0,.7,1)" }, { transform: at(x0, y0 - 40, 2.2, 8), offset: 0.55, easing: "cubic-bezier(.5,0,.9,.5)" }, { transform: at(x0 + (x1 - x0) * 0.55, Math.min(y0, y1) - 90, 1.5, 260), offset: 0.8 }, { transform: at(x1, y1, 0.7, 360) }], { duration: 1500, easing: "cubic-bezier(.2,.8,.3,1)" }).finished.then(() => { i.remove(); box.current?.querySelector(".count")?.animate([{ translate: "0 6px" }, { translate: "0 -3px" }, { translate: "0 0" }], { duration: 240 }); }, () => i.remove());
      }, 350);
    }, o);
    addEventListener("keydown", (e) => { step = e.code === CODE[step] ? step + 1 : e.code === CODE[0] ? 1 : 0; if (step === CODE.length) { step = 0; setFresh("all"); hush(words.code, 5200); play("win" as "tick"); dispatchEvent(new Event("code")); } }, o);
    addEventListener("pointerdown", (e) => { if (!(e.target as Element).closest?.(".hud")) setOpen(false); }, o);
    const wheel = el.querySelector("span")!; let held = false; wheel.addEventListener("pointerdown", (e) => { held = true; wheel.setPointerCapture(e.pointerId); e.preventDefault(); }, { signal: off.signal }); wheel.addEventListener("pointermove", (e) => { if (held) scrollTo({ top: ((e.clientX - wheel.parentElement!.getBoundingClientRect().left) / (wheel.parentElement!.clientWidth || 1)) * most(), behavior: "instant" }); }, o); for (const n of ["pointerup", "pointercancel"] as const) wheel.addEventListener(n, () => { held = false; }, o);
    return () => { off.abort(); cancelAnimationFrame(raf); clearTimeout(t); };
  }, []);
  const done = medals.length === GAMES.length;
  return (
    <>
      <div ref={car} className="road" aria-hidden><div>{GAMES.map((g) => <i key={g} data-won={medals.includes(g) ? "" : undefined}><img src={asset(`/toys/medal-${g}${medals.includes(g) ? "" : "0"}.webp`)} alt="" width={84} height={84} /></i>)}<span><b><img src={asset("/toys/car-plain.webp")} alt="" width={73} height={124} draggable={false} /></b></span></div></div>
      <nav ref={box} className="hud" aria-label={words.hud.label} data-open={open || fresh ? "" : undefined} data-user={open ? "" : undefined} data-fresh={fresh || undefined} onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}>
        <p className="hud-note" role="status" data-up={up ? "" : undefined}>{note}</p>
        {gate && <button type="button" className="gate" data-sound="none" onClick={() => { setGate(false); document.getElementById("pocket")?.scrollIntoView(); ask("pocket", "level:6"); document.querySelector<HTMLElement>('[data-machine="pocket"]')?.focus({ preventScroll: true }); }}><small>{ending.done}</small>{ending.open}</button>}
        <button type="button" className="count" aria-expanded={open} onClick={() => setOpen(!open)}><span className="here">{here ? words.names[here as Medal] : "Medals"}</span><b>{medals.length}/10</b><span className="sr">{words.hud.open}</span></button>
        <ul>{GAMES.map((g, i) => (
          <li key={g} style={{ "--i": i } as React.CSSProperties}><a data-game={g} href={`${BASE}/play/#${g}`} aria-label={`${words.names[g]}, ${medals.includes(g) ? words.hud.won : words.hud.none}`} aria-current={here === g ? "true" : undefined} data-won={medals.includes(g) ? "" : undefined} data-fresh={fresh === g ? "" : undefined} onClick={() => setOpen(false)}>
            <img src={asset(`/toys/medal-${g}${medals.includes(g) ? "" : "0"}.webp`)} alt="" width={84} height={84} /><span className="tip" aria-hidden>{words.names[g]}</span></a></li>
        ))}{done && <li><button type="button" className="again" onClick={forget}>{words.hud.again}</button></li>}</ul>
        {loud && <button type="button" className="loud" data-sound="none" onClick={() => ask("beat", "stop")} aria-label={words.hud.stop}><i /><i /><i /></button>}
      </nav>
    </>
  );
}
