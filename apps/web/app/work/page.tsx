import type { Metadata } from "next";
import { Shell } from "@/components/Shell";
import { units } from "@/content/site";
import { asset, BASE } from "@/lib/asset";
import { page, type Slug } from "@/lib/pages";

export const metadata: Metadata = { title: "Work", description: "Projects across AI systems, products, and new interaction models." };
/** One number each, all from Mit's own pages */
const NUM: Record<string, [string, string]> = { pinball: ["11M", "Sentient Chat users"], claw: ["$20M", "seed round"], visor: ["1.2 s", "for the whole loop, at most"], room: ["40%", "higher engagement"], specs: ["None", "servers"] };
export default function Work() {
  return (
    <Shell>
      <header className="head"><h1>Work</h1><p>Most of my work sits where engineering, product, and behavior meet - systems that need to perform in the real world, not just in demos.</p></header>
      <ul className="shelf">{units.map((u) => <li key={u.slug}><a href={`${BASE}/work/${u.slug}/`}><img src={asset(`/toys/${u.name}.webp`)} alt="" loading="lazy" width={u.w} height={u.h} style={{ viewTransitionName: `m-${u.slug}` }} /><span className="year">{u.when}</span><span><b>{page(u.slug as Slug).title}</b><small>{u.place}</small></span><span className="num">{NUM[u.name][0]}<small>{NUM[u.name][1]}</small></span></a></li>)}</ul>
    </Shell>
  );
}
