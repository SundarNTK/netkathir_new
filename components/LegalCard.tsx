"use client";

import { useEffect, useRef } from "react";

/**
 * A legal-page section card: slides in (from alternating sides on desktop) the first time it scrolls into view,
 * lights up its node on the timeline rail, and a soft light follows the cursor. Content stays server-rendered and
 * fully visible without JavaScript — the hidden "pre" state is only added once the script is running.
 */
export default function LegalCard({ id, index, className = "", children }: { id: string; index: number; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reveal = () => {
      el.classList.remove("lg-pre");
      el.parentElement?.classList.add("is-in");
      el.classList.add("is-in");
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      reveal();
      return;
    }
    // only cards that start below the fold get the hidden state; the ones already on screen are simply there
    if (el.getBoundingClientRect().top < window.innerHeight * 0.85) {
      reveal();
      return;
    }
    el.classList.add("lg-pre");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          reveal();
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const move = (e: React.PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <article
      ref={ref}
      id={id}
      onPointerMove={move}
      style={{ ["--dx" as string]: index % 2 ? "44px" : "-44px" }}
      className={`lg-card scroll-mt-28 overflow-hidden ${className}`}
    >
      {children}
    </article>
  );
}
