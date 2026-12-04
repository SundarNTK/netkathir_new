"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { PRODUCTS } from "@/lib/data";
import { contactHref } from "@/lib/contactLink";
import { GobytDevices, PlayStoreIcon } from "./Showcase";

const GOBYT = PRODUCTS.find((p) => p.name === "GoByt")!;

const P = {
  pin: "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7l1-8z",
  cal: "M4 6h16v14H4V6zm0 4h16M8 3v4m8-4v4",
  food: "M6 3v8a3 3 0 0 0 6 0V3M9 3v18M17 3c-2 2-2 6 0 8v10",
  bike: "M5.5 17.5a3.5 3.5 0 1 0 0-.01M18.5 17.5a3.5 3.5 0 1 0 0-.01M5.5 17.5 9 10h6l3.5 7.5M9 10 7.5 6H5m10 4-2-4h3",
  near: "M12 2v3m0 14v3M2 12h3m14 0h3M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0-3a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm10 3-5-5",
  route: "M6 19a2 2 0 1 0 0-.01M18 5a2 2 0 1 0 0-.01M6 17V9a4 4 0 0 1 4-4h2M18 7v8a4 4 0 0 1-4 4h-2",
  heart: "M12 21s-8-5.5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.5-8 11-8 11z",
  talk: "M21 12a8 8 0 0 1-8 8H8l-5 3V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8zM8 10h8M8 14h5",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9S14.5 18.3 12 21c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z",
  device: "M7 2h10v20H7V2zm4 17h2",
  compass: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm3.5-12.5-2 5-5 2 2-5 5-2z",
  stamp: "M5 21h14M7 17h10l-1-4H8l-1 4zm2-4V9a3 3 0 1 1 6 0v4",
  arrow: "M5 12h14M13 6l6 6-6 6",
  lighthouse: "M10 21l1-12h2l1 12M9 9h6M10 9l1-4h2l1 4M12 3v2M6 6l2 1M18 6l-2 1",
};
// one icon per feature, in the order of lib/data.ts
const FEATURE_ICONS = [P.pin, P.bolt, P.cal, P.food, P.bike, P.near, P.search, P.route, P.heart, P.talk];
const TONES = ["#15504f", "#ff6a00", "#0a3a7a"];
const META_ICONS: Record<string, string> = { "Web & Android": P.device, Pondicherry: P.pin, "Travel & tourism": P.compass };

const Icon = ({ d, className = "h-5 w-5" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

/**
 * The GoByt story on /products, in GoByt's own colours (teal #15504f, navy #0a3a7a, lighthouse orange #ff6a00).
 * Motion: the lighthouse beam sweeps the panel; the website scrolls inside a laptop; the features are stops on a route
 * that draws itself with the scroll (each pin lights up as the route reaches it); the benefits are tilted postcards.
 * Content is server-rendered and readable without JS — the hidden "before" states only apply once .gbs-js is set.
 */
export default function GobytStory() {
  const root = useRef<HTMLElement>(null);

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

    // the itinerary route draws with the scroll: 0 when its top reaches 70% of the screen, 1 at its bottom
    const trip = el.querySelector<HTMLElement>("[data-gbs-trip]");
    let raf = 0;
    const update = () => {
      raf = 0;
      if (!trip) return;
      const r = trip.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.7 - r.top) / Math.max(1, r.height)));
      trip.style.setProperty("--route", reduce ? "1" : p.toFixed(4));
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

  const p = GOBYT;
  const meta = p.meta ?? [];
  const features = p.features ?? [];
  const benefits = p.benefits ?? [];
  const [lineA, lineB] = p.line.split(". ").map((s, i, a) => (i < a.length - 1 ? `${s}.` : s));

  return (
    <section ref={root} id="gobyt" className="gbs relative scroll-mt-28 px-3 py-10 sm:px-6 md:py-16">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-[#15504f]/10 bg-[linear-gradient(160deg,#fff8ef_0%,#fbfaf5_45%,#eef5ff_100%)] shadow-[0_50px_100px_-60px_rgba(10,58,122,0.6)] sm:rounded-[2.75rem]">
        {/* map contours + lighthouse beam */}
        <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full opacity-70" viewBox="0 0 1200 800" fill="none" preserveAspectRatio="none">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path key={i} d={`M-50 ${80 + i * 110} C 220 ${20 + i * 110}, 380 ${230 + i * 100}, 640 ${120 + i * 110} S 1000 ${40 + i * 100}, 1260 ${160 + i * 110}`} stroke="#15504f" strokeOpacity=".07" strokeWidth="1.3" />
          ))}
        </svg>
        <span aria-hidden className="pointer-events-none absolute left-[10%] top-40 h-0 w-0">
          <span className="gb-beam absolute left-1/2 top-1/2 h-[150vmax] w-[150vmax] rounded-full" />
        </span>

        {/* ── corner badge ── */}
        <span className="gb-badge absolute left-4 top-4 z-20 inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#16a34a] py-1.5 pl-2.5 pr-4 text-[0.7rem] font-extrabold uppercase tracking-[0.2em] text-white shadow-[0_12px_26px_-10px_rgba(22,163,74,0.8)] sm:left-6 sm:top-6">
          <span aria-hidden className="relative grid h-2.5 w-2.5 place-items-center">
            <span className="gb-badge-ping absolute inset-0 rounded-full bg-white" />
            <span className="relative h-2 w-2 rounded-full bg-white" />
          </span>
          {p.tag}
          <span aria-hidden className="gb-badge-shine pointer-events-none absolute inset-y-0 left-0 w-1/3" />
        </span>

        {/* ── intro ── */}
        <div className="relative grid grid-cols-[minmax(0,1fr)] items-center gap-6 px-5 pb-4 pt-16 sm:px-10 sm:pt-16 lg:grid-cols-[1fr_1fr] lg:items-start lg:gap-10 lg:px-14 lg:pt-14">
          <div data-gbs className="gbs-rise relative z-10 min-w-0 lg:pt-6">
            <div className="gbs-brand relative mt-5 inline-flex max-w-full items-center gap-4 rounded-[1.6rem] bg-white p-3 shadow-[0_24px_50px_-26px_rgba(10,58,122,0.55)]">
              <span aria-hidden className="gb-brand-ring pointer-events-none absolute inset-0 rounded-[inherit]" />
              <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"><span className="gb-brand-shine absolute inset-y-0 left-0 w-1/4" /></span>
              <span aria-hidden className="gb-sonar pointer-events-none absolute inset-0 rounded-[inherit]" />
              <span aria-hidden className="gb-sonar gb-sonar-b pointer-events-none absolute inset-0 rounded-[inherit]" />
              <span className="gb-beam-plate relative grid shrink-0 place-items-center overflow-hidden rounded-[1.1rem] bg-[#fff8ef] px-3 py-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt={`${p.name} logo`} width={180} height={73} className="h-14 w-auto sm:h-[4.5rem]" />
              </span>
            </div>

            <h2 className="mt-7 font-display text-[clamp(2.1rem,4.6vw,3.8rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-[#0b2233]">
              {lineA} <span className="gbs-grad">{lineB}</span>
            </h2>
            <p className="mt-5 max-w-xl text-[1.05rem] leading-relaxed text-[#0b2233]/75">{p.text}</p>

            <ul className="mt-6 flex flex-wrap gap-2.5">
              {meta.map((m, i) => (
                <li key={m} className="inline-flex items-center gap-2 rounded-full border border-white bg-white/90 py-1.5 pl-1.5 pr-4 text-sm font-semibold text-[#0b2233] shadow-[0_10px_24px_-16px_rgba(10,58,122,0.6)]">
                  <span className="grid h-7 w-7 place-items-center rounded-full text-white" style={{ background: TONES[i % TONES.length] }}>
                    <Icon d={META_ICONS[m] ?? P.pin} className="h-3.5 w-3.5" />
                  </span>
                  {m}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href={p.site} target="_blank" rel="noopener noreferrer" className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-[linear-gradient(110deg,#0a3a7a,#15504f)] py-2 pl-2 pr-6 text-sm font-extrabold text-white shadow-[0_18px_36px_-14px_rgba(10,58,122,0.75)] transition-transform duration-500 hover:-translate-y-1">
                <span aria-hidden className="gb-cta-shine pointer-events-none absolute inset-y-0 left-0 w-1/3" />
                <span className="relative grid h-9 w-9 place-items-center rounded-full bg-white/15 ring-1 ring-white/25 transition-transform duration-500 group-hover:rotate-[-12deg]">
                  <Icon d={P.globe} className="h-[1.1rem] w-[1.1rem]" />
                </span>
                <span className="relative">Visit {p.name}</span>
              </a>
              <a href={p.play} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-3 rounded-full bg-[#0b1b2b] py-2 pl-2 pr-5 text-white shadow-[0_18px_36px_-16px_rgba(11,27,43,0.8)] transition-transform duration-500 hover:-translate-y-1">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-white transition-transform duration-500 group-hover:scale-110">
                  <PlayStoreIcon className="h-[1.1rem] w-[1.1rem]" />
                </span>
                <span className="leading-tight">
                  <span className="block text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-white/60">Get it on</span>
                  <span className="block text-sm font-bold">Google Play</span>
                </span>
              </a>
              <Link href={contactHref({ service: "SaaS Product Development", message: `I'd like to know more about ${p.name}.` })} className="group inline-flex items-center gap-2 rounded-full border border-[#0a3a7a]/15 bg-white py-2 pl-2 pr-5 text-sm font-bold text-[#0a3a7a] transition-all duration-300 hover:-translate-y-1 hover:border-[#ff6a00]/40">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[#fff1e6] text-[#ff6a00] transition-transform duration-500 group-hover:rotate-[-8deg]">
                  <Icon d={P.talk} className="h-[1.1rem] w-[1.1rem]" />
                </span>
                Talk to us
              </Link>
            </div>

            {/* the story, in the space beside the phones */}
            <div className="gb-story relative mt-8 flex gap-4 overflow-hidden rounded-[1.4rem] border border-[#ff6a00]/15 bg-white/80 p-5 pl-6 shadow-[0_22px_44px_-30px_rgba(10,58,122,0.45)] sm:gap-5">
              <span aria-hidden className="gb-story-bar absolute inset-y-4 left-0 w-[3px] origin-top rounded-full bg-gradient-to-b from-[#ff6a00] to-[#0a3a7a]" />
              <span aria-hidden className="gb-story-shine pointer-events-none absolute inset-y-0 left-0 w-1/3" />
              <span className="gb-story-ico grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#fff1e6] text-[#ff6a00]">
                <Icon d={P.lighthouse} className="h-5 w-5" />
              </span>
              <p className="text-[0.95rem] leading-[1.75] text-[#0b2233]/75">{p.detail}</p>
            </div>
          </div>

          {/* the website, scrolling inside a laptop */}
          <div data-gbs className="gbs-fan relative mx-auto w-full max-w-[40rem]">
            <span aria-hidden className="gb-sun absolute left-1/2 top-[42%] aspect-square w-[88%] -translate-x-1/2 -translate-y-1/2 rounded-full" />
            <span aria-hidden className="gb-spin absolute left-1/2 top-[42%] aspect-square w-[72%] rounded-full border border-dashed border-[#ff6a00]/30" />
            <GobytDevices web={p.web ?? "/images/gobyt/gobyt_web_1280.webp"} shots={p.shots} />
            {[
              { x: "4%", y: "10%", c: "#15504f", k: 0 },
              { x: "96%", y: "16%", c: "#ff6a00", k: 1 },
              { x: "90%", y: "78%", c: "#0a3a7a", k: 2 },
            ].map((pin) => (
              <span key={pin.k} aria-hidden className="gbs-pin absolute z-20" style={{ left: pin.x, top: pin.y, ["--k" as string]: pin.k }}>
                <svg viewBox="0 0 24 30" className="h-9 w-7 drop-shadow-[0_8px_8px_rgba(0,0,0,0.25)]">
                  <path d="M12 29s-10-9-10-17a10 10 0 0 1 20 0c0 8-10 17-10 17z" fill={pin.c} />
                  <circle cx="12" cy="12" r="4" fill="#fff" />
                </svg>
              </span>
            ))}
          </div>
        </div>

        {/* ── features: a trip itinerary ── */}
        <div className="relative px-5 pb-6 pt-14 sm:px-10 lg:px-14">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[0.7rem] font-bold uppercase tracking-[0.3em] text-[#ff6a00]">Your trip, stop by stop</p>
              <h3 className="mt-2 font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-semibold leading-tight text-[#0b2233]">What you can do with {p.name}</h3>
            </div>
            <span className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-[#15504f]/50">{features.length} stops</span>
          </div>

          <ol data-gbs-trip className="gbs-trip relative grid gap-5 md:grid-cols-2 md:gap-x-20 md:gap-y-6">
            {/* the route: a dashed track, and the travelled part drawing over it */}
            <span aria-hidden className="pointer-events-none absolute bottom-0 left-[1.15rem] top-0 w-[3px] md:left-1/2 md:-translate-x-1/2">
              <span className="absolute inset-0 rounded-full [background:repeating-linear-gradient(to_bottom,rgba(21,80,79,0.22)_0_8px,transparent_8px_16px)]" />
              <span className="gbs-route absolute inset-x-0 top-0 h-full origin-top rounded-full bg-[linear-gradient(to_bottom,#15504f,#0a3a7a_50%,#ff6a00)]" />
            </span>
            {features.map((f, i) => {
              const tone = TONES[i % TONES.length];
              return (
                <li key={f.title} data-gbs className={`gbs-stop relative pl-12 md:pl-0 ${i % 2 ? "md:col-start-2 md:mt-16" : "md:col-start-1"}`} style={{ ["--tone" as string]: tone, ["--i" as string]: i % 2 }}>
                  {/* the stop's pin on the route */}
                  <span aria-hidden className={`gbs-dot absolute left-[1.3rem] top-6 z-10 grid h-6 w-6 -translate-x-1/2 place-items-center rounded-full border-[3px] border-white md:top-7 ${i % 2 ? "md:-left-10" : "md:left-auto md:-right-[3.25rem] md:translate-x-0"}`} />
                  <div className="gbs-card group relative overflow-hidden rounded-[1.4rem] border border-[#0b2233]/[0.07] bg-white p-5 shadow-[0_22px_50px_-34px_rgba(10,58,122,0.6)] sm:p-6">
                    <span aria-hidden className="gbs-card-bar absolute inset-x-0 top-0 h-1 origin-left" />
                    <div className="flex items-start gap-4">
                      <span className="gbs-ico grid h-12 w-12 shrink-0 place-items-center rounded-2xl">
                        <Icon d={FEATURE_ICONS[i] ?? P.pin} className="h-6 w-6" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-[0.62rem] font-bold uppercase tracking-[0.28em] text-[color:var(--tone)]">Stop {String(i + 1).padStart(2, "0")}</p>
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
          <p className="mb-6 font-mono text-[0.7rem] font-bold uppercase tracking-[0.3em] text-[#0a3a7a]">Why it helps</p>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((b, i) => (
              <li key={b} data-gbs className="gbs-card-post relative rounded-[1.2rem] bg-white p-5 pt-6 shadow-[0_26px_50px_-30px_rgba(10,58,122,0.55)]" style={{ ["--i" as string]: i, ["--tone" as string]: TONES[i % TONES.length] }}>
                <span aria-hidden className="absolute inset-2 rounded-[0.9rem] border border-dashed border-[#0b2233]/10" />
                <span aria-hidden className="gbs-stamp absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-lg border-2 border-dashed text-[color:var(--tone)]" style={{ borderColor: "var(--tone)" }}>
                  <Icon d={P.stamp} className="h-5 w-5" />
                </span>
                <span className="relative block font-mono text-[0.62rem] font-bold uppercase tracking-[0.25em] text-[color:var(--tone)]">Postcard {String(i + 1).padStart(2, "0")}</span>
                <span className="relative mt-3 block pr-10 text-[0.98rem] font-semibold leading-snug text-[#0b2233]">{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
