import { Fragment, type ReactNode } from "react";
import { units } from "@/content/site";
import { asset, BASE } from "@/lib/asset";

const one = (s: string, i: number): ReactNode => {
  if (s[0] === "*") return <b key={i}>{s.slice(1, -1)}</b>; if (s[0] !== "[") return <Fragment key={i}>{s}</Fragment>;
  const name = s.slice(1, -1), u = units.find((q) => q.name === name)!; return <a key={i} className="mini" href={`${BASE}/play/#${name}`} aria-label={`Go to ${u.place}`}><img src={asset(`/toys/mini-${name}.webp`)} alt="" height={44} /></a>;
};
const cut = (s: string) => s.split(/(\*[^*]+\*|\[\w+\])/).map(one);
/** Quiet words with loud facts: *this* is loud. [pinball] puts a small machine in the line, and pressing it takes you there. A word, its machine and the comma after it stay on one line. */
export function Rich({ children }: { children: string }) { return <>{children.split(/(\*[^*]+\* \[\w+\][.,]?)/).map((s, i) => (i % 2 ? <span key={i} className="keep">{cut(s)}</span> : <Fragment key={i}>{cut(s)}</Fragment>))}</>; }
