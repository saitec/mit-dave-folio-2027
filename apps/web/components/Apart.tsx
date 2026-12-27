"use client";
import { useEffect, useRef, useState } from "react";
import { apart } from "@/content/site";
import { asset } from "@/lib/asset";
import { info, layers } from "@/lib/machines";
import { useCalm } from "@/lib/theme";

type Sheet = [part: string, pic: string, x: number, y: number];
const P = info("pocket"), SHEETS: Sheet[] = [["shell", "apart-shell", 0, 0], ["power", "apart-power", 0, 0], ["board", "apart-board", 0, 0], ["screen", "apart-screen", 0, 0], ["wells", "apart-wells", 0, 0], ["pads", "pocket-pad", P.pad[0], P.pad[1]], ["pads", "pocket-a", P.a[0], P.a[1]], ["pads", "pocket-b", P.b[0], P.b[1]]];
const LEVEL: Record<string, number> = { shell: 0, power: 1, board: 2, screen: 3, wells: 4, pads: 5 };
const size = (pic: string) => { const [t, l] = pic.split("-"); return layers(t)[l]; };

/** Six sheets of the handheld. `o` says how far apart, or the page around it does */
export const Deck = ({ o, pick: on = -1 }: { o?: number; pick?: number }) => <div className="deck" aria-hidden data-pick={on >= 0 ? "" : undefined} style={o === undefined ? undefined : ({ "--o": o } as React.CSSProperties)}><div>{SHEETS.map(([part, pic, x, y]) => { const l = size(pic); return <span key={pic} data-on={on >= 0 && apart.parts[on][0] === part ? "" : undefined} style={{ "--z": LEVEL[part], "--x": x, "--y": -y, "--w": l.w, "--h": l.h } as React.CSSProperties}><img src={asset(`/toys/${pic}.webp`)} alt="" loading="lazy" />{l.glow && <img src={asset(`/toys/${pic}-glow.webp`)} alt="" loading="lazy" className="glow" />}{part === "screen" && <b>It works<br />anyway</b>}</span>; })}</div></div>;

/** The handheld, pulled apart by scrolling. Six sheets, held apart in real 3D. */
export function Apart() {
  const root = useRef<HTMLElement>(null), calm = useCalm(), [now, light] = useState(-1), [pick, choose] = useState(-1), on = pick >= 0 ? pick : now;
  useEffect(() => {
    const e = root.current!; if (calm) { e.style.setProperty("--o", "1"); light(-1); return; } let raf = 0;
    const move = () => { raf = 0; const b = e.getBoundingClientRect(), u = Math.min(1, Math.max(0, -b.top / Math.max(1, b.height - innerHeight))), o = Math.min(1, u * 3.2); const shut = u > 0.9; e.toggleAttribute("data-shut", shut); e.style.setProperty("--o", shut ? "0" : (o * o * (3 - 2 * o)).toFixed(4)); e.style.setProperty("--u", u.toFixed(4)); light(u < 0.3 || shut ? -1 : Math.min(5, Math.floor((u - 0.3) / 0.1))); };
    const soon = () => { if (!raf) raf = requestAnimationFrame(move); }; move(); addEventListener("scroll", soon, { passive: true }); addEventListener("resize", soon); return () => { removeEventListener("scroll", soon); removeEventListener("resize", soon); cancelAnimationFrame(raf); };
  }, [calm]);
  return (
    <section ref={root} id="apart" className="apart" data-calm={calm ? "" : undefined}>
      <div className="apart-in">
        <div className="apart-words"><h2>{apart.title}</h2><p>{apart.text}</p>
          <ol>{apart.parts.map(([id, name, joke], i) => <li key={id} data-on={on === i ? "" : undefined} onPointerEnter={() => choose(i)} onPointerLeave={() => choose(-1)}><b>{name}</b><span>{joke}</span></li>)}</ol></div>
        <Deck pick={on} />
      </div>
    </section>
  );
}
