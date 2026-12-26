"use client";
import { useEffect, useRef, type ReactNode } from "react";
/** On a long page the machine comes along. When its own place scrolls away it moves into the free column, small and still playable. */
export function Dock({ children }: { children: ReactNode }) {
  const berth = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const b = berth.current!, m = b.querySelector<HTMLElement>(".machine")!, wide = matchMedia("(min-width: 1180px)"), calm = matchMedia("(prefers-reduced-motion: reduce)"); let raf = 0;
    const set = (on: boolean) => {
      if (on === m.hasAttribute("data-dock")) return; const a = m.getBoundingClientRect(); b.style.minHeight = on ? `${a.height}px` : ""; m.toggleAttribute("data-dock", on); if (calm.matches) return;
      const z = m.getBoundingClientRect(); m.animate([{ transformOrigin: "0 0", transform: `translate(${a.left - z.left}px, ${a.top - z.top}px) scale(${a.width / z.width})` }, { transformOrigin: "0 0", transform: "none" }], { duration: 520, easing: "cubic-bezier(.3,1.2,.4,1)" });
    };
    const look = () => { raf = 0; set(wide.matches && b.getBoundingClientRect().bottom < 150); const end = document.querySelector(".story")?.getBoundingClientRect().bottom ?? 1e9; const big = document.querySelector(".moment")?.getBoundingClientRect(); m.toggleAttribute("data-away", m.hasAttribute("data-dock") && (end < m.offsetHeight + 130 || (!!big && big.top < innerHeight * 0.72 && big.bottom > 60))); };
    const soon = () => { if (!raf) raf = requestAnimationFrame(look); }; look(); addEventListener("scroll", soon, { passive: true }); addEventListener("resize", soon);
    return () => { removeEventListener("scroll", soon); removeEventListener("resize", soon); cancelAnimationFrame(raf); };
  }, []);
  return <div ref={berth} className="berth">{children}</div>;
}
