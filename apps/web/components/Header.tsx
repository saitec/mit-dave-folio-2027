"use client";

import { flushSync } from "react-dom";
import { play, useMuted } from "tonette";
import { asset, BASE } from "@/lib/asset";
import { info, layers } from "@/lib/machines";
import { setTheme, useTheme } from "@/lib/theme";
import { intro, nav } from "@/content/home";
import { site, words } from "@/content/site";

/** The switch by the light: the same see-through plastic, moved by CSS. */
function Lights() {
  const dark = useTheme() === "dark", L = layers("toggle"), at = info("toggle").at as number[];
  const flip = (e: React.MouseEvent) => {
    const go = () => setTheme(dark ? "light" : "dark"); play("toggle", { transpose: dark ? 3 : 0 });
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return go();
    const b = e.currentTarget.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const root = document.documentElement; root.dataset.flip = ""; const turn = document.startViewTransition(() => flushSync(go)); turn.finished.finally(() => delete root.dataset.flip); turn.ready.then(() => document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 620, easing: "cubic-bezier(.3,0,.1,1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
  };
  const pic = (f: string, l: { w: number; h: number }, cls = "") => <img src={asset(`/toys/toggle-${f}.webp`)} alt="" draggable={false} className={cls} style={{ width: `calc(${l.w} * var(--u))`, height: `calc(${l.h} * var(--u))` }} />;
  return (
    <button type="button" className="lights" role="switch" aria-checked={!dark} aria-label={words.header.dark} data-sound="none" onClick={flip} style={{ "--x0": at[0], "--x1": at[1] } as React.CSSProperties}>
      {pic("body", L.body)}<span className="knob">{pic("knob", L.knob)}{pic("knob-glow", L.knob, "glow")}</span>
    </button>
  );
}
function Sound() {
  const [muted, setMuted] = useMuted();
  return <button type="button" className="hear" role="switch" aria-checked={!muted} aria-label={words.header.sound} onClick={() => setMuted(!muted)}><img src={asset(`/toys/medal-sound${muted ? "0" : ""}.webp`)} alt="" width={84} height={84} /></button>;
}
export function Header({ home }: { home?: boolean }) {
  return (
    <header className="top">
      {home ? <p className="name">{intro.city}</p> : <a className="name" href={`${BASE}/`}>{site.name}</a>}
      <div className="switches"><nav aria-label={words.header.nav}><a href={`${BASE}/play/`}>{nav.play}</a><a href={`${BASE}/work/`}>{nav.work}</a><a href={`${BASE}/about/`}>{nav.about}</a><a href={`${BASE}/#hi`}>{nav.hi}</a></nav><Sound /><Lights /></div>
    </header>
  );
}
