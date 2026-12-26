"use client";
import { useEffect, useState } from "react";
import { chapters } from "@/content/site";
import { ask } from "./Machine";
type Name = Parameters<typeof ask>[0];
/** The list beside a long page. It knows where you are, and so does the machine: a bumper lights, a lens talks, the arm points. */
export function Contents({ parts, name }: { parts: { id: string; text: string }[]; name: Name }) {
  const [now, set] = useState(-1);
  useEffect(() => { const f = () => { let at = -1; parts.forEach((p, i) => { if ((document.getElementById(p.id)?.getBoundingClientRect().top ?? 1e9) < innerHeight * 0.4) at = i; }); set(at); }; f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, [parts]);
  useEffect(() => {
    if (now < 0) return; const { text } = parts[now], n = name === "pinball" ? chapters.find(([q]) => text.includes(q))?.[1] : name === "visor" ? text : name === "arm" ? now / (parts.length - 1) : now % 5;
    if (n !== undefined) ask(name, `look:${n}`);
  }, [now, name, parts]);
  return <nav aria-label="On this page"><ol>{parts.map((q, i) => <li key={q.id}><a href={`#${q.id}`} aria-current={now === i ? "true" : undefined}>{q.text}</a></li>)}</ol></nav>;
}
