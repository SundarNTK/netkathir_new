"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { PRODUCTS } from "@/lib/data";
import { contactHref } from "@/lib/contactLink";
import { GobytDevices } from "./Showcase";

type Spec = {
  id: string;
  /** brand colours: panel tint, accent, and the colour cycle for feature cards / postcards */
  a: string;
  b: string;
  cycle: string[];
  line: string;
  /** one icon path per feature, in the order of lib/data.ts */
  icons: string[];
  metaIcons: string[];
};

const I = {
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6",
  list: "M4 6h16M4 12h16M4 18h10",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm10 3-5-5",
  share: "M4 12v7h16v-7M12 16V4m0 0L8 8m4-4 4 4",
  box: "M3 8l9-5 9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8",
  wrench: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6z",
  wallet: "M3 7h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H3V7zM3 7V5a2 2 0 0 1 2-2h12M16 13h.01",
  dash: "M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  leave: "M4 6h16v14H4V6zm0 4h16M8 3v4m8-4v4M9 15l2 2 4-4",
  userplus: "M15 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M16 11h6",
  trend: "M4 18l6-6 4 4 6-8M14 8h6v6",
  door: "M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M4 21h16M14 12h.01",
  mega: "M3 11v3l12 5V6L3 11zM15 8a4 4 0 0 1 0 8M7 14v5",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  device: "M7 2h10v20H7V2zm4 17h2",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9S14.5 18.3 12 21c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z",
  talk: "M21 12a8 8 0 0 1-8 8H8l-5 3V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8zM8 10h8M8 14h5",
  stamp: "M5 21h14M7 17h10l-1-4H8l-1 4zm2-4V9a3 3 0 1 1 6 0v4",
  wifi: "M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01",
};

const SPECS: Record<string, Spec> = {
  "Garage Bill": {
    id: "garage-bill",
    a: "#15803d",
    b: "#ca8a04",
    cycle: ["#15803d", "#ca8a04", "#0284c7"],
    line: "Billing built for the workshop floor",
    icons: [I.receipt, I.list, I.search, I.share, I.box, I.wrench, I.wallet, I.dash],
    metaIcons: [I.device, I.wrench, I.receipt],
  },
  HRMS: {
    id: "hrms",
    a: "#059669",
    b: "#7c3aed",
    cycle: ["#059669", "#7c3aed", "#0ea5e9"],
    line: "One platform for your people",
    icons: [I.clock, I.leave, I.wallet, I.userplus, I.trend, I.door, I.mega, I.chart],
    metaIcons: [I.device, I.leave, I.wifi],
  },
};

const Icon = ({ d, className = "h-5 w-5" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

/**
 * A product story on /products for Garage Bill and HRMS, in the same shape as the GoByt one: the real web dashboard in a laptop,
 * the real app screens in phones, the features as stops on a route, the benefits as postcards. One IntersectionObserver reveals
 * each block once; the route is the only thing tied to scroll (a single CSS variable written per frame).
 * Content is readable without JavaScript: the hidden "before" states only apply once .gbs-js is set.
 */
export default function ProductStory({ name }: { name: "Garage Bill" | "HRMS" }) {
  const root = useRef<HTMLElement>(null);
  const p = PRODUCTS.find((x) => x.name === name)!;
  const spec = SPECS[name];
  const features = p.features ?? [];
  const benefits = p.benefits ?? [];
  const meta = p.meta ?? [];

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.classList.add("gbs-js");
    const targets = Array.from(el.querySelectorAll<HTMLElement>("[data-gbs]"));
    const show = (t: Element) => t.classList.add("is-in");
    let io: IntersectionObserver | undefined;
    if (reduce) targets.forEach(show);
    else {
      io = new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (!e.isIntersecting) return;
            show(e.target);
            io?.unobserve(e.target);
          }),
        { rootMargin: "0px 0px -14% 0px", threshold: 0.05 }
      );
      targets.forEach((t) => (t.getBoundingClientRect().top < window.innerHeight * 0.86 ? show(t) : io!.observe(t)));
    }
    const trip = el.querySelector<HTMLElement>("[data-gbs-trip]");
    let raf = 0;
    const update = () => {
      raf = 0;
      if (!trip) return;
      const r = trip.getBoundingClientRect();
      const q = Math.min(1, Math.max(0, (window.innerHeight * 0.7 - r.top) / Math.max(1, r.height)));
      trip.style.setProperty("--route", reduce ? "1" : q.toFixed(4));
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      io?.disconnect();
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      cancelAnimationFrame(raf);
      el.classList.remove("gbs-js");
    };
  }, []);


  // sections that are off screen do not animate (every product section runs floating phones, orbiting rings and sweeping light all the time otherwise)
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { el.dataset.live = e.isIntersecting ? "1" : "0"; }, { rootMargin: "160px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const phones = (p.phones ?? []) as string[];
  const web = p.web ?? "";

  return (
    <section ref={root} id={spec.id} className="gbs pd relative scroll-mt-28 px-3 py-10 sm:px-6 md:py-16" style={{ ["--pa" as string]: spec.a, ["--pb" as string]: spec.b }}>
      <div className="pd-panel relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-[color:var(--pa)]/15 shadow-[0_50px_100px_-60px_rgba(10,36,23,0.6)] sm:rounded-[2.75rem]">
        <span aria-hidden className="pointer-events-none absolute inset-0 opacity-50 [background-image:radial-gradient(rgba(10,36,23,0.1)_1px,transparent_1.2px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_72%_40%,#000,transparent_72%)]" />

        {/* ── corner badge ── */}
        <span className="gb-badge absolute left-4 top-4 z-20 inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#16a34a] py-1.5 pl-2.5 pr-4 text-[0.7rem] font-extrabold uppercase tracking-[0.2em] text-white shadow-[0_12px_26px_-10px_rgba(22,163,74,0.8)] sm:left-6 sm:top-6">
          <span aria-hidden className="relative grid h-2.5 w-2.5 place-items-center">
            <span className="gb-badge-ping absolute inset-0 rounded-full bg-white" />
            <span className="relative h-2 w-2 rounded-full bg-white" />
          </span>
          Live now
          <span aria-hidden className="gb-badge-shine pointer-events-none absolute inset-y-0 left-0 w-1/3" />
        </span>

        {/* ── intro ── */}
        <div className="relative grid grid-cols-[minmax(0,1fr)] items-center gap-6 px-5 pb-4 pt-16 sm:px-10 sm:pt-16 lg:grid-cols-[1fr_1.05fr] lg:items-start lg:gap-10 lg:px-14 lg:pt-14">
          <div data-gbs className="gbs-rise relative z-10 min-w-0 lg:pt-6">
            <div className="pd-brand relative mt-5 flex w-fit max-w-full items-center gap-4 rounded-[1.6rem] bg-white p-3 pr-6 shadow-[0_24px_50px_-26px_rgba(10,36,23,0.5)]">
              <span aria-hidden className="pd-ring pointer-events-none absolute inset-0 rounded-[inherit]" />
              {name === "HRMS" ? (
                <span className="relative flex items-center gap-3 sm:gap-4">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[1.1rem] border border-[#0a2417]/10 bg-white p-2 shadow-sm sm:h-[4.5rem] sm:w-[4.5rem]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/images/brand/netkathir-icon.webp" alt="Netkathir" className="h-full w-full object-contain" />
                  </span>
                  <span>
                    <span className="flex items-center gap-2.5">
                      <span className="font-display text-[clamp(1.7rem,3vw,2.4rem)] font-extrabold leading-none tracking-tight text-[#0a2417]">Netkathir</span>
                      <span className="rounded-lg bg-[#16a34a] px-2.5 py-1 font-display text-sm font-extrabold uppercase tracking-wider text-white sm:text-base">HRMS</span>
                    </span>
                    <span className="mt-1.5 block text-[0.82rem] font-semibold text-[#0a2417]/60">{spec.line}</span>
                  </span>
                </span>
              ) : (
                <>
                  <span className="relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-[1.1rem] bg-[color:var(--pa)]/10 sm:h-[4.5rem] sm:w-[4.5rem]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.icon} alt={`${name} logo`} className="h-full w-full object-cover" />
                  </span>
                  <span className="relative">
                    <span className="pd-name block font-display text-[clamp(2rem,3.4vw,2.8rem)] font-extrabold leading-none tracking-tight">{name}</span>
                    <span className="mt-1.5 block text-[0.82rem] font-semibold text-[#0a2417]/60">{spec.line}</span>
                  </span>
                </>
              )}
            </div>

            <h2 className="mt-7 font-display text-[clamp(2.1rem,4.6vw,3.8rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-[#0a2417]">
              {p.line.split(" ").slice(0, -1).join(" ")} <span className="pd-grad">{p.line.split(" ").slice(-1)[0]}</span>
            </h2>
            <p className="mt-5 max-w-xl text-[1.05rem] leading-relaxed text-[#0a2417]/75">{p.text}</p>

            <ul className="mt-6 flex flex-wrap gap-2.5">
              {meta.map((m, i) => (
                <li key={m} className="inline-flex items-center gap-2 rounded-full border border-white bg-white/90 py-1.5 pl-1.5 pr-4 text-sm font-semibold text-[#0a2417] shadow-[0_10px_24px_-16px_rgba(10,36,23,0.5)]">
                  <span className="grid h-7 w-7 place-items-center rounded-full text-white" style={{ background: spec.cycle[i % spec.cycle.length] }}>
                    <Icon d={spec.metaIcons[i % spec.metaIcons.length]} className="h-3.5 w-3.5" />
                  </span>
                  {m}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={contactHref({ service: "SaaS Product Development", message: `I'd like to request a demo of ${name}.` })} className="pd-cta group relative inline-flex items-center gap-3 overflow-hidden rounded-full py-2 pl-6 pr-2 text-sm font-extrabold text-white shadow-[0_18px_36px_-14px_rgba(10,36,23,0.7)] transition-transform duration-500 hover:-translate-y-1">
                <span aria-hidden className="gb-cta-shine pointer-events-none absolute inset-y-0 left-0 w-1/3" />
                <span className="relative">Request a demo</span>
                <span className="relative grid h-9 w-9 place-items-center rounded-full bg-white text-[color:var(--pa)] transition-transform duration-500 group-hover:translate-x-1 group-hover:-rotate-45">→</span>
              </Link>
              <Link href={contactHref({ service: "SaaS Product Development", message: `I'd like to know more about ${name}.` })} className="group inline-flex items-center gap-2 rounded-full border border-[#0a2417]/12 bg-white py-2 pl-2 pr-5 text-sm font-bold text-[#0a2417] transition-all duration-300 hover:-translate-y-1 hover:border-[color:var(--pa)]/40">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[color:var(--pa)]/10 text-[color:var(--pa)] transition-transform duration-500 group-hover:rotate-[-8deg]">
                  <Icon d={I.talk} className="h-[1.1rem] w-[1.1rem]" />
                </span>
                Talk to us
              </Link>
            </div>

            <div className="gb-story relative mt-8 flex gap-4 overflow-hidden rounded-[1.4rem] border border-[color:var(--pa)]/15 bg-white/80 p-5 pl-6 shadow-[0_22px_44px_-30px_rgba(10,36,23,0.45)] sm:gap-5">
              <span aria-hidden className="gb-story-bar absolute inset-y-4 left-0 w-[3px] origin-top rounded-full" style={{ background: "linear-gradient(to bottom, var(--pa), var(--pb))" }} />
              <span aria-hidden className="gb-story-shine pointer-events-none absolute inset-y-0 left-0 w-1/3" />
              <span className="gb-story-ico grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[color:var(--pa)]/10 text-[color:var(--pa)]">
                <Icon d={I.globe} className="h-5 w-5" />
              </span>
              <p className="text-[0.95rem] leading-[1.75] text-[#0a2417]/75">{p.detail}</p>
            </div>
          </div>

          {/* the real screens */}
          <div data-gbs className="gbs-fan group/fan relative mx-auto w-full max-w-[40rem]">
            <span aria-hidden className="pd-sun absolute left-1/2 top-1/2 aspect-square w-[95%] -translate-x-1/2 -translate-y-1/2 rounded-full" />
            <span aria-hidden className="gb-spin absolute left-1/2 top-1/2 aspect-square w-[78%] rounded-full border border-dashed border-[color:var(--pa)]/30" />
            <GobytDevices web={web} shots={phones} name={name} wide />
          </div>
        </div>

        {/* ── features: stops on a route ── */}
        <div className="relative px-5 pb-6 pt-14 sm:px-10 lg:px-14">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[0.7rem] font-bold uppercase tracking-[0.3em] text-[color:var(--pb)]">What it covers</p>
              <h3 className="mt-2 font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-semibold leading-tight text-[#0a2417]">What you can do with {name}</h3>
            </div>
            <span className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-[#0a2417]/40">{features.length} modules</span>
          </div>

          <ol data-gbs-trip className="gbs-trip relative grid gap-5 md:grid-cols-2 md:gap-x-20 md:gap-y-6">
            <span aria-hidden className="pointer-events-none absolute bottom-0 left-[1.15rem] top-0 w-[3px] md:left-1/2 md:-translate-x-1/2">
              <span className="absolute inset-0 rounded-full [background:repeating-linear-gradient(to_bottom,rgba(10,36,23,0.2)_0_8px,transparent_8px_16px)]" />
              <span className="gbs-route absolute inset-x-0 top-0 h-full origin-top rounded-full" style={{ background: `linear-gradient(to bottom, ${spec.cycle[0]}, ${spec.cycle[1]} 55%, ${spec.cycle[2]})` }} />
            </span>
            {features.map((f, i) => {
              const tone = spec.cycle[i % spec.cycle.length];
              return (
                <li key={f.title} data-gbs className={`gbs-stop relative pl-12 md:pl-0 ${i % 2 ? "md:col-start-2 md:mt-16" : "md:col-start-1"}`} style={{ ["--tone" as string]: tone, ["--i" as string]: i % 2 }}>
                  <span aria-hidden className={`gbs-dot absolute left-[1.3rem] top-6 z-10 grid h-6 w-6 -translate-x-1/2 place-items-center rounded-full border-[3px] border-white md:top-7 ${i % 2 ? "md:-left-10" : "md:left-auto md:-right-[3.25rem] md:translate-x-0"}`} />
                  <div className="gbs-card group relative overflow-hidden rounded-[1.4rem] border border-[#0b2233]/[0.07] bg-white p-5 shadow-[0_22px_50px_-34px_rgba(10,36,23,0.6)] sm:p-6">
                    <span aria-hidden className="gbs-card-bar absolute inset-x-0 top-0 h-1 origin-left" />
                    <div className="flex items-start gap-4">
                      <span className="gbs-ico grid h-12 w-12 shrink-0 place-items-center rounded-2xl">
                        <Icon d={spec.icons[i % spec.icons.length]} className="h-6 w-6" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-[0.62rem] font-bold uppercase tracking-[0.28em] text-[color:var(--tone)]">Module {String(i + 1).padStart(2, "0")}</p>
                        <h4 className="mt-1 font-display text-lg font-semibold leading-snug text-[#0b2233]">{f.title}</h4>
                        <p className="mt-1.5 text-[0.92rem] leading-relaxed text-[#0b2233]/65">{f.text}</p>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* ── benefits: postcards ── */}
        <div className="relative px-5 pb-12 pt-10 sm:px-10 sm:pb-14 lg:px-14">
          <p className="mb-6 font-mono text-[0.7rem] font-bold uppercase tracking-[0.3em] text-[color:var(--pa)]">Why it helps</p>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((b, i) => (
              <li key={b} data-gbs className="gbs-card-post relative rounded-[1.2rem] bg-white p-5 pt-6 shadow-[0_26px_50px_-30px_rgba(10,36,23,0.5)]" style={{ ["--i" as string]: i, ["--tone" as string]: spec.cycle[i % spec.cycle.length] }}>
                <span aria-hidden className="absolute inset-2 rounded-[0.9rem] border border-dashed border-[#0b2233]/10" />
                <span aria-hidden className="gbs-stamp absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-lg border-2 border-dashed text-[color:var(--tone)]" style={{ borderColor: "var(--tone)" }}>
                  <Icon d={I.stamp} className="h-5 w-5" />
                </span>
                <span className="relative block font-mono text-[0.62rem] font-bold uppercase tracking-[0.25em] text-[color:var(--tone)]">Benefit {String(i + 1).padStart(2, "0")}</span>
                <span className="relative mt-3 block pr-10 text-[0.98rem] font-semibold leading-snug text-[#0b2233]">{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
