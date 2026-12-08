"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Measures each scrolling band (`.marquee-track`) once so the loop distance is exact pixels (`--mq-w`), then sets a steady
 * duration from that width. CSS `translate3d` keeps the glide on the compositor. Bands off screen are paused.
 */
export default function MarqueeSync() {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tracks = new Set<HTMLElement>();
    const owner = new Map<Element, HTMLElement>();
    const apply = (t: HTMLElement) => {
      const half = t.firstElementChild as HTMLElement | null;
      if (!half) return;
      const w = half.getBoundingClientRect().width;
      if (w < 50) return;
      if (!t.dataset.mqDur) t.dataset.mqDur = String(parseFloat(getComputedStyle(t).animationDuration) || 40);
      const base = parseFloat(t.dataset.mqDur);
      // Honour the CSS duration; keep a soft floor so very wide bands do not crawl. data-mq-pace can slow one band further.
      const pace = Math.min(1, Math.max(0.45, parseFloat(t.dataset.mqPace || "1") || 1));
      const speed = Math.min(140, Math.max(55, w / base)) * pace;
      t.style.setProperty("--mq-w", `${w}px`);
      t.style.animationDuration = `${(w / speed).toFixed(3)}s`;
      t.dataset.mq = "1"; // measured: from now on the band may run (until then it waits, so its speed never changes while it moves)
    };
    const ro = new ResizeObserver((es) => es.forEach((e) => {
      const t = owner.get(e.target);
      if (t) apply(t);
    }));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const t = e.target as HTMLElement;
      if (t.dataset.mq) t.style.animationPlayState = e.isIntersecting ? "running" : "paused";
    }), { rootMargin: "120px" });
    const scan = () => {
      document.querySelectorAll<HTMLElement>(".marquee-track").forEach((t) => {
        if (tracks.has(t)) return;
        tracks.add(t);
        const half = t.firstElementChild;
        if (half) {
          owner.set(half, t);
          ro.observe(half);
        }
        io.observe(t);
        apply(t);
      });
    };
    const ids = [150, 700, 2000].map((ms) => window.setTimeout(scan, ms));
    // a band that could not be measured still runs
    ids.push(window.setTimeout(() => tracks.forEach((t) => { if (!t.dataset.mq) { t.dataset.mq = "1"; t.style.animationPlayState = "running"; } }), 2600));
    return () => {
      ids.forEach((id) => window.clearTimeout(id));
      ro.disconnect();
      io.disconnect();
    };
  }, [path]);
  return null;
}
