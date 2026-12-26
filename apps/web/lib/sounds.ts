import type { SoundSet } from "tonette";

/** Every noise the machines make. One press, one sound. Nothing on load, on scroll, or while a machine shows itself off. */
export const sounds = {
  // the handheld
  start: { wave: "square", pitch: 330, notes: 3, interval: 5, gap: 70, decay: 70, cutoff: 3200, filter: "lowpass", volume: 0.22 },
  hop: { wave: "square", pitch: 420, bend: -9, bendTime: 90, decay: 90, filter: "lowpass", cutoff: 2600, volume: 0.16 },
  coin: { wave: "square", pitch: 988, notes: 2, interval: 5, gap: 60, decay: 110, filter: "lowpass", cutoff: 4200, volume: 0.15 },
  part: { material: "glass", strike: 0.5, pitch: 440, notes: 3, interval: 4, gap: 70, decay: 260, room: 0.15, volume: 0.36 },
  squash: { wave: "square", pitch: 190, bend: 10, bendTime: 80, decay: 80, filter: "lowpass", cutoff: 1500, volume: 0.2 },
  level: { material: "wood", strike: 0.5, pitch: 392, notes: 2, interval: 7, gap: 90, decay: 120, volume: 0.36 },
  lose: { wave: "triangle", pitch: 262, notes: 3, interval: -4, gap: 110, decay: 160, volume: 0.32 },
  win: { material: "glass", strike: 0.6, pitch: 523, notes: 4, interval: 4, gap: 90, decay: 420, room: 0.2, volume: 0.42 },
  medal: { material: "steel", strike: 0.6, pitch: 784, notes: 5, interval: 3, gap: 70, decay: 520, room: 0.2, volume: 0.36 },
  // pinball
  flip: { material: "plastic", strike: 0.8, pitch: 150, decay: 40, click: 0.8, clickTone: 1500, clickLength: 9, volume: 0.5 },
  bump: { material: "metal", strike: 0.7, pitch: 440, decay: 260, click: 0.6, clickTone: 2600, clickLength: 8, volume: 0.36 },
  tock: { material: "wood", strike: 0.4, pitch: 240, decay: 50, volume: 0.36 },
  shoot: { pitch: 180, bend: -14, bendTime: 160, decay: 160, click: 0.7, clickTone: 900, clickLength: 40, metal: 0.4, volume: 0.36 },
  // claw, room, arm
  lower: { wave: "sawtooth", pitch: 90, hold: 260, decay: 160, attack: 30, filter: "lowpass", cutoff: 520, volume: 0.2 },
  grab: { material: "steel", strike: 0.4, pitch: 420, decay: 70, click: 0.6, clickTone: 3200, clickLength: 8, clicks: 2, volume: 0.34 },
  letgo: { material: "plastic", strike: 0.4, pitch: 300, decay: 60, click: 0.4, clickTone: 2100, clickLength: 8, volume: 0.36 },
  land: { material: "wood", strike: 0.5, pitch: 150, decay: 110, depth: 0.4, click: 0.4, clickTone: 600, clickLength: 14, volume: 0.5 },
  lift: { material: "plastic", strike: 0.3, pitch: 340, bend: -4, bendTime: 50, decay: 60, volume: 0.32 },
  snap: { material: "plastic", strike: 0.8, pitch: 330, decay: 110, click: 0.8, clickTone: 2800, clickLength: 8, clicks: 2, volume: 0.45 },
  yes: { material: "glass", strike: 0.5, pitch: 587, notes: 2, interval: 5, gap: 80, decay: 220, volume: 0.36 },
  no: { wave: "triangle", pitch: 196, notes: 2, interval: -3, gap: 110, decay: 120, volume: 0.36 },
  tick: { material: "plastic", strike: 0.4, pitch: 620, decay: 26, click: 0.5, clickTone: 3400, clickLength: 4, volume: 0.24 },
  // glasses, headset, range, die, the big button
  voice: { wave: "triangle", pitch: 262, attack: 12, hold: 90, decay: 200, width: 8, volume: 0.42 },
  go: { wave: "sine", pitch: 880, attack: 2, hold: 60, decay: 160, volume: 0.36 },
  ping: { material: "metal", strike: 0.8, pitch: 700, decay: 320, click: 0.5, clickTone: 4200, clickLength: 5, volume: 0.34 },
  roll: { material: "wood", strike: 0.5, pitch: 260, notes: 4, interval: -1, gap: 130, decay: 60, click: 0.4, clickTone: 1400, clickLength: 8, volume: 0.42 },
  press: { material: "plastic", strike: 0.7, pitch: 130, decay: 120, depth: 0.5, click: 1, clickTone: 1900, clickLength: 12, clicks: 2, volume: 0.6 },
} satisfies SoundSet;
