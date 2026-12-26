"use client";
import { useState } from "react";
import { play } from "tonette";
import { off, words } from "@/content/site";
import { asset } from "@/lib/asset";
import { info } from "@/lib/machines";
import { ask, useTell } from "./Machine";
export function Eject({ what, children }: { what: string; children: string }) { const [next, set] = useState(false); useTell("room", (s) => { if (s.startsWith("flat:")) set(s === "flat:next"); }); return <button type="button" className="key" data-next={next ? "" : undefined} data-sound="none" onClick={() => ask("room", what)}><img src={asset("/toys/room-key.webp")} alt="" width={290} height={82} draggable={false} /><span><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden><path d="M10 3 18 12H2zM2 14.5h16V18H2z" fill="currentColor" /></svg><em>{next ? words.next : children}</em></span></button>; }

/** The names round the big dial on the drum machine. The dial itself is in the picture, and turns when you press a name. */
export function Dial({ names }: { names: string[] }) {
  const all = [off.beat.stop, ...names], [at, set] = useState(0), I = info("beat"), way = [[-62, 18], [-90, -66], [-50, -74], [-12, -66], [-34, 18]];
  useTell("beat", (s) => { if (s.startsWith("dial:")) set(+s.slice(5)); });
  return <div className="dial" role="group" aria-label={off.beat.dial}>{all.map((n, i) => { const a = ((i - 2) * Math.PI) / 4, x = I.dial[0] + 76 * Math.sin(a), y = I.dial[1] + 76 * Math.cos(a); return <button key={n} type="button" className="stop" data-sound="none" aria-pressed={at === i} style={{ "--x": `${50 + (x / 1110) * 100}%`, "--y": `${50 - (y / 500) * 100}%`, "--dx": `${way[i][0]}%`, "--dy": `${way[i][1]}%` } as React.CSSProperties} onClick={() => { ask("beat", i ? n : "yours"); play("tick"); }}>{n[0].toUpperCase() + n.slice(1)}</button>; })}</div>;
}

/** The beat you made, packed into a link. */
export function Share() {
  const [done, set] = useState(false);
  useTell("beat", async (s) => { if (!s.startsWith("code:")) return; const u = new URL(location.href); u.search = `?beat=${s.slice(5)}`; u.hash = "beat"; try { await navigator.clipboard.writeText(u.href); set(true); play("yes" as "tick"); setTimeout(() => set(false), 2600); } catch {} });
  return <button type="button" className="chip" data-sound="none" data-done={done || undefined} onClick={() => ask("beat", "share")}><span role="status">{done ? off.beat.shared : off.beat.share}</span></button>;
}
