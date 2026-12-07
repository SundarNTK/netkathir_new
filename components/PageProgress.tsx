"use client";

import { useEffect, useRef } from "react";
import { scrollY } from "@/lib/scroll";

/** A slim bar on the right edge that fills as you scroll down the page. */
export default function PageProgress() {
  const bar = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let raf = 0;
    let max = 0;
    let last = -1;
    // the page height is measured only when it changes (a layout read on every scroll frame forced a full layout while other things were moving)
    const measure = () => {
      max = document.documentElement.scrollHeight - window.innerHeight;
      onScroll();
    };
    const update = () => {
      raf = 0;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY() / max)) : 0;
      const v = Math.round(p * 2000) / 2000;
      if (v === last) return;
      last = v;
      if (bar.current) bar.current.style.transform = `scaleY(${v.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div className="pointer-events-none fixed right-0 top-0 z-[60] h-screen w-[3px] bg-[#14532d]/8" aria-hidden>
      <span ref={bar} className="block h-full origin-top rounded-b-full bg-gradient-to-b from-[#14532d] via-[#22a559] to-[#eab308]" style={{ transform: "scaleY(0)" }} />
    </div>
  );
}
