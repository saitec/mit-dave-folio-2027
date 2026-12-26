"use client";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { units } from "@/content/site";
import { ask, useTell } from "./Machine";

/** What each machine knows about Mit. All of it can be read before anybody plays. Playing lights it up. */
type Name = (typeof units)[number]["name"];
const factsOf = (name: Name) => units.find((u) => u.name === name)!.facts;
function useFacts(name: Name) {
  const [on, set] = useState<number[]>([]), [last, hit] = useState({ i: -1, n: 0 });
  useTell(name, (s) => { if (s === "reset") { set([]); hit({ i: -1, n: 0 }); } if (s.startsWith("fact:")) { const i = +s.slice(5); set((o) => (o.includes(i) ? o : [...o, i])); hit((o) => ({ i, n: o.n + 1 })); } });
  return { on, last, light: (i: number) => (on.includes(i) ? "" : undefined) };
}
/** Digits on reels, like an old score counter. It rests on the real number. */
function Reel({ text, spin }: { text: string; spin: number }) {
  return <span className="reel" key={spin} data-spin={spin ? "" : undefined}><span className="sr">{text}</span><span aria-hidden>{[...text].map((c, i) => (/\d/.test(c) ? <span key={i} className="wheel" data-one={!i && c === "1" ? "" : undefined} style={{ "--d": c, "--i": i } as React.CSSProperties}><b>{c}</b><span>{"0123456789".split("").map((d) => <i key={d}>{d}</i>)}</span></span> : <span key={i}>{c}</span>))}</span></span>;
}

const FIXED = ["Flippers a little longer", "Flippers longer again", "A new peg in the gap"];
export function Scoreboard() {
  const { on, last, light } = useFacts("pinball"), [v, set] = useState(1);
  useTell("pinball", (s) => { if (s.startsWith("version:")) set(Math.min(4, +s.slice(8))); });
  return (
    <>
      <ul className="board">{factsOf("pinball").map(([name, big, rest], i) => <li key={name} data-on={light(i)} data-c={i} onPointerEnter={(e) => e.pointerType === "mouse" && ask("pinball", `look:${i}`)}><span className="lamp" key={last.i === i ? last.n : 0} data-hit={last.i === i ? "" : undefined} aria-hidden /><b><Reel text={big} spin={on.includes(i) && last.i === i ? last.n : 0} /></b><span><strong>{name}</strong> {rest}</span></li>)}</ul>
      <ol className="fixes" aria-label="What the table fixed">{FIXED.map((f, i) => <li key={f} data-on={v > i + 1 ? "" : undefined}><b>v{i + 2}</b> {f}</li>)}</ol>
    </>
  );
}

export function Slip() {
  const { on, light } = useFacts("claw"), [bad, say] = useState<{ pic: string; n: number }>({ pic: "", n: 0 });
  useTell("claw", (s) => { if (s.startsWith("wrong:")) say((o) => ({ pic: s.slice(6), n: o.n + 1 })); if (s.startsWith("right:")) say((o) => ({ ...o, pic: "" })); });
  return (
    <div className="slip" data-torn={on.includes(3) ? "" : undefined}>
      <p className="slip-top"><b>ShopOS</b><span>Packing slip</span></p>
      <dl>{factsOf("claw").map(([a, b, c], i) => <div key={a} data-on={light(i)} className={c ? "total" : undefined}><dt>{a}</dt><dd>{b}{c && <small>{c}</small>}</dd><span className="stamp" aria-hidden>exact</span></div>)}</dl>
      <p className="nope" key={bad.n} data-on={bad.pic ? "" : undefined} aria-hidden>{bad.pic && <img src={asset(`/toys/claw-${bad.pic}.webp`)} alt="" width={90} height={70} />}<s>Almost right</s></p>
    </div>
  );
}

const STEPS = ["Speech", "Text", "LLM", "Voice and face"], COACH = 1200, REST = "Time left to think";
export function Race() {
  const bar = useRef<HTMLSpanElement>(null), [tries, set] = useState<number[]>([]), [now, go] = useState(false), [took, add] = useState<number[]>([]);
  useTell("visor", (s) => {
    const e = bar.current!; if (s === "reset" || s === "again") { set([]); add([]); go(false); e.getAnimations().forEach((a) => a.cancel()); }
    if (s === "go") { go(true); e.getAnimations().forEach((a) => a.cancel()); e.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: COACH, fill: "forwards" }); }
    if (s.startsWith("took:")) { const [, i, ms] = s.split(":").map(Number); add((o) => [...o.slice(0, i), ms]); }
    if (s.startsWith("stop:")) { const ms = +s.slice(5); go(false); e.getAnimations().forEach((a) => a.cancel()); e.animate([{ transform: `scaleX(${Math.min(1, ms / COACH)})` }], { duration: 1, fill: "forwards" }); set((o) => [...o, ms]); }
  });
  return (
    <div className="race-wrap">
      <div className="race" data-act={took.length ? "" : undefined} data-now={now ? "" : undefined} data-tries={tries.length ? "" : undefined}><span className="run" ref={bar} />{STEPS.map((q, i) => <span key={q} className="step" style={{ "--i": i } as React.CSSProperties}>{q}</span>)}{took.map((ms, i) => <b key={`t${i}`} className="took" style={{ left: `${(took.slice(0, i).reduce((a, b) => a + b, 0) / COACH) * 100}%`, width: `${(ms / COACH) * 100}%`, "--i": i } as React.CSSProperties}><i>{STEPS[i]}</i>{ms}</b>)}{took.length === 4 && <span className="rest" style={{ left: `${(took.reduce((a, b) => a + b, 0) / COACH) * 100}%` }}>{REST}</span>}{tries.map((ms, i) => <b key={i} className="try" data-far={ms > COACH * 0.8 ? "" : undefined} style={{ left: `${Math.min(100, (ms / COACH) * 100)}%`, "--i": i } as React.CSSProperties}>{ms}</b>)}</div>
      <p className="race-ends"><span>0</span><span>You, pressing a button</span><span>The coach, four steps: 1200 ms</span></p>
    </div>
  );
}
export function Four() { const { light } = useFacts("visor"); return <dl className="four">{factsOf("visor").map(([a, b, c], i) => <div key={a} data-on={light(i)}><dt>{a}</dt><dd><b>{b}</b>{c}</dd></div>)}</dl>; }

const BARS: Record<string, [number, number]> = { Returns: [1, -1], Engagement: [4, 1], Sales: [3, 1] };
export function Tags({ side }: { side: 0 | 1 }) {
  const { light, last } = useFacts("room"), all = factsOf("room"), mine = side ? [2, 3, 4] : [0, 1]; const pics = ["shelf", "washer", "fridge", "table", "sofa"];
  return <ul className="tags" data-side={side}>{mine.map((i) => { const [a, b, c] = all[i], bar = BARS[a]; return (
    <li key={a} data-i={i} data-on={light(i)} data-way={bar?.[1]} data-hit={last.i === i ? "" : undefined} onPointerEnter={(e) => e.pointerType === "mouse" && ask("room", `look:${i}`)} onPointerLeave={() => ask("room", "look:-1")}>
      <img src={asset(`/toys/room-${pics[i]}.webp`)} alt="" width={120} height={80} loading="lazy" /><span className="tag-a">{a}</span><b>{b}</b><span>{c}</span>{bar && <span className="squares" data-down={bar[1] < 0 ? "" : undefined} aria-hidden>{Array.from({ length: bar[0] }, (_, k) => <i key={k} style={{ "--i": k } as React.CSSProperties} />)}</span>}
    </li>); })}</ul>;
}

const words = (home: Element, i: number) => { const r = document.createRange(); r.selectNodeContents(home.querySelector(`.tags [data-i="${i}"] b`)!); return r.getBoundingClientRect(); }, innerRight = (h: Element, i: number) => words(h, i).right, innerTop = (h: Element, i: number) => { const b = words(h, i); return b.top + b.height / 2; };
/** A thread from a piece of furniture to what it stands for, for as long as it takes to read it. */
export function Thread() {
  const svg = useRef<SVGSVGElement>(null), [d, set] = useState({ path: "", x: 0, y: 0, n: 0 });
  useTell("room", (s) => {
    if (!s.startsWith("at:")) return; const [, i, x, y] = s.split(":").map(Number), home = svg.current!.parentElement!, tag = home.querySelector(`.tags [data-i="${i}"]`)?.getBoundingClientRect(), box = home.querySelector(".stage")!.getBoundingClientRect(), o = home.getBoundingClientRect(); if (!tag || innerWidth <= 1100) return;
    const k = box.width / 760, px = box.left + box.width / 2 + x * k - o.left, py = box.top + box.height / 2 - y * k - o.top, left = i < 2, tx = (left ? innerRight(home, i) + 12 : tag.left) - o.left, ty = (left ? innerTop(home, i) : tag.top + 46) - o.top, mid = left ? box.left + 26 - o.left : box.right - 26 - o.left; set((q) => ({ path: `M${tx} ${ty}H${mid}V${py}H${px}`, x: px, y: py, n: q.n + 1 }));
  });
  return <svg ref={svg} className="thread" aria-hidden>{d.path && <g key={d.n}><path d={d.path} pathLength={1} /><circle cx={d.x} cy={d.y} r={7} /></g>}</svg>;
}

export function Talk() {
  const { light } = useFacts("specs"), [who, set] = useState({ i: -1, n: 0 }); useEffect(() => { if (who.i < 0) return; const t = setTimeout(() => set((o) => ({ ...o, i: -1 })), 430); return () => clearTimeout(t); }, [who]);
  useTell("specs", (s) => { if (s.startsWith("talk:")) set((o) => ({ i: +s.slice(5), n: o.n + 1 })); });
  return <ul className="talk">{factsOf("specs").map(([a, b, c], i) => <li key={a} data-side={i % 2} data-none={b === "None" ? "" : undefined} data-on={light(i)} data-talk={who.i === i % 2 ? "" : undefined}><span className="wave" aria-hidden>{[0, 1, 2, 3, 4].map((q) => <i key={q} style={{ "--i": q } as React.CSSProperties} />)}</span><p><span>{a}</span>{c ? <a href={c} target="_blank" rel="noreferrer">{b}</a> : <b>{b}</b>}</p></li>)}</ul>;
}
