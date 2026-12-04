"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef } from "react";

const CARDS = [
  { t: "Custom Solutions", d: "Designed around how you actually work.", c: "#059669", c2: "#34d399", i: "M4 6h10M4 12h16M4 18h7M17 4v4M13 16v4M20 10v4" },
  { t: "Future-Ready Tech", d: "Modern stacks that last.", c: "#7c3aed", c2: "#a78bfa", i: "M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5zM19 15l.8 2 2 .8-2 .8L19 21l-.8-2.4-2-.8 2-.8L19 15z" },
  { t: "Proven Track Record", d: "Delivered for clients across 8 countries.", c: "#d97706", c2: "#fbbf24", i: "M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" },
  { t: "End-to-End Services", d: "From strategy to launch to support.", c: "#0284c7", c2: "#38bdf8", i: "M5 12h14M13 6l6 6-6 6M5 6v12" },
];
const SATS = [
  { l: "AI", c: "#7c3aed", d: "M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4L12 3z" },
  { l: "ERP", c: "#059669", d: "M3 8l9-5 9 5-9 5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5" },
  { l: "Cloud", c: "#0284c7", d: "M7 18a5 5 0 0 1-.5-9.98A6.5 6.5 0 0 1 19 9.5a4.25 4.25 0 0 1-.25 8.5H7z" },
  { l: "Mobile", c: "#d97706", d: "M7 2h10v20H7V2zm4 17h2" },
];

/**
 * Closing call-to-action on Home: a light panel with four colour-coded promises and an orbit of what we build.
 * The reveal follows the scroll with CSS scroll-driven animations (transform and opacity only, no JavaScript per frame): the panel rises
 * and settles, the headline words lift one by one, the cards slide in from alternating sides, the orbit unwinds into place. Browsers
 * without that feature get the one-shot entrance (an IntersectionObserver adds .is-in once).
 */
export default function CtaBand({ href }: { href: string }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    el.classList.add("cb-js");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("is-in");
      return;
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          el.classList.add("is-in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -14% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={root} data-nolift className="cb relative px-3 py-10 sm:px-6 md:py-14">
      <div className="cb-panel relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-[#16a34a]/15 bg-[linear-gradient(135deg,#f0fdf6_0%,#ffffff_46%,#fefce8_100%)] shadow-[0_50px_100px_-60px_rgba(20,83,45,0.7)] sm:rounded-[2.75rem]">
        <span aria-hidden className="pointer-events-none absolute inset-0 opacity-50 [background-image:radial-gradient(rgba(22,163,74,0.14)_1px,transparent_1.2px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_70%_40%,#000,transparent_75%)]" />
        <span aria-hidden className="cb-glow pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(250,204,21,0.22),transparent_70%)]" />

        <div className="relative grid items-center gap-x-10 gap-y-9 px-5 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1.2fr_0.8fr] lg:px-14">
          {/* the headline spans both columns so it fits on one line and the orbit starts level with the cards */}
          <div className="lg:col-span-2">
            <p className="cb-r cb-pill inline-flex items-center gap-2 rounded-full border border-[#14532d]/10 bg-white px-4 py-1.5 text-sm font-semibold text-[#15803d] shadow-sm" style={{ ["--d" as string]: "0s" }}>
              <span className="h-1.5 w-1.5 rounded-full bg-[#eab308]" />
              Let&apos;s build
            </p>
            <h2 className="cb-r mt-5 font-display text-[clamp(2.4rem,5.6vw,4.9rem)] leading-[0.98] tracking-[-0.02em] text-[#0a2417] lg:whitespace-nowrap lg:text-[clamp(2.4rem,4.1vw,4.4rem)]" style={{ ["--d" as string]: "0.08s" }}>
              {["We", "build", "your", "future", "with"].map((w, i) => (
                <Fragment key={w}>
                  <span className="cb-w inline-block" style={{ ["--w" as string]: i }}>{w}</span>{" "}
                </Fragment>
              ))}
              <span className="cb-w cb-grad inline-block whitespace-nowrap" style={{ ["--w" as string]: 5 }}>AI &amp; ERP</span>
            </h2>
          </div>

          <div>
            <ul className="grid gap-3.5 sm:grid-cols-2">
              {CARDS.map((c, i) => (
                <li key={c.t} className="cb-r cb-card group relative overflow-hidden rounded-2xl border border-[#0a2417]/[0.07] bg-white p-4 shadow-[0_18px_40px_-30px_rgba(20,83,45,0.6)]" style={{ ["--d" as string]: `${0.2 + i * 0.1}s`, ["--i" as string]: i, ["--c" as string]: c.c, ["--c2" as string]: c.c2 }}>
                  <span aria-hidden className="cb-bar absolute inset-x-0 top-0 h-[3px]" />
                  <span className="flex items-center gap-3.5">
                    <span className="cb-ico relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white">
                      <svg viewBox="0 0 24 24" className="relative h-[1.35rem] w-[1.35rem]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d={c.i} />
                      </svg>
                    </span>
                    <span>
                      <span className="block font-display text-[1.18rem] font-semibold leading-tight text-[#0a2417]">{c.t}</span>
                      <span className="mt-0.5 block text-[0.84rem] leading-snug text-[#0a2417]/60">{c.d}</span>
                    </span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="cb-r cb-cta-row mt-9 flex flex-wrap items-center gap-4" style={{ ["--d" as string]: "0.65s" }}>
              <Link href={href} className="cb-cta group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-[linear-gradient(110deg,#14532d,#16a34a)] py-2.5 pl-7 pr-2.5 text-[0.95rem] font-bold text-white shadow-[0_22px_44px_-18px_rgba(20,83,45,0.9)] transition-transform duration-500 hover:-translate-y-1">
                <span aria-hidden className="cb-shine pointer-events-none absolute inset-y-0 left-0 w-1/3" />
                <span className="relative">Get Started Now</span>
                <span className="relative grid h-10 w-10 place-items-center rounded-full bg-white text-[#14532d] transition-transform duration-500 group-hover:translate-x-1 group-hover:-rotate-45">→</span>
              </Link>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0a2417]/60">
                <span className="cb-live relative h-2 w-2 rounded-full bg-[#22c55e]" />
                We reply within one working day
              </span>
            </div>
          </div>

          {/* what we build, in orbit */}
          <div aria-hidden className="cb-r cb-orb relative mx-auto aspect-square w-full max-w-[26rem]" style={{ ["--d" as string]: "0.3s" }}>
            <span className="absolute inset-[4%] rounded-full border border-[#16a34a]/15" />
            <span className="absolute inset-[22%] rounded-full border border-[#eab308]/25" />
            <span className="cb-orbit absolute inset-[12%] rounded-full border border-dashed border-[#16a34a]/30">
              {SATS.map((s, i) => (
                <span key={s.l} className={`absolute -translate-x-1/2 -translate-y-1/2 ${["left-1/2 top-0", "left-full top-1/2", "left-1/2 top-full", "left-0 top-1/2"][i]}`}>
                  <span className="cb-sat-in flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white py-1.5 pl-1.5 pr-3 shadow-[0_16px_30px_-14px_rgba(20,83,45,0.6)] ring-1 ring-black/5">
                    <span className="grid h-7 w-7 place-items-center rounded-full text-white" style={{ background: s.c }}>
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d={s.d} />
                      </svg>
                    </span>
                    <span className="font-display text-[0.8rem] font-semibold text-[#0a2417]">{s.l}</span>
                  </span>
                </span>
              ))}
            </span>
            <div className="absolute left-1/2 top-1/2 grid aspect-square w-[40%] -translate-x-1/2 -translate-y-1/2 place-items-center">
              <span className="cb-ping absolute inset-0 rounded-full border border-[#22c55e]/50" />
              <span className="cb-ping absolute inset-0 rounded-full border border-[#eab308]/50" style={{ animationDelay: "1.3s" }} />
              <span className="cb-ring absolute -inset-[7%] rounded-full" />
              <span className="relative grid h-full w-full place-items-center rounded-full bg-white shadow-[0_24px_50px_-22px_rgba(20,83,45,0.7)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/brand/netkathir-emblem.webp" alt="" className="h-[68%] w-[68%] object-contain" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
