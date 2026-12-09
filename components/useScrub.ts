"use client";

import { useEffect, useRef } from "react";

/**
 * Scroll progress for a panel that stays in place while its scene scrolls past (BuildStory, IndustryWheel, LiveProducts).
 * One rAF loop writes a smoothed CSS variable, --p (0 → 1), onto the panel; the visuals derive from it in CSS, so
 * nothing re-renders while scrolling. `still` is a media query under which the finished state is shown instead.
 */
export function useScrub<T extends HTMLElement>(
  onFrame?: (p: number) => void,
  still?: string,
  writeP = true,
  /** the scene does not follow the scroll frame by frame: it steps between these values as the scroll crosses the cuts (CSS eases the change) */
  snap?: { cuts: number[]; to: number[] },
) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    const scene = el?.closest<HTMLElement>("[data-ps-scene]");
    if (!el || !scene) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || (still && window.matchMedia(still).matches)) {
      scene.dataset.static = "1";
      el.style.setProperty("--p", "1");
      el.dataset.done = "1";
      onFrame?.(1);
      return;
    }
    const ios = document.documentElement.classList.contains("nk-ios");
    // the scene moves in steps (CSS eases each one) instead of following every scroll frame: that is what keeps it from shaking
    const stepped = !!snap;
    let at = 0;
    const pick = (t: number) => {
      // a small margin stops it flickering between two steps right at a cut
      let i = at;
      while (i < snap!.cuts.length && t > snap!.cuts[i] + 0.015) i++;
      while (i > 0 && t < snap!.cuts[i - 1] - 0.015) i--;
      at = i;
      return snap!.to[i];
    };
    let shown = 0;
    let target = 0;
    let raf = 0;
    let prev = 0;
    // The strip sticks while its scene scrolls past: progress runs from "the strip just stuck" (0) to "it is about
    // to be released" (1). Nothing plays before the visitor scrolls, so the page always opens on an unplayed scene.
    // The geometry is measured only when the layout changes; scrolling itself does no layout reads at all.
    let top0 = 0;
    let stick = 0;
    let travel = 1;
    const geom = () => {
      const r = scene.getBoundingClientRect();
      top0 = r.top + window.scrollY;
      stick = parseFloat(getComputedStyle(el).top) || 0;
      travel = Math.max(1, r.height - el.offsetHeight);
    };
    const measure = () => {
      target = Math.min(1, Math.max(0, (stick - (top0 - window.scrollY)) / travel));
    };
    const apply = () => {
      if (writeP) el.style.setProperty("--p", shown.toFixed(4));
      el.toggleAttribute("data-done", shown > 0.965);
      onFrame?.(shown);
    };
    const frame = (now: number) => {
      raf = 0;
      const d = target - shown;
      // eased toward the scroll position: glides, never jumps. By elapsed time, so a slow phone does not trail behind.
      const step = 1 - Math.pow(0.86, prev ? Math.min(12, (now - prev) / 16.7) : 1);
      prev = now;
      shown = Math.abs(d) < 0.0008 ? target : shown + d * step;
      apply();
      if (shown !== target) raf = requestAnimationFrame(frame);
      else prev = 0;
    };
    // a scene more than a screen away is not touched while the page scrolls past other things (on a phone every write
    // restyles the pinned panel, which then shakes); it is put in its finished state once, as it leaves
    let near = true;
    const kick = () => {
      if (!near) return;
      measure();
      if (stepped) {
        // iPhone: no per-frame work while scrolling, only a change when the scroll crosses into the next step
        const v = pick(target);
        if (v !== shown) {
          shown = v;
          apply();
        }
        return;
      }
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const remeasure = () => {
      geom();
      kick();
    };
    // the iPhone toolbar sliding away resizes the window by height only; nothing here depends on that, so skip the layout work mid-scroll
    let width = window.innerWidth;
    const onResize = () => {
      if (ios && window.innerWidth === width) return;
      width = window.innerWidth;
      remeasure();
    };
    const ro = new ResizeObserver(remeasure);
    ro.observe(scene);
    ro.observe(document.body);
    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        if (near) return kick();
        cancelAnimationFrame(raf);
        raf = 0;
        prev = 0;
        measure();
        shown = stepped ? pick(target) : target;
        apply();
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(scene);
    remeasure();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onFrame is a stable per-strip writer
  }, []);
  return ref;
}
