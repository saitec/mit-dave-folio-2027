// Playwright, wherever it is: installed here, installed globally, or named in PW
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
const from = createRequire(import.meta.url); let lib;
try { lib = from(process.env.PW ?? "playwright"); } catch { lib = createRequire(execSync("npm root -g").toString().trim() + "/")("playwright"); }
export const { chromium } = lib;
