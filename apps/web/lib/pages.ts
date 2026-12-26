import old from "@/content/old.json";
import { BASE } from "./asset";

/** Mit's own case studies, word for word, as clean HTML. Here they get headings you can link to, and links that work from a folder. */
export type Slug = keyof typeof old;
const slug = (s: string) => s.replace(/<[^>]+>|&[^;]+;/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export function page(name: Slug) {
  const { title, links, body } = old[name]; const parts: { id: string; text: string }[] = [];
  const html = body.replace(/<h1>.*?<\/h1>/, "").replace(/<h2[^>]*>(.*?)<\/h2>/g, (_, t: string) => { const id = slug(t); parts.push({ id, text: t.replace(/&#x27;|&#39;/g, "’").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/<[^>]+>/g, "") }); return `<h2 id="${id}">${t}</h2>`; })
    .replace(/href="\/(work\/[a-z]+|work|about)"/g, (_, p: string) => `href="${BASE}/${p}/"`).replace(/href="(https?:[^"]+)"/g, 'href="$1" target="_blank" rel="noreferrer"').replace(/(\d)(participants)/g, "$1 $2");
  return { title, links: name === "about" ? [] : links, parts, html };
}
