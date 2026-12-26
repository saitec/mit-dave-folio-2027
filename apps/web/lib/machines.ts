import toys from "./toys.json";

/** The baked pictures and where their parts go. packages/oven writes toys.json. */
export type Layer = { w: number; h: number; glow?: number };
type Toys = Record<string, Record<string, Layer> & { info?: any }>; // eslint-disable-line @typescript-eslint/no-explicit-any
const all = toys as unknown as Toys;
export const layers = (toy: string) => Object.fromEntries(Object.entries(all[toy] ?? {}).filter(([k]) => k !== "info")) as Record<string, Layer>;
export const info = (toy: string) => all[toy]?.info ?? {};
