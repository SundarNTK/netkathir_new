"use client";

import { useEffect, useRef } from "react";

/** A number that counts up from 0 with an ease-out the first time it scrolls into view. The final value is in the HTML from the start. */
export default function CountUp({ to, suffix = "", className, ms = 1400 }: { to: number; suffix?: string; className?: string; ms?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const step = (now: number) => {
          const p = Math.min(1, (now - t0) / ms);
          const v = 1 - Math.pow(1 - p, 3);
          el.textContent = `${Math.round(to * v)}${suffix}`;
          if (p < 1) raf = requestAnimationFrame(step);
        };
        el.textContent = `0${suffix}`;
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, suffix, ms]);
  return (
    <span ref={ref} className={className}>
      {to}
      {suffix}
    </span>
  );
}
