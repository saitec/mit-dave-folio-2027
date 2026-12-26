import old from "@/content/old.json";
import { big, moments, partOf } from "@/content/site";
import { asset, BASE } from "./asset";
import { layers } from "./machines";

/** Mit's own case studies, word for word, as clean HTML. Here they get headings you can link to, and links that work from a folder. */
export type Slug = keyof typeof old;
const slug = (s: string) => s.replace(/<[^>]+>|&[^;]+;/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** Parts of the machine come together as you scroll. Pictures only, so none of Mit's words change */
const moment = (name: string, text: string) => {
  const m = moments[name]; if (!m || !text.startsWith(m.before)) return "";
  const put = m.put.map(([pic, x, y, [dx, dy], turn = 0, rest = 0, size = 1], i) => { const [, toy, layer] = pic.match(/^([a-z]+)-(.*?)(-glow)?$/)!, { w: lw, h: lh } = layers(toy)[layer], w = lw * size, h = lh * size, pc = (n: number, of: number) => `${((n / of) * 100).toFixed(2)}%`; return `<img src="${asset(`/toys/${pic}.webp`)}" alt="" loading="lazy" width="${lw}" height="${lh}" style="left:${pc(m.w / 2 + x - w / 2, m.w)};top:${pc(m.h / 2 - y - h / 2, m.h)};width:${pc(w, m.w)};--dx:${((dx / m.w) * 100).toFixed(1)}cqw;--dy:${((-dy / m.w) * 100).toFixed(1)}cqw;--turn:${turn - rest}deg;${rest ? `rotate:${-rest.toFixed(1)}deg;` : ""}--i:${i}"${pic.endsWith("-glow") ? " data-glow" : ""}>`; }).join("");
  return `<figure class="moment" aria-hidden="true" data-of="${name}" style="aspect-ratio:${m.w}/${m.h}">${put}</figure>`;
};
export function page(name: Slug) {
  const { title, links, body } = old[name]; const parts: { id: string; text: string }[] = [];
  const loud = big[name] ?? [];
  const html = body.replace(/<h1>.*?<\/h1>/, "").replace(/<h2[^>]*>(.*?)<\/h2>/g, (_, t: string) => { const id = slug(t); parts.push({ id, text: t.replace(/&#x27;|&#39;/g, "’").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/<[^>]+>/g, "") }); const { text } = parts[parts.length - 1], b = loud.find(([q]) => text.startsWith(q)), pic = partOf(name, text); return `${moment(name, text)}<h2 id="${id}"${pic ? ` data-pic style="--pic:url(${asset(`/toys/${pic}.webp`)})"` : ""}>${b ? `<span class="huge" aria-hidden="true" data-big="${b[1]}" ${b[2].includes("|") ? `data-pre="${b[2].split("|")[0]}" data-note="${b[2].split("|")[1]}"` : `data-note="${b[2]}"`} data-tint="${b[3]}">${b[2].includes("|") ? `<i data-say="${b[2].split("|")[0]}"></i>` : ""}</span>` : ""}${t}</h2>`; })
    .replace(/href="\/(work\/[a-z]+|work|about)"/g, (_, p: string) => `href="${BASE}/${p}/"`).replace(/href="(https?:[^"]+)"/g, 'href="$1" target="_blank" rel="noreferrer"').replace(/(\d)(participants)/g, "$1 $2");
  return { title, links: name === "about" ? [] : links, parts, html };
}
