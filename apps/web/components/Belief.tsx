"use client";
import { useState } from "react";
import { beliefs } from "@/content/site";
import { ask, Machine, useTell } from "./Machine";

const TALL = { w: 640, h: 880 }, PIPS = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
/** The die flies across the page and the opinion lands with it. The six little faces keep the ones you've had, and open any of them. */
export function Belief() {
  const [n, set] = useState(4), [air, fly] = useState(false), [seen, see] = useState<number[]>([]), [call, bet] = useState(-1), [big, small] = beliefs.said[n];
  useTell("die", (s) => { if (s === "roll") fly(true); if (!s.startsWith("side:")) return; const i = +s.slice(5) - 1; fly(false); bet(-1); set(i); see((o) => (o.includes(i) ? o : [...o, i])); });
  const show = (i: number) => { set(i); bet(i); see((o) => (o.includes(i) ? o : [...o, i])); ask("die", `face:${i + 1}`); };
  return (
    <div className="belief">
      <Machine name="die" w={960} h={420} label={beliefs.label} hint={beliefs.hint} tall={TALL} unit=" called right"><blockquote aria-live="polite" data-air={air ? "" : undefined}><div key={n}><p>{big.split(" ").map((w, i) => <span key={i} style={{ "--i": i } as React.CSSProperties}>{w} </span>)}</p><footer>{small}</footer></div></blockquote></Machine>
      <ul className="faces">{PIPS.map((q, i) => <li key={i}><button type="button" data-sound="none" aria-label={`${beliefs.side} ${i + 1}`} aria-pressed={n === i} data-call={call === i ? "" : undefined} data-seen={seen.includes(i) ? "" : undefined} onClick={() => show(i)}>{Array.from({ length: 9 }, (_, c) => <i key={c} data-dot={q.includes(c) ? "" : undefined} />)}</button></li>)}</ul>
    </div>
  );
}
