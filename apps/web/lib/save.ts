"use client";
import { useSyncExternalStore } from "react";

/** The ten games, in the order they stand on the page. A medal is won once and this browser remembers it. */
export const GAMES = ["pocket", "pinball", "claw", "visor", "room", "specs", "range", "arm", "beat", "die"] as const;
export type GameName = (typeof GAMES)[number];

const KEY = "mitdave.medals", heard = new Set<() => void>();
let text: string | undefined; // read once, then kept here
const read = () => { if (text === undefined) { try { text = localStorage.getItem(KEY) ?? ""; } catch { text = ""; } } return text; };
const list = (s: string) => GAMES.filter((g) => s.split(",").includes(g));
const write = (s: string) => { text = s; try { localStorage.setItem(KEY, s); } catch {} heard.forEach((f) => f()); };

/** The best result on each machine. Its own drawer, so an old browser with medals keeps them. */
const BEST = "mitdave.best"; let tops: Partial<Record<Slot, number>> | undefined; const NONE = {};
const readTops = () => { if (!tops) { try { tops = JSON.parse(localStorage.getItem(BEST) ?? "{}") as typeof tops; } catch { tops = {}; } } return tops!; };
export type Slot = GameName | `${GameName}:${number}`; // a game can keep more than one best
export const bestOf = (g: Slot) => readTops()[g];
export const best = (g: Slot, n: number, low = false) => { const was = bestOf(g); if (was !== undefined && (low ? n >= was : n <= was)) return false; tops = { ...readTops(), [g]: n }; try { localStorage.setItem(BEST, JSON.stringify(tops)); } catch {} heard.forEach((f) => f()); return true; };
const useTops = () => useSyncExternalStore((f) => { heard.add(f); return () => heard.delete(f); }, readTops, () => NONE as Partial<Record<Slot, number>>);
export const useBest = (g: string) => useTops()[g as Slot];
export { useTops };

export const has = (g: GameName) => list(read()).includes(g);
/** True only the first time. */
export const win = (g: GameName) => { const had = list(read()); if (had.includes(g)) return false; write([...had, g].join(",")); return true; };
export const forget = () => { tops = {}; try { localStorage.removeItem(BEST); } catch {} write(""); };
export const useMedals = () => list(useSyncExternalStore((f) => { heard.add(f); return () => heard.delete(f); }, read, () => ""));
