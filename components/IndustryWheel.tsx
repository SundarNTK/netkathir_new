"use client";

import { useRef, type CSSProperties } from "react";
import { CLIENTS } from "@/lib/data";
import { useScrub } from "./useScrub";

/**
 * Projects: the industries we deliver for, on a wheel. The panel stays in place while the visitor scrolls; the wheel
 * turns one industry at a time to the marker, and beside it appear what we do there and the clients we did it for.
 * Scrolling only chooses the industry (--stage); CSS (.iw-* in ui-extra.css) glides the wheel there, so the motion
 * is the same smooth one on every device and always ends centred in the marker.
 */
const SECTORS = [
  { k: "Healthcare", c: "#e11d48", d: "M3 12h4l2-5 4 10 2-5h6", t: "Clinical systems, diet ordering and clinic integrations that keep care running.", who: ["MedConnect AI", "Aafiya PDOMS", "Marsden Eye Care"] },
  { k: "Education", c: "#0284c7", d: "M12 4 2 9l10 5 10-5-10-5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5", t: "Learning platforms and marketplaces with classes, bookings and assessments.", who: ["WhyScience", "Nurtem", "Auroville Learning"] },
  { k: "eCommerce", c: "#7c3aed", d: "M3 4h2l2 11h10l2-8H7M9 20h.01M16 20h.01", t: "Marketplaces and delivery platforms with synced stock, orders and payments.", who: ["ExpressBazaar", "SwiftGoo", "Dressi"] },
  { k: "Manufacturing", c: "#d97706", d: "M3 21V10l6 4V10l6 4V6h6v15H3z", t: "ERP for orders, procurement, inventory and production, connected end to end.", who: ["Meena Fiberglas Industries", "Azibo", "Everest Engineering Group"] },
  { k: "HR", c: "#0d9488", d: "M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20a6 6 0 0 1 12 0M14 20a6 6 0 0 1 8 0", t: "HR and payroll systems for employees, attendance, leave and branches.", who: ["Golden Marine Harvest", "Shri Padhmam Industries"] },
  { k: "Agriculture", c: "#16a34a", d: "M12 21v-8m0 0c0-4 3-7 8-7 0 4-3 7-8 7zm0 0C12 9 9 6 4 6c0 4 3 7 8 7z", t: "AI-assisted soil analysis and crop analysis that turns field data into decisions.", who: [] as string[] },
];
const LAST = SECTORS.length - 1;
const STEP = 360 / SECTORS.length;

const vars = (v: Record<string, string | number>) => v as CSSProperties;

export default function IndustryWheel() {
  const last = useRef(-1);
  const ref = useScrub<HTMLDivElement>(
    (p) => {
      const el = ref.current;
      if (!el) return;
      const s = Math.min(1, Math.max(0, (p - 0.02) / 0.96)) * LAST;
      // the wheel only ever rests exactly on an industry; the small margin stops it flickering between two
      if (last.current >= 0 && Math.abs(s - last.current) < 0.56) return;
      const active = Math.round(s);
      last.current = active;
      el.dataset.stage = String(active);
      el.style.setProperty("--stage", String(active));
      el.style.setProperty("--now", SECTORS[active].c);
    },
    "(max-width: 1023px), (max-height: 520px)",
    false, // CSS here reads only --stage; writing --p every frame restyled the whole panel and made it shake on iPhone
  );

  /** picking an industry on the wheel scrolls to where it sits at the marker */
  const go = (i: number) => {
    const el = ref.current;
    const scene = el?.closest<HTMLElement>("[data-ps-scene]");
    if (!el || !scene) return;
    const r = scene.getBoundingClientRect();
    const y = r.top + window.scrollY - (parseFloat(getComputedStyle(el).top) || 0) + (0.02 + (0.96 * i) / LAST) * (r.height - el.offsetHeight);
    const lenis = (window as unknown as { __nkLenis?: { scrollTo: (n: number, o?: object) => void } }).__nkLenis;
    if (lenis) lenis.scrollTo(y);
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <section data-nolift data-ps-scene aria-label="Industries we deliver for" className="ps-scene relative mx-auto my-6 w-full max-w-6xl px-4 sm:px-6">
      <div ref={ref} data-stage="0" className="ps iw sticky top-[max(5.5rem,calc(50svh-17rem))] z-10">
        <header className="text-center">
          <p className="font-mono text-[0.66rem] font-bold uppercase tracking-[0.32em] text-[#15803d]">Idea to delivery</p>
          <h2 className="mt-1.5 font-display text-[clamp(1.35rem,3.2vw,2.5rem)] font-semibold leading-[1.06] tracking-[-0.02em] text-[#0a2417]">
            Client work, <span className="text-[#15803d]">across industries.</span>
          </h2>
        </header>

        <div className="mt-3 grid items-center gap-3 lg:mt-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-14">
          {/* the wheel */}
          <div className="iw-dial relative mx-auto">
            <svg aria-hidden viewBox="0 0 100 100" className="iw-ring absolute -rotate-90">
              <circle cx="50" cy="50" r="49" fill="none" stroke="rgba(20,83,45,0.12)" strokeWidth="0.8" />
            </svg>
            <div className="iw-hub absolute grid place-content-center rounded-full text-center">
              <b className="font-display font-semibold leading-none text-[#0a2417]">
                50<span className="text-[#16a34a]">+</span>
              </b>
              <span className="mt-1 font-mono text-[0.55rem] font-bold uppercase tracking-[0.22em] text-[#14532d]/60">
                projects
                <br />
                delivered
              </span>
            </div>
            <span aria-hidden className="iw-marker absolute" />
            <div className="iw-orbit absolute inset-0">
              {/* the green trail: from the first industry round to the one now highlighted */}
              <svg aria-hidden viewBox="0 0 100 100" className="iw-ring iw-trail absolute">
                <circle className="iw-progress" cx="50" cy="50" r="49" fill="none" stroke="#16a34a" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              {SECTORS.map((s, i) => (
                <button key={s.k} type="button" data-i={i} onClick={() => go(i)} aria-label={s.k} className="iw-node absolute grid cursor-pointer place-items-center rounded-full" style={vars({ "--i": i, "--tc": s.c })}>
                  <svg viewBox="0 0 24 24" className="iw-icon h-1/2 w-1/2" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d={s.d} />
                  </svg>
                </button>
              ))}
            </div>
          </div>

          {/* the industry at the marker */}
          <div className="iw-panels grid">
            {SECTORS.map((s, i) => (
              <article key={s.k} data-i={i} className="iw-panel rounded-[1.5rem] bg-white p-4 sm:p-6" style={vars({ "--tc": s.c })}>
                <p className="font-mono text-[0.66rem] font-bold uppercase tracking-[0.26em] text-[color:var(--tc)]">
                  0{i + 1} / 0{SECTORS.length}
                </p>
                <h3 className="mt-1 font-display text-[clamp(1.5rem,3.2vw,2.6rem)] font-semibold leading-tight text-[#0a2417]">{s.k}</h3>
                <p className="mt-1.5 text-[clamp(0.85rem,1.2vw,1.02rem)] leading-relaxed text-[#0a2417]/65">{s.t}</p>
                {s.who.length > 0 ? (
                  <ul className="mt-3 grid grid-cols-3 gap-2 sm:mt-5 sm:gap-3">
                    {s.who.map((name, k) => {
                      const c = CLIENTS.find((x) => x.name === name);
                      return c ? (
                        <li key={name} className="iw-logo min-w-0" style={vars({ "--k": k })}>
                          <span className="flex h-14 items-center justify-center rounded-xl border border-[#14532d]/10 bg-white p-2 sm:h-20">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={c.logo} alt="" loading="lazy" decoding="async" className="max-h-full max-w-full object-contain" />
                          </span>
                          <span className="mt-1.5 block truncate text-center text-[0.68rem] font-semibold text-[#0a2417]/70 sm:text-xs">{name}</span>
                        </li>
                      ) : null;
                    })}
                  </ul>
                ) : (
                  <ul className="mt-3 flex flex-wrap gap-2 sm:mt-5">
                    {["Soil analysis", "Crop analysis", "Field data"].map((x, k) => (
                      <li key={x} className="iw-logo rounded-full border border-[#14532d]/15 bg-[#f0fdf4] px-3.5 py-1.5 text-xs font-semibold text-[#14532d]" style={vars({ "--k": k })}>
                        {x}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
      {/* the scroll distance over which the wheel stays in place and turns */}
      <div aria-hidden className="ps-track h-[165vh] lg:h-[260vh]" />
    </section>
  );
}
