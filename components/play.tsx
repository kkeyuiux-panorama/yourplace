"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** Starts the decoration inside it the first time it scrolls into view. The content is always visible, with or without this. */
export function Play({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.play = ""; io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <span ref={ref} className={className} aria-hidden>{children}</span>;
}

/** Links that share a data-spot light up together, so the map and its list point at each other. */
export function Pair({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current!;
    const light = (e: Event) => {
      const spot = e.type === "pointerleave" || e.type === "focusout" ? null : (e.target as Element).closest("[data-spot]")?.getAttribute("data-spot");
      for (const el of root.querySelectorAll("[data-spot]")) el.toggleAttribute("data-on", el.getAttribute("data-spot") === spot);
    };
    const events = ["pointerover", "pointerleave", "focusin", "focusout"];
    for (const n of events) root.addEventListener(n, light);
    return () => { for (const n of events) root.removeEventListener(n, light); };
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}
