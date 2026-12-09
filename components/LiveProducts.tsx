"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { PRODUCTS } from "@/lib/data";
import { ComingSoonChip } from "./ComingSoon";
import { useScrub } from "./useScrub";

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
      className="pp-copy relative inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[0.75rem] font-semibold text-white/75 transition hover:bg-white/10 hover:text-white"
    >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {done ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />}
      </svg>
      <span aria-live="polite">{done ? "Copied" : "Copy link"}</span>
    </button>
  );
}

// web: the screenshot's real size. GoByt's is a whole tall page, so it gets a wide window and scrolls inside it.
const TONES: Record<string, { id: string; bg: string; glow: string; accent: string; web: [number, number] }> = {
  GoByt: { id: "gobyt", bg: "linear-gradient(135deg,#0b2f2f 0%,#15504f 60%,#1c6b66 100%)", glow: "#ff6a00", accent: "#ffb27a", web: [1280, 1443] },
  "Garage Bill": { id: "garage-bill", bg: "linear-gradient(135deg,#0a2417 0%,#14532d 60%,#1d6b38 100%)", glow: "#eab308", accent: "#fde047", web: [1479, 715] },
  HRMS: { id: "hrms", bg: "linear-gradient(135deg,#171236 0%,#2e2166 60%,#4a2f94 100%)", glow: "#34d399", accent: "#6ee7b7", web: [1400, 632] },
};

const vars = (v: Record<string, string | number>) => v as CSSProperties;
// where the scroll-driven landing is not used (same condition as in ui-extra.css)
const PLAIN = "(max-width: 1023px), (pointer: coarse), (max-height: 520px)";
const pill = "relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-[0.82rem] font-bold transition";

/**
 * Top of /products: one poster per live product in its own colours. The panel holds still while the visitor scrolls, the
 * posters land on top of one another one at a time, and the page moves on only after the last. Each slot gets two
 * numbers from the scroll, --in (arriving) and --out (posters on top of it); the look is in CSS (.pp-* in ui-extra.css),
 * transform and opacity only.
 */
export default function LiveProducts() {
  const list = useRef<HTMLOListElement>(null);
  const panel = useRef<HTMLDivElement | null>(null);
  const live = PRODUCTS.filter((p) => TONES[p.name]);
  const next = PRODUCTS.filter((p) => !p.live);

  // where the panel holds: centred on a tall screen, higher on one that can barely fit it (set before useScrub reads it)
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const place = () => {
      const slots = Array.from(list.current?.children ?? []) as HTMLElement[];
      if (window.matchMedia(PLAIN).matches) {
        // each poster sticks under the header; one taller than the screen sticks higher, so its buttons can still be seen
        el.style.top = "";
        // every poster is as tall as the tallest, so the one underneath never shows below the one on top of it
        list.current?.style.removeProperty("--pph");
        const tallest = Math.max(0, ...slots.map((slot) => slot.offsetHeight));
        if (tallest) list.current?.style.setProperty("--pph", `${tallest}px`);
        slots.forEach((slot, i) => (slot.style.top = `${Math.round(Math.min(84 + i * 12, window.innerHeight - slot.offsetHeight - 8))}px`));
        return;
      }
      list.current?.style.removeProperty("--pph");
      slots.forEach((slot) => (slot.style.top = ""));
      const free = window.innerHeight - el.offsetHeight;
      el.style.top = `${Math.round(Math.min(Math.max(88, free / 2), free - 8))}px`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    window.addEventListener("resize", place);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);

  const scrub = useScrub<HTMLDivElement>((p) => {
    const ol = list.current;
    if (!ol) return;
    const land = (from: number) => {
      const t = Math.min(1, Math.max(0, (p - from) / 0.32));
      return t * t * (3 - 2 * t);
    };
    const arrived = [1, land(0.08), land(0.52)];
    (Array.from(ol.children) as HTMLElement[]).forEach((slot, i) => {
      slot.style.setProperty("--in", arrived[i].toFixed(3));
      slot.style.setProperty("--out", arrived.slice(i + 1).reduce((sum, n) => sum + n, 0).toFixed(3));
    });
  }, PLAIN, false); // nothing here reads --p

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
    <>
    <section data-nolift data-ps-scene aria-label="Our live products" className="ps-scene relative mx-auto mt-6 w-full max-w-6xl px-4 sm:px-6">
      <div
        ref={(el) => {
          panel.current = el;
          scrub.current = el;
        }}
        className="ps sticky top-[5.5rem] z-10"
      >
      <header className="mb-7 flex flex-col items-center gap-2 text-center">
        <span className="pp-count inline-flex items-center gap-2 rounded-full bg-[#16a34a] px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-white">
          <span className="pp-dot h-2 w-2 rounded-full bg-white" />
          {live.length} live now
        </span>
        <h2 className="font-display text-[clamp(1.3rem,3.2vw,2.5rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-[#0a2417]">
          Built in-house. <span className="text-[#15803d]">Run by real teams.</span>
        </h2>
      </header>

      <ol ref={list} className="pp">
        {live.map((p, i) => {
          const t = TONES[p.name];
          const phone = ((p.phones ?? p.shots ?? []) as string[])[0];
          const [w, h] = t.web;
          const tall = h > w;
          const meta = ("meta" in p ? p.meta : undefined) ?? [];
          const site = "site" in p ? p.site : "";
          return (
            <li key={p.name} className="pp-slot" style={vars({ "--in": i === 0 ? 1 : 0, "--out": 0 })}>
              <article className="pp-card relative isolate grid overflow-hidden rounded-[1.75rem] text-white h-full lg:min-h-[min(28rem,calc(100svh-14rem))] lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)]" style={vars({ background: t.bg, "--glow": t.glow, "--accent": t.accent })}>
                <span aria-hidden className="pp-glow pointer-events-none absolute -z-10" />
                <span aria-hidden className="pp-word pointer-events-none absolute -bottom-[0.18em] left-0 -z-10 whitespace-nowrap font-display font-bold leading-none">{p.name}</span>

                {/* the real screens: the whole web screen, with the app beside it rather than over it */}
                <div className="relative px-4 pt-4 sm:px-8 sm:pt-8 lg:order-last lg:flex lg:items-center lg:py-7 lg:pl-2 lg:pr-6">
                  <div className="flex w-full items-center justify-center gap-3 sm:gap-4">
                    <div className="pp-screen min-w-0 max-w-[36rem] flex-1 rounded-xl bg-[#0b1220] p-1.5 shadow-[0_40px_60px_-30px_rgba(0,0,0,0.75)]">
                      <div className={`relative overflow-hidden rounded-lg bg-white ${tall ? "aspect-[2/1]" : ""}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.web ?? ""} alt={`${p.name} web`} width={w} height={h} loading="lazy" decoding="async" className={`block h-auto w-full ${tall ? "pp-roll" : ""}`} />
                      </div>
                    </div>
                    {phone && (
                      <div className="pp-phone hidden w-[19%] max-w-[8.5rem] shrink-0 rounded-[0.9rem] bg-[#0b1220] p-[3px] shadow-[0_24px_36px_-14px_rgba(0,0,0,0.8)] sm:block">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={phone} alt={`${p.name} app`} loading="lazy" decoding="async" className="block aspect-[9/18.5] w-full rounded-[0.7rem] object-cover object-top" />
                      </div>
                    )}
                  </div>
                </div>

                <div className="pp-copyside flex flex-col justify-center px-5 pb-5 pt-3 sm:px-8 sm:pb-8 lg:py-8 lg:pl-10">
                  <p className="pp-line flex items-center gap-3 font-mono text-[0.66rem] font-bold uppercase tracking-[0.3em] text-white/70" style={vars({ "--k": 0 })}>
                    0{i + 1} / 0{live.length}
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1 text-[color:var(--accent)]">
                      <span className="pp-dot h-1.5 w-1.5 rounded-full bg-[color:var(--accent)]" /> Live
                    </span>
                  </p>
                  <h3 className="pp-line mt-2 font-display text-[clamp(2rem,4.6vw,3.6rem)] font-semibold leading-none tracking-[-0.03em] text-white" style={vars({ "--k": 1 })}>{p.name}</h3>
                  <p className="pp-line mt-2 font-display text-[clamp(1rem,1.6vw,1.3rem)] text-[color:var(--accent)]" style={vars({ "--k": 2 })}>{p.line}</p>
                  <p className="pp-line pp-text mt-3 max-w-md text-[0.9rem] leading-relaxed text-white/75" style={vars({ "--k": 3 })}>{p.text}</p>
                  <ul className="pp-line pp-meta mt-4 flex flex-wrap gap-2" style={vars({ "--k": 4 })}>
                    {meta.map((m) => (
                      <li key={m} className="rounded-full border border-white/20 px-3 py-1 text-[0.72rem] font-semibold text-white/85">{m}</li>
                    ))}
                  </ul>
                  <div className="pp-line mt-5 flex flex-wrap items-center gap-2.5" style={vars({ "--k": 5 })}>
                    <a href={`#${t.id}`} onClick={go(t.id)} className={`${pill} bg-white text-[#0a2417] hover:-translate-y-0.5`}>See details ↓</a>
                    {site && (
                      <a href={site} target="_blank" rel="noreferrer" className={`${pill} border border-white/35 text-white hover:bg-white/10`}>Visit site ↗</a>
                    )}
                    <CopyLink id={t.id} name={p.name} />
                  </div>
                </div>
                <span aria-hidden className="pp-dim pointer-events-none absolute inset-0 bg-[#04120c]" />
              </article>
            </li>
          );
        })}
      </ol>
      </div>
      {/* the scroll distance over which the posters land, one at a time */}
      <div aria-hidden className="ps-track h-[210vh]" />
    </section>

      {next.length > 0 && (
        <p className="mt-6 flex flex-wrap items-center justify-center gap-3 px-4 text-[0.85rem] font-semibold text-[#0a2417]/55">
          Next up
          {next.map((n) => (
            <ComingSoonChip key={n.name} name={n.name} href={`#${n.name.toLowerCase()}`} />
          ))}
        </p>
      )}
    </>
  );
}
