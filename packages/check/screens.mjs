// Retakes every picture in docs/ from the built site, and the picture people see when they share the link. Look at them before you commit.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "./browser.mjs";
import { OUT, serve } from "./serve.mjs";
const at = (p) => fileURLToPath(new URL("../../" + p, import.meta.url)), dir = at("docs/screens/"); await rm(dir, { recursive: true, force: true }); await mkdir(dir, { recursive: true });
const s = await serve(process.env.NEXT_PUBLIC_BASE ?? ""), b = await chromium.launch();
const front = ["#pocket", "#pinball", "#claw", "#visor", "#room", "#specs", "#apart", "#range", "#arm", "#beat", "#die", "#hello"];
const kinds = { laptop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
const jobs = []; for (const kind of Object.keys(kinds)) for (const theme of ["dark", "light"]) for (const [path, stops] of [["/", front], ["/work/", ["h1"]], ["/about/", ["h1"]], ...["sentient", "shopos", "depaul", "flipkart", "wearableai"].map((q) => [`/work/${q}/`, ["h1"]])]) jobs.push({ kind, theme, path, stops });
const shots = [];
const shoot = async ({ kind, theme, path, stops }) => {
  const c = await b.newContext(kinds[kind]); await c.addInitScript((t) => { sessionStorage.setItem("theme", t); localStorage.setItem("mitdave.medals", "pocket,claw,specs"); }, theme); const p = await c.newPage(); await p.goto(s.url + path);
  for (const q of stops) {
    await p.evaluate((q) => { const e = document.querySelector(q), m = e.querySelector?.(".stage") ?? e, box = m.getBoundingClientRect(); scrollTo({ top: q === "#apart" ? box.top + scrollY + (box.height - innerHeight) * 0.52 : q === "#pocket" || q === "h1" ? 0 : box.top + scrollY - Math.max(20, (innerHeight - box.height) / 2.4), behavior: "instant" }); }, q);
    await p.waitForTimeout(2600); const name = `${path === "/" ? "front" : path.replace(/\//g, "-").slice(1, -1)}${q === "h1" ? "" : `-${q.slice(1)}`}-${kind}-${theme}.jpg`; await p.screenshot({ path: dir + name, type: "jpeg", quality: 82 }); shots.push(name);
  }
  await c.close();
};
await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await shoot(jobs.shift()); }));
// the share picture and the little icon
const pic = async (f) => `data:image/webp;base64,${(await readFile(OUT + "toys/" + f)).toString("base64")}`, font = (await readFile(at("apps/web/app/fonts/tektur.woff2"))).toString("base64"), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
const front1 = await b.newPage({ viewport: { width: 1500, height: 1200 }, deviceScaleFactor: 1 }); await front1.goto(s.url + "/"); await front1.waitForTimeout(3200); const live = await front1.$eval('[data-machine="pocket"] canvas', (e) => e.toDataURL("image/png"));
await p.setContent(`<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${font});font-stretch:75% 100%;font-weight:400 900}*{margin:0}body{width:1200px;height:630px;background:#05080b;overflow:hidden;position:relative}h1{font:560 74px/1 A;letter-spacing:-.015em;padding:44px 56px;color:#ecf6f2}img{position:absolute;width:960px;left:120px;top:126px}</style><h1>Mit Dave<span style="display:inline-block;width:26px;height:52px;margin-left:14px;background:#3dff88"></span></h1><img src="${live}">`); await p.waitForTimeout(400); await p.screenshot({ path: at("apps/web/public/og.jpg"), type: "jpeg", quality: 88 });
await p.setViewportSize({ width: 192, height: 192 }); await p.setContent(`<style>*{margin:0}body{background:transparent}img{width:236px;margin:-20px}</style><img src="${await pic("medal-pocket.webp")}">`); await p.waitForTimeout(200); await p.screenshot({ path: at("apps/web/public/icon.png"), omitBackground: true });
shots.sort(); const row = (q) => `| ![${q}, laptop, dark](screens/${q}-laptop-dark.jpg) | ![${q}, laptop, light](screens/${q}-laptop-light.jpg) |\n| ![${q}, phone, dark](screens/${q}-phone-dark.jpg) | ![${q}, phone, light](screens/${q}-phone-light.jpg) |`;
const names = [...new Set(shots.map((f) => f.replace(/-(laptop|phone)-(light|dark)\.jpg$/, "")))]; await writeFile(at("docs/tour.md"), `# The tour\n\nEvery stop on the site, on a laptop and a phone, dark and light. Made by \`npm run screens\`, so don't edit it by hand.\n\n${names.map((q) => `## ${q}\n\n| Dark | Light |\n|---|---|\n${row(q)}\n`).join("\n")}`);
await b.close(); s.close(); console.log(`${shots.length} pictures, and the share picture`);
