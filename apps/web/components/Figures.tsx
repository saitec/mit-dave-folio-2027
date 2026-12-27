"use client";
import { useEffect, useRef, useState } from "react";
import { play } from "tonette";
import { beliefs, apart } from "@/content/site";
import { answer, chapters, orders, slide, talkers } from "@/content/home";
import { asset } from "@/lib/asset";
import { layers } from "@/lib/machines";
import { useCalm } from "@/lib/theme";
import { Chapter } from "./Chapter";
import { Deck } from "./Apart";
import { Far } from "./Far";

/** A steel rail in a plastic case, with a bead on it. `at` goes from 0 to 1 */
const Rail = ({ at, children }: { at: number; children?: React.ReactNode }) => <div className="rail" style={{ "--v": at } as React.CSSProperties}><Far><img src={asset("/toys/rail-body.webp")} alt="" /><img src={asset("/toys/rail-bead.webp")} alt="" className="bead" /></Far>{children}</div>;

/** The handheld comes apart as you slide. It shows you once by itself */
export function Pull() {
  const root = useRef<HTMLDivElement>(null), [v, set] = useState(0), touched = useRef(false), calm = useCalm();
  useEffect(() => {
    if (calm) return; const t: number[] = [];
    const eye = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; eye.disconnect(); for (const [ms, to] of [[500, 1], [2600, 0.62]]) t.push(window.setTimeout(() => { if (!touched.current) set(to); }, ms)); }, { threshold: 0.6 }); eye.observe(root.current!);
    return () => { eye.disconnect(); t.forEach(clearTimeout); };
  }, [calm]);
  return <div ref={root} className="pull"><div className="deck-room"><Far><Deck o={v} /></Far></div><Rail at={v}><input type="range" min={0} max={100} value={Math.round(v * 100)} aria-label={slide} aria-valuetext={`${Math.round(v * 100)}%, ${apart.parts.length} layers`} onPointerDown={() => { touched.current = true; root.current!.dataset.held = ""; }} onPointerUp={() => { delete root.current!.dataset.held; }} onKeyDown={() => { touched.current = true; }} onChange={(e) => { touched.current = true; const to = +e.target.value / 100; if ((to === 0 || to === 1) && to !== v) play("snap" as "tick"); set(to); }} /></Rail></div>;
}

/** One order, five things that look alike */
export function Order() {
  const [want, next] = useState(2), [line, say] = useState(orders.start), [hit, mark] = useState<[number, boolean] | null>(null), t = useRef(0); useEffect(() => () => clearTimeout(t.current), []);
  const pick = (i: number) => { const ok = i === want; play((ok ? "yes" : "no") as "tick"); mark([i, ok]); say(ok ? orders.right : orders.wrong); clearTimeout(t.current); t.current = window.setTimeout(() => { mark(null); if (ok) next((w) => [2, 0, 3, 4, 1][([2, 0, 3, 4, 1].indexOf(w) + 1) % 5]); }, ok ? 900 : 500); };
  return (
    <div className="order"><p className="slipline">{orders.ask} <b>{orders.things[want][1]}</b></p>
      <ul>{orders.things.map(([pic, name], i) => { const { w, h } = layers("claw")[pic]; return <li key={pic}><button type="button" aria-label={name} data-sound="none" data-hit={hit?.[0] === i ? (hit[1] ? "yes" : "no") : undefined} onClick={() => pick(i)}><Far><img src={asset(`/toys/claw-${pic}.webp`)} alt="" width={w} height={h} /></Far></button></li>; })}</ul>
      <p className="tell" role="status">{line}</p></div>
  );
}

/** Under 1.2 seconds it's a conversation. The bead takes 2.4 to cross */
export function Answer() {
  const [ms, set] = useState(0), [on, run] = useState(false), t0 = useRef(0), raf = useRef(0); useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const stop = () => { cancelAnimationFrame(raf.current); const took = Math.min(2400, performance.now() - t0.current); set(took); run(false); play((took <= 1200 ? "yes" : "no") as "tick"); };
  const go = () => { t0.current = performance.now(); run(true); play("go" as "tick"); const f = () => { const q = performance.now() - t0.current; if (q >= 2400) return stop(); set(q); raf.current = requestAnimationFrame(f); }; f(); };
  const said = on ? answer.run : !ms ? answer.idle : ms <= 1200 ? answer.good : answer.slow;
  return <div className="answer"><p className="clock" data-late={ms > 1200 ? "" : undefined}>{(ms / 1000).toFixed(2)}<small>{answer.unit}</small></p><Rail at={ms / 2400}><span className="edge">{answer.edge}</span></Rail><button type="button" className="chip" data-sound="none" onPointerDown={(e) => { if (!e.button) { e.currentTarget.dataset.p = ""; (on ? stop : go)(); } }} onClick={(e) => { if (!("p" in e.currentTarget.dataset)) (on ? stop : go)(); delete e.currentTarget.dataset.p; }}>{on ? answer.stop : answer.start}</button><p className="tell" role="status">{said}</p></div>;
}

/** Four voices, one pair of glasses */
export function Talk() {
  const [n, set] = useState(0), t = talkers[n];
  return <div className="talkers"><ul>{talkers.map((q, i) => <li key={q.name}><button type="button" data-sound="none" aria-pressed={n === i} onClick={() => { set(i); play("voice" as "tick", { transpose: [0, 4, 7, -5][i] }); }}><img src={asset(`/toys/pill-${q.colour}.webp`)} alt="" loading="lazy" /><span>{q.name}</span></button></li>)}</ul><blockquote key={n} aria-live="polite"><span className="bars" aria-hidden>{[0, 1, 2, 3, 4, 5, 6].map((i) => <i key={i} style={{ "--i": i } as React.CSSProperties} />)}</span><p>{t.said}</p></blockquote></div>;
}

/** The die is the icon here. Throw it, or open a side yourself */
export function Opinions({ n: no }: { n: number }) {
  const c = chapters.find((q) => q.id === "opinions")!, [n, set] = useState(4), [air, fly] = useState(-1), t = useRef<number[]>([]), left = useRef<number[]>([]), calm = useCalm(); useEffect(() => () => t.current.forEach(clearTimeout), []);
  const roll = () => {
    if (air >= 0) return; if (!left.current.length) left.current = [0, 1, 2, 3, 4, 5].filter((i) => i !== n).sort(() => Math.random() - 0.5); const to = left.current.pop()!; play("roll" as "tick"); if (calm) return set(to);
    t.current = [0, 1, 2, 3, 4, 5, 6].map((i) => window.setTimeout(() => fly(i % 6), i * 85)); t.current.push(window.setTimeout(() => { fly(-1); set(to); play("land" as "tick"); }, 640));
  };
  const file = air >= 0 ? `t${air}` : `f${n + 1}`, [big, small] = beliefs.said[n];
  return (
    <Chapter c={c} n={no} icon={<button type="button" className="die" data-sound="none" aria-label={beliefs.label} data-air={air >= 0 ? "" : undefined} onClick={roll}><img src={asset(`/toys/die-${file}.webp`)} alt="" width={360} height={360} loading="lazy" /></button>} words={<blockquote className="belief-now" key={n} aria-live="polite"><p>{big}</p><footer>{small}</footer></blockquote>}>
      <ol className="rows pick">{beliefs.said.map(([q], i) => <li key={q}><button type="button" data-sound="none" aria-pressed={n === i} onClick={() => { set(i); play("tick" as "tick"); }}><i aria-hidden>{i + 1}</i><span>{q}</span></button></li>)}</ol>
    </Chapter>
  );
}
