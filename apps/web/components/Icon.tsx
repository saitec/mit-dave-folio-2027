"use client";
import { useEffect, useRef } from "react";
import { asset } from "@/lib/asset";
import { layers } from "@/lib/machines";
import { turns } from "@/lib/turns";
import { Far } from "./Far";

export type IconName = "loop" | "bag" | "visor" | "chair" | "specs" | "pad" | "driver" | "die";
type Part = [layer: string, x: number, y: number, move?: string, i?: number];
/** Where the parts sit, from packages/oven/icons.py, and which way each one moves (home.css). The middle is (0, 0) and y goes up */
const PARTS: Record<IconName, Part[]> = {
  loop: [["loop", 0, 0], ["loop-run", 0, 0, "run"], ["loop-gear", 0, 0, "gear"]],
  bag: [["bag", 0, 0], ["bag-coil", 0, -52, "stretch"], ["bag-tee", 0, -2, "rise"]],
  visor: [["visor", 0, 0], ["visor-iris", -44, -6, "iris"], ["visor-iris", 44, -6, "iris"], ["visor-slide", 0, 38, "slide"]],
  chair: [["chair", 0, 0], ["chair-coil", -32, -45, "squash"], ["chair-coil", 0, -45, "squash"], ["chair-coil", 32, -45, "squash"], ["chair-seat", 0, -18, "sink"]],
  specs: [["specs", 0, 0], ...[-1, 1].flatMap((s) => [0, 1, 2, 3, 4].map((i): Part => ["specs-bar", s * 56 + (i - 2) * 12, 0, "bar", i]))],
  pad: [["pad", 0, 0], ["pad-cross", -60, 24, "tilt"], ["pad-fours", 60, 24, "push"], ["pad-stick", -24, -16, "left"], ["pad-stick", 24, -16, "right"]],
  driver: [["driver", 0, 0], ["driver-coil", 0, 0, "wind"], ["driver-shaft", 0, 0, "shaft"]],
  die: [["die-f5", 0, 0, "face"], ["die-t2", 0, 0, "tumble"]],
};
const F = 272; // how many units wide the frame is

/** A see-through thing with a part inside that works. Press it. When nobody does, the ones you can see take turns. */
export function Icon({ name, eager }: { name: IconName; eager?: boolean }) {
  const root = useRef<HTMLSpanElement>(null);
  useEffect(() => turns(root.current!), []);
  return (
    <span ref={root} className="icon" data-icon={name} aria-hidden>
      <Far now={eager}>{PARTS[name].map(([layer, x, y, move, i], n) => {
        const [toy, l] = name === "die" ? layer.split("-") : ["icon", layer], { w, h } = layers(toy)[l], k = name === "die" ? 0.86 : 1, pc = (v: number) => `${((v / F) * 100).toFixed(3)}%`;
        return <img key={n} src={asset(`/toys/${toy}-${l}.webp`)} alt="" width={w} height={h} draggable={false} data-move={move} style={{ width: pc(w * k), left: pc(F / 2 + x - (w * k) / 2), top: pc(F / 2 - y - (h * k) / 2), ...(i !== undefined && { "--i": i }) } as React.CSSProperties} />;
      })}</Far>
    </span>
  );
}
