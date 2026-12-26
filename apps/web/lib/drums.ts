import { isMuted } from "tonette/vanilla";

/** Three drums made on the spot, no files. Silent whenever the page is. */
let ctx: AudioContext | null = null, out: GainNode, noise: AudioBuffer;
export function listening() {
  if (typeof AudioContext === "undefined") return; if (!ctx) { ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = 0.34; out.connect(ctx.destination); noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
}
/** `late` is how far past its moment the frame came, in seconds. Everything is put 40 ms ahead, so it lands on time */
export function drum(row: number, tone: number, late = 0, loud = false) {
  if (!ctx || isMuted() || ctx.state !== "running") return; const t = ctx.currentTime + Math.max(0, 0.04 - late), g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 400 + 15000 * tone * tone; g.connect(f).connect(out);
  const fade = (v: number, s: number) => { g.gain.setValueAtTime(v * (loud ? 1.35 : 0.8), t); g.gain.exponentialRampToValueAtTime(0.001, t + s); };
  if (row === 0) { const o = ctx.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.11); fade(1, 0.26); o.connect(g); o.start(t); o.stop(t + 0.28); return; }
  const s = ctx.createBufferSource(), h = ctx.createBiquadFilter(); s.buffer = noise; h.type = row === 1 ? "bandpass" : "highpass"; h.frequency.value = row === 1 ? 1700 : 8200; h.Q.value = 0.8; fade(row === 1 ? 0.7 : 0.26, row === 1 ? 0.15 : 0.045); s.connect(h).connect(g); s.start(t, Math.random() * 0.2); s.stop(t + 0.2);
}
