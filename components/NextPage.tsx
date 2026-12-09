"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { NAV } from "@/lib/data";

const NEED = 700; // extra wheel distance, once the page is already resting at the bottom
const TOUCH_NEED = 260;
const STEP = 140; // one tick can only fill part of the bar, so it loads instead of snapping

/**
 * "Keep scrolling" footer strip. The bar stays empty while the page is still moving.
 * After the visitor is actually at the bottom and that scroll has settled, further
 * scrolling fills the bar, and a full bar opens the next page.
 */
export default function NextPage() {
  const path = usePathname();
  const i = Math.max(0, NAV.findIndex((n) => n.href === path));
  const next = NAV[(i + 1) % NAV.length];
  const root = useRef<HTMLAnchorElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const arrow = useRef<HTMLSpanElement>(null);
  const pct = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const resetVisual = () => {
      if (fill.current) fill.current.style.transform = "scaleX(0)";
      if (arrow.current) arrow.current.style.transform = "none";
      if (pct.current) pct.current.textContent = "0%";
      if (root.current) root.current.style.setProperty("--np", "0");
    };
    resetVisual();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let p = 0;
    let target = 0;
    let fired = false;
    let parkedAt = 0; // when the page first sat at the bottom; 0 while it is still above that
    let raf = 0;
    let idle = 0;
    let navTimer = 0;
    let touchY = 0;
    const GRACE = 400; // the scroll that arrives at the bottom does not count

    // reading scrollHeight forces the browser to lay the page out, so it is read only when the page's size changes
    let max = 0;
    const size = () => {
      max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };
    const sizer = new ResizeObserver(size);
    sizer.observe(document.body);
    window.addEventListener("resize", size);
    size();
    const metrics = () => ({ at: max > 24 && window.scrollY >= max - 12 });
    const paint = () => {
      p += (target - p) * 0.2;
      if (Math.abs(target - p) < 0.002) p = target;
      if (fill.current) fill.current.style.transform = `scaleX(${p.toFixed(3)})`;
      if (arrow.current) arrow.current.style.transform = `translateX(${(p * 8).toFixed(1)}px) scale(${(1 + p * 0.2).toFixed(3)})`;
      if (pct.current) pct.current.textContent = `${Math.round(p * 100)}%`;
      if (root.current) root.current.style.setProperty("--np", p.toFixed(3));
      if (p !== target || target > 0) raf = requestAnimationFrame(paint);
      else raf = 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const clear = () => {
      parkedAt = 0;
      window.clearTimeout(navTimer);
      fired = false;
      if (target > 0) {
        target = 0;
        kick();
      }
    };
    const noteBottom = () => {
      if (!metrics().at) {
        clear();
        return false;
      }
      if (!parkedAt) parkedAt = performance.now();
      return performance.now() - parkedAt >= GRACE;
    };
    const add = (amount: number, need: number) => {
      if (fired || !noteBottom()) return;
      const step = Math.sign(amount) * Math.min(Math.abs(amount), STEP);
      target = Math.min(1, Math.max(0, target + step / need));
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        if (fired) return;
        target = 0;
        kick();
      }, 900);
      kick();
      if (target >= 1) {
        fired = true;
        navTimer = window.setTimeout(() => root.current?.click(), 180);
      }
    };
    const onScroll = () => {
      noteBottom();
    };
    const onWheel = (e: WheelEvent) => {
      if (!noteBottom()) return;
      add(e.deltaY, NEED);
    };
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0].clientY;
      const d = touchY - y;
      touchY = y;
      if (!noteBottom()) return;
      add(d, TOUCH_NEED);
    };
    const onKey = (e: KeyboardEvent) => {
      if (!noteBottom()) return;
      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " " || e.key === "End") add(140, NEED);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("keydown", onKey);
    onScroll();
    return () => {
      sizer.disconnect();
      window.removeEventListener("resize", size);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(idle);
      window.clearTimeout(navTimer);
      cancelAnimationFrame(raf);
      resetVisual();
    };
  }, [path]);

  return (
    <a
      ref={root}
      href={next.href}
      className="group relative mt-8 block overflow-hidden rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 sm:px-5"
      style={{ ["--np" as string]: 0 }}
    >
      <span ref={fill} aria-hidden className="absolute inset-0 origin-left bg-[linear-gradient(100deg,#14532d,#22a559_60%,#eab308)]" style={{ transform: "scaleX(0)" }} />
      <span aria-hidden className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full border border-white/10" />
      <span className="relative flex flex-wrap items-center justify-between gap-4">
        <span>
          <span className="block font-mono text-[0.58rem] uppercase tracking-[0.24em] text-[#bbf7d0]">Keep scrolling · Up next</span>
          <span className="block font-display text-[clamp(1.1rem,1.8vw,1.35rem)] leading-[1.15] text-white">{next.label}</span>
        </span>
        <span className="flex items-center gap-4">
          <span ref={pct} className="font-mono text-xs tracking-widest text-white/70">0%</span>
          <span ref={arrow} className="grid h-8 w-8 place-items-center rounded-full bg-white text-sm text-[#14532d] shadow-[0_10px_30px_-8px_rgba(0,0,0,0.6)]">→</span>
        </span>
      </span>
      <span className="relative mt-2.5 block h-[2px] overflow-hidden rounded bg-white/15">
        <span aria-hidden className="absolute inset-y-0 left-0 w-full origin-left bg-[#fde68a]" style={{ transform: "scaleX(var(--np))" }} />
      </span>
    </a>
  );
}
