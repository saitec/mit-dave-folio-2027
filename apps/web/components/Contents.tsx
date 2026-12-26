"use client";
import { useEffect, useState } from "react";
import { chapters, partOf } from "@/content/site";
import { play } from "tonette";
import { asset } from "@/lib/asset";
import { ask } from "./Machine";
type Name = Parameters<typeof ask>[0];
/** The list beside a long page. It knows where you are, and so does the machine: a bumper lights, a lens talks, the arm points. */
export function Contents({ parts, name, slug }: { parts: { id: string; text: string }[]; name: Name; slug: string }) {
  const [now, set] = useState(-1), [open, show] = useState(false), [far, go] = useState(0), [pops, pop] = useState(0);
  useEffect(() => { const f = () => { let at = -1; const b = document.querySelector(".story")!.getBoundingClientRect(), line = innerHeight * 0.4 + Math.max(0, innerHeight * 0.55 - Math.max(0, b.bottom - innerHeight)); parts.forEach((p, i) => { if ((document.getElementById(p.id)?.getBoundingClientRect().top ?? 1e9) < line) at = i; }); set(at); go(b.bottom < 120 ? -1 : Math.min(1, Math.max(0, (60 - b.top) / (b.height - innerHeight)))); }; f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, [parts]);
  useEffect(() => {
    if (now < 0) return; const { text } = parts[now], far = now / (parts.length - 1), n = { pinball: chapters.find(([q]) => text.includes(q))?.[1] ?? -1, visor: text, arm: far, claw: Math.min(3, Math.floor((now / (parts.length - 3)) * 3 + 0.01)), room: Math.min(5, now) }[name as string] ?? now % 5;
    ask(name, `look:${n}${["pinball", "arm", "claw", "room"].includes(name) ? ":stay" : ""}`);
  }, [now, name, parts]);
  const pics = parts.map((q) => partOf(slug, q.text)), part = pics.slice(0, Math.max(0, now) + 1).findLast(Boolean) ?? pics.find(Boolean), shown = now >= 0 && far >= 0;
  const list = parts.map((q, i) => <li key={q.id}><a href={`#${q.id}`} aria-current={now === i ? "true" : undefined} data-read={i < now ? "" : undefined} onClick={() => show(false)}>{q.text}</a></li>);
  return (
    <>
      <nav aria-label="On this page"><ol>{list}</ol></nav>
      <nav className="bar" aria-label="On this page" data-shown={shown ? "" : undefined} data-open={open && shown ? "" : undefined} inert={!shown} onKeyDown={(e) => { if (e.key === "Escape") show(false); }}>
        <button type="button" className="bar-part" data-sound="none" aria-label="Press the part" onClick={() => { pop(pops + 1); play("bump" as "tick", { transpose: [0, 3, 5, 7, 10, 12][pops % 6] }); }}><img key={`${part}-${pops}`} src={asset(`/toys/${part}.webp`)} alt="" width={48} height={48} /></button>
        <button type="button" className="bar-name" aria-expanded={open} onClick={() => show(!open)}><span key={now}>{parts[Math.max(0, now)].text}</span><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden><path d="M3 7l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="3" /></svg></button>
        <i style={{ transform: `scaleX(${Math.max(0, far)})` }} /><div className="loot" aria-hidden>{pics.map((q, i) => q && <img key={i} src={asset(`/toys/${q}.webp`)} alt="" data-got={i <= now ? "" : undefined} style={{ left: `${(i / (parts.length - 1)) * 100}%` }} />)}</div>{open && shown && <ol>{list}</ol>}
      </nav>
    </>
  );
}
