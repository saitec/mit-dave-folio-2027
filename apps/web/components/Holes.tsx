"use client";
import { useState, type ReactNode } from "react";
/** A shot that misses the range goes through the page. The hole mends itself. */
export function Holes({ children }: { children: ReactNode }) {
  const [holes, set] = useState<{ x: number; y: number; id: number }[]>([]);
  const shoot = (e: React.PointerEvent<HTMLDivElement>) => { if (e.pointerType !== "mouse" || (e.target as Element).closest(".stage, a, button")) return; const b = e.currentTarget.getBoundingClientRect(), h = { x: e.clientX - b.left, y: e.clientY - b.top, id: e.timeStamp }; set((o) => [...o.slice(-11), h]); setTimeout(() => set((o) => o.filter((q) => q.id !== h.id)), 6000); };
  return <div id="range" className="toy" onPointerDown={shoot}>{children}{holes.map((h) => <span key={h.id} className="hole" aria-hidden style={{ left: h.x, top: h.y }} />)}</div>;
}
