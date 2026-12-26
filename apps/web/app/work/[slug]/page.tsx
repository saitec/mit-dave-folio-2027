import type { Metadata } from "next";
import { Eject } from "@/components/Ask";
import { Contents } from "@/components/Contents";
import { Dock } from "@/components/Dock";
import { Machine } from "@/components/Machine";
import { Shell } from "@/components/Shell";
import { order, units } from "@/content/site";
import { BASE } from "@/lib/asset";
import { page, type Slug } from "@/lib/pages";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => order.map((slug) => ({ slug }));
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => { const { slug } = await params, u = units.find((q) => q.slug === slug)!; return { title: page(slug as Slug).title, description: u.said }; };

export default async function Story({ params }: Props) {
  const { slug } = await params, p = page(slug as Slug), u = units.find((q) => q.slug === slug)!, next = units.find((q) => q.slug === order[(order.indexOf(slug as "shopos") + 1) % order.length])!;
  return (
    <Shell>
      <header className="head" data-shape={u.w > u.h * 1.4 ? "wide" : "tall"}>
        <div><p className="who"><b>{u.place}</b><span>{u.when}</span><span>{u.role}</span></p><h1>{p.title}</h1>{p.links.length > 0 && <p className="chips">{p.links.map((l) => <a key={l.href} className="chip" href={l.href} target="_blank" rel="noreferrer">{l.text}</a>)}</p>}</div>
        <Dock><Machine name={u.name} w={u.w} h={u.h} label={u.label} hint={u.hint} unit={u.unit} share={`m-${u.slug}`} eager>{u.buttons?.map(([t, w]) => <Eject key={w} what={w}>{t}</Eject>)}</Machine></Dock>
      </header>
      <div className="story"><Contents parts={p.parts} name={u.name} slug={u.slug} /><article className="prose" dangerouslySetInnerHTML={{ __html: p.html }} /></div>
      <a className="next" href={`${BASE}/work/${next.slug}/`}><small>Next</small><b>{page(next.slug as Slug).title}</b></a>
    </Shell>
  );
}
