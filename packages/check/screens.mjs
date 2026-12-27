// Retakes every picture in docs/ from the built site, and the picture people see when they share the link. Look at them before you commit.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "./browser.mjs";
import { OUT, serve } from "./serve.mjs";
const at = (p) => fileURLToPath(new URL("../../" + p, import.meta.url)), dir = at("docs/screens/"); await rm(dir, { recursive: true, force: true }); await mkdir(dir, { recursive: true });
const s = await serve(process.env.NEXT_PUBLIC_BASE ?? ""), b = await chromium.launch();
const front = ["h1", "#pocket", "#hello", "#sentient", "#shopos", "#depaul", "#flipkart", "#wearableai", "#opinions", "#after", "#hi"];
const play = ["#pocket", "#pinball", "#claw", "#visor", "#room", "#specs", "#apart", "#range", "#arm", "#beat", "#die"];
const kinds = { laptop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
const jobs = []; for (const kind of Object.keys(kinds)) for (const theme of ["light", "dark"]) for (const [path, stops] of [["/", front], ["/play/", play], ["/work/", ["h1"]], ["/about/", ["h1"]], ...["sentient", "shopos", "depaul", "flipkart", "wearableai"].map((q) => [`/work/${q}/`, ["h1"]])]) jobs.push({ kind, theme, path, stops });
const shots = [];
const shoot = async ({ kind, theme, path, stops }) => {
  const c = await b.newContext(kinds[kind]); await c.addInitScript((t) => { sessionStorage.setItem("theme", t); localStorage.setItem("mitdave.medals", "pocket,claw,specs"); }, theme); const p = await c.newPage(); await p.goto(s.url + path);
  for (const q of stops) {
    await p.evaluate((q) => { const e = document.querySelector(q), home = document.querySelector(".keybar"), m = (!home && e.querySelector?.(".stage")) || e, box = m.getBoundingClientRect(); scrollTo({ top: q === "#apart" ? box.top + scrollY + (box.height - innerHeight) * 0.52 : q === "h1" || (q === "#pocket" && !home) ? 0 : home ? box.top + scrollY : box.top + scrollY - Math.max(20, (innerHeight - box.height) / 2.4), behavior: "instant" }); }, q);
    await p.waitForTimeout(2600); const name = `${path === "/" ? "front" : path.replace(/\//g, "-").slice(1, -1)}${q === "h1" ? (path === "/" ? "-open" : "") : `-${q.slice(1)}`}-${kind}-${theme}.jpg`; await p.screenshot({ path: dir + name, type: "jpeg", quality: 82 }); shots.push(name);
  }
  await c.close();
};
await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await shoot(jobs.shift()); }));
// the share picture and the little icon
const pic = async (f) => `data:image/webp;base64,${(await readFile(OUT + "toys/" + f)).toString("base64")}`, font = (await readFile(at("apps/web/app/fonts/inter-tight.woff2"))).toString("base64"), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
const things = ["loop", "bag", "visor", "chair", "specs", "pad"], top = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }); await top.goto(s.url + "/"); await top.addStyleTag({ content: ".things a > span:last-child { visibility: hidden; }" }); await top.waitForTimeout(1500); const pics = []; for (const q of things) pics.push(`data:image/png;base64,${(await top.locator(`.things [data-icon="${q}"]`).screenshot()).toString("base64")}`);
await p.setContent(`<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${font});font-weight:100 900}*{margin:0}body{width:1200px;height:630px;background:#faf9fb;overflow:hidden;position:relative}h1{font:250 128px/1 A;letter-spacing:-.05em;position:absolute;left:58px;top:210px;color:#141414}p{font:400 28px/1.3 A;position:absolute;left:66px;top:356px;color:#5b5a5e}div{position:absolute;left:560px;top:88px;width:612px;display:grid;grid-template-columns:repeat(3,1fr);row-gap:44px}img{display:block;width:100%}</style><h1>mit dave</h1><p>Staff AI Engineer at Sentient</p><div>${pics.map((q) => `<img src="${q}">`).join("")}</div>`); await p.waitForTimeout(500); await p.screenshot({ path: at("apps/web/public/og.jpg"), type: "jpeg", quality: 90 });
await p.setViewportSize({ width: 192, height: 192 }); await p.setContent(`<style>*{margin:0}body{background:transparent}img{width:236px;margin:-20px}</style><img src="${await pic("medal-pocket.webp")}">`); await p.waitForTimeout(200); await p.screenshot({ path: at("apps/web/public/icon.png"), omitBackground: true });
shots.sort(); const row = (q) => `| ![${q}, laptop, light](screens/${q}-laptop-light.jpg) | ![${q}, laptop, dark](screens/${q}-laptop-dark.jpg) |\n| ![${q}, phone, light](screens/${q}-phone-light.jpg) | ![${q}, phone, dark](screens/${q}-phone-dark.jpg) |`;
const names = [...new Set(shots.map((f) => f.replace(/-(laptop|phone)-(light|dark)\.jpg$/, "")))]; await writeFile(at("docs/tour.md"), `# The tour\n\nEvery stop on the site, on a laptop and a phone, light and dark. Made by \`npm run screens\`, so don't edit it by hand.\n\n${names.map((q) => `## ${q}\n\n| Light | Dark |\n|---|---|\n${row(q)}\n`).join("\n")}`);
await b.close(); s.close(); console.log(`${shots.length} pictures, and the share picture`);
