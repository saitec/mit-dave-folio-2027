import type { Metadata } from "next";
import { Contents } from "@/components/Contents";
import { Dock } from "@/components/Dock";
import { Machine } from "@/components/Machine";
import { Shell } from "@/components/Shell";
import { off, sheet } from "@/content/site";
import { page } from "@/lib/pages";

export const metadata: Metadata = { title: "About", description: "An engineering leader working at the intersection of AI, spatial computing, and human-centered design." };
export default function About() {
  const p = page("about");
  return (
    <Shell>
      <header className="head" data-shape="wide"><div><h1>About Mit</h1><dl className="short">{sheet.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></div><Dock><Machine name="arm" w={900} h={700} label={off.arm.label} hint={off.arm.hint} eager /></Dock></header>
      <div className="story"><Contents parts={p.parts} name="arm" slug="about" /><article className="prose" dangerouslySetInnerHTML={{ __html: p.html }} /></div>
    </Shell>
  );
}
