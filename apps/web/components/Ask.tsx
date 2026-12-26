"use client";
import { useState } from "react";
import { play } from "tonette";
import { off, words } from "@/content/site";
import { asset } from "@/lib/asset";
import { ask, useTell } from "./Machine";
export function Eject({ what, children }: { what: string; children: string }) { const [next, set] = useState(false); useTell("room", (s) => { if (s.startsWith("flat:")) set(s === "flat:next"); }); return <button type="button" className="eject" data-next={next ? "" : undefined} data-sound="none" onClick={() => ask("room", what)}><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden><path d="M10 3 18 12H2zM2 14.5h16V18H2z" fill="currentColor" /></svg>{next ? words.next : children}</button>; }

/** A knob with five stops. Press a name, or turn it one further. */
export function Dial({ names }: { names: string[] }) {
  const all = [off.beat.stop, ...names], [at, set] = useState(0), go = (i: number) => { const n = i % all.length; set(n); ask("beat", n ? all[n] : "stop"); play("tick"); };
  useTell("beat", (s) => { if (s === "off") set(0); });
  return (
    <div className="dial" role="group" aria-label={off.beat.dial} style={{ "--at": at } as React.CSSProperties}>
      <button type="button" className="turn" data-sound="none" aria-label={`${off.beat.dial}: ${all[at]}`} onClick={() => go(at + 1)}><img src={asset("/toys/beat-knob0.webp")} alt="" width={68} height={68} draggable={false} /></button>
      {all.map((n, i) => <button key={n} type="button" className="stop" data-sound="none" aria-pressed={at === i} style={{ "--i": i } as React.CSSProperties} onClick={() => go(i)}>{n[0].toUpperCase() + n.slice(1)}</button>)}
    </div>
  );
}

/** The beat you made, packed into a link. */
export function Share() {
  const [done, set] = useState(false);
  useTell("beat", async (s) => { if (!s.startsWith("code:")) return; const u = new URL(location.href); u.search = `?beat=${s.slice(5)}`; u.hash = "beat"; try { await navigator.clipboard.writeText(u.href); set(true); play("yes" as "tick"); setTimeout(() => set(false), 2600); } catch {} });
  return <button type="button" className="chip" data-sound="none" data-done={done || undefined} onClick={() => ask("beat", "share")}><span role="status">{done ? off.beat.shared : off.beat.share}</span></button>;
}
