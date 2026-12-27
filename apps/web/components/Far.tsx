"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Pictures that wait until they are nearly on screen, so the first screen stays light. Browsers start "lazy" ones much earlier than that. Put it in something that has its size already. Without JavaScript they are simply there. */
export function Far({ children, now }: { children: ReactNode; now?: boolean }) {
  const spot = useRef<HTMLElement>(null), [near, set] = useState(!!now);
  useEffect(() => { if (near) return; const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) set(true); }, { rootMargin: "600px" }); eye.observe(spot.current!); return () => eye.disconnect(); }, [near]);
  return near ? children : <><i ref={spot} className="far" aria-hidden /><noscript>{children}</noscript></>;
}
