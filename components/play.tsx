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
