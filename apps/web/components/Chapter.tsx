import type { ReactNode } from "react";
import type { Chapter as Words, Row } from "@/content/home";
import { BASE } from "@/lib/asset";

/** A list with a hairline under every line. The last one is the one that counts */
export const Rows = ({ rows, total }: { rows: Row[]; total?: Row }) => <ol className="rows">{[...rows, ...(total ? [total] : [])].map(([a, b], i) => <li key={i} data-total={total && i === rows.length ? "" : undefined}><i aria-hidden>{i + 1}</i><span>{a}</span>{b && <b>{b}</b>}</li>)}</ol>;

/** One chapter: its number, title and thing on the left, Mit's words in the middle, something to try on the right */
export function Chapter({ c, n, icon, words, children }: { c: Words; n: number; icon: ReactNode; words?: ReactNode; children: ReactNode }) {
  return (
    <section className="chapter" id={c.id} aria-labelledby={`${c.id}-title`}>
      <header><p className="no" aria-hidden>{n}</p><h2 id={`${c.id}-title`}>{c.title}</h2><p className="note">{c.note}</p><div className="thing">{icon}</div></header>
      <div className="words">{words ?? <>{c.said.map((q) => <p key={q}>{q}</p>)}{c.more && <p><a className="more" href={`${BASE}${c.more[1]}`}>{c.more[0]}</a></p>}</>}</div>
      <div className="fig"><h3>{c.figure}</h3>{children}{c.rows.length > 0 && <Rows rows={c.rows} total={c.total} />}</div>
    </section>
  );
}
