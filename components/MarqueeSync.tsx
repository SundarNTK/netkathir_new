"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Makes every scrolling band (`.marquee-track`) move in whole pixels per frame and only while it is on screen.
 *
 * A band slid by "-50%" of an unknown width moves a fraction of a pixel per frame, which makes text and card edges shimmer and the motion read as
 * stuck. Here each band's half-width is measured once (and again if it changes), the distance is given in pixels (`--mq-w`), and the duration is
 * chosen so the speed is a multiple of 60 px/s: 1, 2, 3 ... whole pixels per frame at 60 Hz. Bands scrolled out of view are paused.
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
      // 120 px/s and up: 2 px per frame at 60 Hz, 1 px at 120 Hz. Slower than that, a band advances less than a pixel per frame and reads as a stutter.
      // data-mq-pace scales one band down (the project wall) without dropping the others below that floor.
      const pace = Math.min(1, Math.max(0.45, parseFloat(t.dataset.mqPace || "1") || 1));
      const speed = Math.min(180, Math.max(120, Math.round(w / base / 60) * 60)) * pace;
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
