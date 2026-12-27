"use client";
import { useEffect, useRef, useState } from "react";
import { chapters, nav } from "@/content/home";
import { asset, BASE } from "@/lib/asset";
import { GAMES } from "@/lib/save";

/** Eight keys along the bottom, one for each chapter. They come up once the handheld has gone by, and a small car drives to the chapter you're reading */
export function Keys() {
  const root = useRef<HTMLElement>(null), [now, set] = useState(-1), [out, show] = useState(false), [back, turn] = useState(false), [ready, load] = useState(false), was = useRef(-1);
  useEffect(() => { const to = location.hash.slice(1); if (GAMES.includes(to as never) && !document.getElementById(to)) location.replace(`${BASE}/play/${location.search}${location.hash}`); }, []); // the games used to be on this page, and people have links to them
  useEffect(() => {
    let raf = 0; const f = () => {
      raf = 0; if (scrollY > 40) load(true); let at = -1; chapters.forEach((c, i) => { if ((document.getElementById(c.id)?.getBoundingClientRect().top ?? 1e9) < innerHeight * 0.45) at = i; });
      show((document.querySelector(".centre")?.getBoundingClientRect().bottom ?? 0) < innerHeight * 0.62); if (at !== was.current) { turn(at < was.current); was.current = at; } set(at);
    }, soon = () => { if (!raf) raf = requestAnimationFrame(f); }; f(); addEventListener("scroll", soon, { passive: true }); addEventListener("resize", soon); return () => { cancelAnimationFrame(raf); removeEventListener("scroll", soon); removeEventListener("resize", soon); };
  }, []);
  return (
    <nav ref={root} className="keybar" aria-label={nav.keys} data-out={out ? "" : undefined} style={{ "--at": Math.max(0, now) } as React.CSSProperties}>
      {ready && <picture><source media="(max-width: 640px)" srcSet={asset("/toys/bar-slim.webp")} /><img className="case" src={asset("/toys/bar-wide.webp")} alt="" /></picture>}
      <ul>{chapters.map((c, i) => <li key={c.id}><a href={`#${c.id}`} aria-label={c.title} aria-current={now === i ? "true" : undefined}>{ready && <img src={asset(`/toys/key-${c.id}.webp`)} alt="" />}<span className="tip" aria-hidden>{c.title}</span></a></li>)}
        <li className="car" aria-hidden data-back={back ? "" : undefined}>{ready && <img src={asset("/toys/car-plain.webp")} alt="" />}</li></ul>
    </nav>
  );
}
