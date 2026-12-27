// Films the front page for the README, frame by frame, from the built site. packages/oven/film.py turns the frames into docs/front.gif.
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "./browser.mjs";
import { serve } from "./serve.mjs";

const dir = fileURLToPath(new URL("../oven/out/film/", import.meta.url));
await mkdir(dir, { recursive: true });
const s = await serve(process.env.NEXT_PUBLIC_BASE ?? ""), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 750 } });
await p.goto(s.url + "/"); await p.waitForTimeout(1500);
let n = 0;
const shot = async (times = 1) => { for (let i = 0; i < times; i++) { await p.screenshot({ path: `${dir}${String(n++).padStart(4, "0")}.jpg`, type: "jpeg", quality: 92 }); await p.waitForTimeout(20); } };
const top = (q) => p.$eval(q, (e) => e.getBoundingClientRect().top + scrollY);
const glide = async (to, k) => { const from = await p.evaluate(() => scrollY); for (let i = 1; i <= k; i++) { const u = i / k, e = u * u * (3 - 2 * u); await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), from + (to - from) * e); await shot(); } };

for (const i of await p.$$(".things .icon")) { await i.hover(); await p.mouse.down(); await shot(4); await p.mouse.move(20, 700); await p.mouse.up(); await shot(2); }
await glide((await top("#pocket")) - 10, 14); await shot(6);
await glide(await top("#hello"), 14);
const bar = await p.locator(".pull input").boundingBox();
for (let i = 0; i <= 22; i++) { const u = 0.5 - Math.cos((i / 22) * Math.PI * 2) / 2; await p.mouse.move(bar.x + bar.width * (0.09 + 0.82 * u), bar.y + bar.height / 2); if (!i) await p.mouse.down(); await shot(); }
await p.mouse.up();
for (const id of ["sentient", "shopos", "depaul", "flipkart", "wearableai", "opinions", "after"]) { await p.click(`.keybar a[href="#${id}"]`, { noWaitAfter: true }); await shot(9); }
await writeFile(`${dir}count.txt`, String(n));
await b.close(); s.close(); console.log(`${n} frames`);
