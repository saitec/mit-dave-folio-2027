"use client";
import { useState } from "react";
import { play } from "tonette";
import { ending, hello, site, words } from "@/content/site";
import { asset, BASE } from "@/lib/asset";
import { GAMES, useMedals, useTops } from "@/lib/save";
import { ask, Machine, useTell } from "./Machine";

export function Hello() {
  const [line, say] = useState(hello.text), [out, print] = useState(0);
  useTell("hello", async (s) => { if (s !== "copy") return; print((n) => n + 1); try { await navigator.clipboard.writeText(site.email); say(hello.copied); setTimeout(() => play("yes" as "tick"), 160); } catch { say(hello.failed); } });
  return (
    <section id="hi" className="hello">
      <h2 key={out} data-hit={out ? "" : undefined} aria-label={hello.title}>{[...hello.title].map((c, i) => <span key={i} aria-hidden style={{ "--i": i } as React.CSSProperties}>{c === " " ? "\u00a0" : c}</span>)}</h2>
      <Machine name="hello" w={440} h={440} label={hello.label} hint={hello.hint} />
      <div className="reach"><p className="strip" key={out} data-out={out ? "" : undefined}>{[...site.email].map((c, i) => <span key={i} style={{ "--i": i } as React.CSSProperties}>{c}</span>)}</p><p role="status">{line}</p><ul className="links">{hello.links.map(([t, h]) => <li key={t}><a className="chip" href={h} {...(h.startsWith("http") && { target: "_blank", rel: "noreferrer" })}>{t}</a></li>)}</ul></div>
    </section>
  );
}

/** The ten medals, at the end of the games */
export function Cabinet() {
  const won = useMedals(), tops = useTops(), all = won.length === GAMES.length, seventh = () => { document.getElementById("pocket")?.scrollIntoView(); ask("pocket", "level:6"); };
  return (
    <section className="medals">
      <div className="cabinet" data-all={all ? "" : undefined}>
        <p>{all ? ending.done : `${GAMES.length - won.length} ${ending.left}`}</p>
        <ul>{GAMES.map((g, i) => <li key={g} style={{ "--i": i } as React.CSSProperties} data-won={won.includes(g) ? "" : undefined}><a href={`${BASE}/play/#${g}`}><img src={asset(`/toys/medal-${g}${won.includes(g) ? "" : "0"}.webp`)} alt="" width={84} height={84} loading="lazy" /><b>{words.names[g]}</b><small>{tops[g] !== undefined ? tops[g]!.toLocaleString("en") : won.includes(g) ? words.hud.won.replace("medal ", "") : "\u00a0"}</small></a></li>)}</ul>
        {all && <button type="button" className="chip" onClick={seventh}>{ending.open}</button>}
      </div>
    </section>
  );
}
