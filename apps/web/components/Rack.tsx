"use client";
import { useEffect, useState } from "react";
import { play } from "tonette";
import { hero } from "@/content/site";
import { asset } from "@/lib/asset";
import { GAMES, useMedals } from "@/lib/save";
import { ask, useTell } from "./Machine";

/** Six cartridges, which are also the career in one line. The seventh opens when all ten medals are in. */
export function Rack() {
  const [now, set] = useState(-1), [got, add] = useState<number[]>([]), [code, crack] = useState(false), open = useMedals().length === GAMES.length || code;
  useTell("pocket", (s) => { const i = +s.slice(5); if (s.startsWith("zone:")) set(i); if (s.startsWith("part:")) add((o) => [...o, i]); });
  useEffect(() => { const f = () => crack(true); addEventListener("code", f); return () => removeEventListener("code", f); }, []);
  const load = (i: number) => { ask("pocket", `level:${i}`); play("snap" as "tick"); const m = document.querySelector<HTMLElement>('[data-machine="pocket"]'); m?.focus({ preventScroll: true }); if (m && m.getBoundingClientRect().top < 0) m.scrollIntoView({ block: "center" }); };
  const cart = (i: number, name: string, when: string, pic: number, extra = {}) => (
    <li key={name}><button type="button" className="cart" data-in={now === i || (i === 6 && now > 5) ? "" : undefined} data-got={got.includes(i) ? "" : undefined} data-sound="none" onClick={() => load(i)} {...extra}>
      <img src={asset(`/toys/cart-${pic}.webp`)} alt="" width={186} height={196} /><img src={asset(`/toys/cart-${pic}-glow.webp`)} alt="" width={186} height={196} className="glow" loading="lazy" /><span className="print"><b>{name}</b><small>{when}</small></span></button></li>
  );
  return <div className="rack"><p>{hero.rack}</p><ul>{hero.carts.map(([name, when], i) => cart(i, name, when, i))}{cart(6, open ? "Age five" : "?", open ? "New" : "Locked", 2, { disabled: !open, "aria-label": open ? hero.seventh : `${hero.seventh}. ${hero.locked}`, title: open ? hero.open : hero.locked, "data-seventh": open ? "open" : "shut" })}</ul></div>;
}
