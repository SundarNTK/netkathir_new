"use client";

import { useEffect, useRef, useState } from "react";
import { PRODUCTS } from "@/lib/data";

/** Copies the link to one product's section on this page, so it can be shared. */
function CopyLink({ id, name }: { id: string; name: string }) {
  const [done, setDone] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    const url = `${location.origin}/products#${id}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const t = document.createElement("textarea");
      t.value = url;
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setDone(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDone(false), 1800);
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy link to ${name}`}
      data-done={done ? "" : undefined}
      className="lp-copy relative z-10 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[0.7rem] font-semibold text-[#0a2417]/70 ring-1 ring-[#0a2417]/12 transition hover:text-[color:var(--a)] hover:ring-[color:var(--a)]"
    >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {done ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />}
      </svg>
      <span aria-live="polite">{done ? "Copied" : "Copy link"}</span>
    </button>
  );
}

const TONES: Record<string, [string, string, string]> = {
  GoByt: ["#15504f", "#ff6a00", "gobyt"],
  "Garage Bill": ["#15803d", "#ca8a04", "garage-bill"],
  HRMS: ["#059669", "#7c3aed", "hrms"],
};

/**
 * Top of /products: the live products as three cards with their real screens (web in a screen, the app in a phone) and a glowing
 * LIVE badge. All three are live, so nothing here is a progress bar or tied to scroll: the cards rise in once, in sequence, and
 * clicking one glides to that product's section below.
 */
export default function LiveProducts() {
  const root = useRef<HTMLDivElement>(null);
  const live = PRODUCTS.filter((p) => TONES[p.name]);
  const next = PRODUCTS.filter((p) => !p.live);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    el.classList.add("lp-js");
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
      { rootMargin: "0px 0px -10% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (id: string) => (e: React.MouseEvent) => {
    const t = document.getElementById(id);
    if (!t) return;
    e.preventDefault();
    const lenis = (window as unknown as { __nkLenis?: { scrollTo: (n: number, o?: object) => void } }).__nkLenis;
    const y = t.getBoundingClientRect().top + window.scrollY - 100;
    if (lenis) lenis.scrollTo(y, { duration: 1.2, easing: (x: number) => 1 - Math.pow(1 - x, 4) });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <div data-nolift ref={root} className="lp pg-in relative mx-auto my-6 w-full max-w-7xl px-4 sm:px-6" style={{ ["--d" as string]: "0.28s" }}>
      <div className="lp-panel relative overflow-hidden rounded-[2rem] border border-[#14532d]/10 bg-[linear-gradient(135deg,#ffffff_0%,#f3fbf6_55%,#fefce8_100%)] px-4 pb-5 pt-5 shadow-[0_40px_90px_-60px_rgba(20,83,45,0.7)] sm:px-8 sm:pb-7 sm:pt-7">
        <span aria-hidden className="pointer-events-none absolute inset-0 opacity-50 [background-image:radial-gradient(rgba(22,163,74,0.12)_1px,transparent_1.2px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_50%_40%,#000,transparent_75%)]" />
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <span className="lp-hd rounded-full bg-white px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-[#14532d] shadow-sm ring-1 ring-[#14532d]/10" style={{ ["--k" as string]: 0 }}>Our products</span>
          <p className="lp-hd order-last w-full text-center font-display text-lg text-[#14532d] sm:order-none sm:w-auto sm:text-2xl" style={{ ["--k" as string]: 1 }}>Built in-house. Run by real teams</p>
          <span className="lp-all lp-hd relative inline-flex items-center gap-2 rounded-full bg-[#16a34a] px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-white">
            <span className="lp-dot relative h-2 w-2 rounded-full bg-white" />
            {live.length} live now
          </span>
        </div>

        <div className="relative mt-5 grid gap-4 sm:grid-cols-3 sm:gap-5">
          {live.map((p, i) => {
            const [a, b, id] = TONES[p.name];
            const phones = (p.phones ?? p.shots ?? []) as string[];
            const web = p.web ?? "";
            return (
              <div key={p.name} className="lp-card group relative block overflow-hidden rounded-[1.5rem] bg-white p-3 ring-1 ring-[#0a2417]/[0.07]" style={{ ["--a" as string]: a, ["--b" as string]: b, ["--i" as string]: i }}>
                {/* the real screens */}
                <div className="relative overflow-hidden rounded-[1.1rem] bg-[linear-gradient(160deg,color-mix(in_srgb,var(--a)_10%,#fff),color-mix(in_srgb,var(--b)_12%,#fff))] p-3 pb-0 sm:p-3.5 sm:pb-0">
                  <div className="lp-screen relative overflow-hidden rounded-t-[0.7rem] border border-b-0 border-[#0a2417]/15 bg-[#1b2530] p-[5px] pb-0">
                    <div className="relative aspect-[16/9.5] overflow-hidden rounded-t-[0.45rem] bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={web} alt={`${p.name} web`} loading="lazy" decoding="async" className="lp-web absolute inset-0 h-full w-full object-cover object-left-top" />
                    </div>
                  </div>
                  <div className="relative mx-auto -mb-px h-2 w-[112%] -translate-x-[5.4%] rounded-b-xl bg-gradient-to-b from-[#d6dde5] to-[#a9b4c1]" />
                  {phones[0] && (
                    <div className="lp-phone absolute -bottom-3 right-3 w-[22%] rotate-[5deg] rounded-[0.85rem] bg-[#0b1b2b] p-[3px] shadow-[0_18px_30px_-12px_rgba(10,36,23,0.7)] sm:right-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={phones[0]} alt={`${p.name} app`} loading="lazy" decoding="async" className="block h-auto w-full rounded-[0.65rem]" />
                    </div>
                  )}
                </div>
                <div className="flex items-start justify-between gap-3 px-1.5 pb-1 pt-4">
                  <div className="min-w-0">
                    <h4 className="font-display text-xl font-semibold leading-tight text-[#0a2417]">
                      <a href={`#${id}`} onClick={go(id)} className="outline-none after:absolute after:inset-0 after:rounded-[1.5rem] focus-visible:after:ring-2 focus-visible:after:ring-[color:var(--a)]">
                        {p.name}
                      </a>
                    </h4>
                    <p className="mt-0.5 text-[0.8rem] leading-snug text-[#0a2417]/60">{p.line}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className="lp-badge relative inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[0.58rem] font-bold uppercase tracking-[0.22em] text-white">
                      <span className="lp-dot relative h-1.5 w-1.5 rounded-full bg-white" />
                      Live
                    </span>
                    <CopyLink id={id} name={p.name} />
                  </div>
                </div>
                <span aria-hidden className="lp-arrow absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-[color:var(--a)] shadow-md">↓</span>
              </div>
            );
          })}
        </div>

        {next.length > 0 && (
          <p className="lp-next relative mt-4 text-center text-[0.82rem] font-semibold text-[#0a2417]/55">
            Next up:{" "}
            {next.map((n) => (
              <span key={n.name} className="mx-1 inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#64748b]/50 px-2.5 py-0.5 text-[#475569]">
                {n.name} · coming soon
              </span>
            ))}
          </p>
        )}
      </div>
    </div>
  );
}
