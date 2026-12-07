"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Marks content as seen the first time it scrolls into view: data-in goes "0" → "1" (entrance plays) → "2" (settled, hover is instant).
 * With `each`, every direct child is watched on its own, so on a one-column phone layout each card reveals as it arrives.
 */
export default function InView({ children, className, each = false, settle = 1400 }: { children: ReactNode; className?: string; each?: boolean; settle?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const targets = each ? (Array.from(root.children) as HTMLElement[]) : [root];
    const timers: number[] = [];
    const show = (el: HTMLElement) => {
      if (el.dataset.in !== "0") return;
      el.dataset.in = "1";
      timers.push(window.setTimeout(() => (el.dataset.in = "2"), settle));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver === "undefined") {
      targets.forEach((el) => (el.dataset.in = "2"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        show(e.target as HTMLElement);
        io.unobserve(e.target);
      }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    targets.forEach((el) => {
      if (!el.dataset.in) el.dataset.in = "0";
      io.observe(el);
    });
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [each, settle]);
  return (
    <div ref={ref} className={className} data-in={each ? undefined : "0"}>
      {children}
    </div>
  );
}
