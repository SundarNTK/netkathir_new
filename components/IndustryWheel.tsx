import type { CSSProperties } from "react";
import { CLIENTS } from "@/lib/data";
import InView from "./InView";

/**
 * Projects: the industries we deliver for, as a grid of cards. Nothing is pinned to the scroll: each card rises into
 * place as it comes into view, and hovering lifts it. One-shot transform + opacity, so it is smooth in every browser.
 */
const SECTORS = [
  { k: "Healthcare", c: "#e11d48", d: "M3 12h4l2-5 4 10 2-5h6", t: "Clinical systems, diet ordering and clinic integrations that keep care running.", who: ["MedConnect AI", "Marsden Eye Care"] },
  { k: "Education", c: "#0284c7", d: "M12 4 2 9l10 5 10-5-10-5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5", t: "Learning platforms and marketplaces with classes, bookings and assessments.", who: ["WhyScience", "Nurtem", "Auroville Learning"] },
  { k: "eCommerce", c: "#7c3aed", d: "M3 4h2l2 11h10l2-8H7M9 20h.01M16 20h.01", t: "Marketplaces and delivery platforms with synced stock, orders and payments.", who: ["ExpressBazaar", "SwiftGoo", "Dressi"] },
  { k: "Manufacturing", c: "#d97706", d: "M3 21V10l6 4V10l6 4V6h6v15H3z", t: "ERP for orders, procurement, inventory and production, connected end to end.", who: ["Meena Fiberglas Industries", "Azibo", "Everest Engineering Group"] },
  { k: "HR", c: "#0d9488", d: "M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20a6 6 0 0 1 12 0M14 20a6 6 0 0 1 8 0", t: "HR and payroll systems for employees, attendance, leave and branches.", who: ["Golden Marine Harvest", "Shri Padhmam Industries"] },
  { k: "Agriculture", c: "#16a34a", d: "M12 21v-8m0 0c0-4 3-7 8-7 0 4-3 7-8 7zm0 0C12 9 9 6 4 6c0 4 3 7 8 7z", t: "AI-assisted soil analysis and crop analysis that turns field data into decisions.", who: [] as string[] },
];

const vars = (v: Record<string, string | number>) => v as CSSProperties;

export default function IndustryWheel() {
  return (
    <section aria-label="Industries we deliver for" className="relative mx-auto my-6 w-full max-w-6xl px-4 py-10 sm:px-6 md:py-14">
      <header className="text-center">
        <p className="font-mono text-[0.66rem] font-bold uppercase tracking-[0.32em] text-[#15803d]">Idea to delivery</p>
        <h2 className="mt-2 font-display text-[clamp(1.8rem,3.6vw,2.9rem)] font-semibold leading-[1.06] tracking-[-0.02em] text-[#0a2417]">
          Client work, <span className="text-[#15803d]">across industries.</span>
        </h2>
        <p className="mx-auto mt-4 inline-flex items-center gap-3 rounded-full bg-white px-5 py-2 text-sm font-semibold text-[#14532d] shadow-[0_12px_28px_-18px_rgba(10,36,23,0.55)] ring-1 ring-[#14532d]/10">
          <b className="font-display text-xl leading-none text-[#0a2417]">50<span className="text-[#16a34a]">+</span></b>
          projects delivered across {SECTORS.length} industries
        </p>
      </header>

      <InView each settle={1800} className="iw2 mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {SECTORS.map((s, i) => (
          <article key={s.k} className="iw2-card group relative" style={vars({ "--tc": s.c, "--n": i })}>
            {/* the lift happens on this inner layer, so the hover area (the article) never moves away from the pointer */}
            <div className="relative flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-[#14532d]/10 bg-white p-5 shadow-[0_24px_50px_-36px_rgba(10,36,23,0.55)] transition-[transform,box-shadow] duration-300 group-hover:-translate-y-1.5 group-hover:shadow-[0_34px_60px_-34px_var(--tc)] sm:p-6">
            <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: s.c }} />
            <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100" style={{ background: `radial-gradient(circle, ${s.c}22, transparent 70%)` }} />
            <div className="relative flex items-center justify-between">
              <span className="grid h-12 w-12 place-items-center rounded-2xl text-white shadow-[0_12px_24px_-12px_var(--tc)] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105" style={{ background: s.c }}>
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d={s.d} />
                </svg>
              </span>
              <span className="font-mono text-xs font-bold tracking-[0.2em]" style={{ color: s.c }}>0{i + 1} / 0{SECTORS.length}</span>
            </div>
            <h3 className="relative mt-4 font-display text-2xl font-semibold text-[#0a2417]">{s.k}</h3>
            <p className="relative mt-2 leading-relaxed text-[#0a2417]/65">{s.t}</p>
            {s.who.length > 0 ? (
              <ul className="relative mt-5 grid grid-cols-3 gap-2.5">
                {s.who.map((name) => {
                  const c = CLIENTS.find((x) => x.name === name);
                  return c ? (
                    <li key={name} className="min-w-0">
                      <span className="flex h-16 items-center justify-center rounded-xl bg-[#f6faf7] p-2 ring-1 ring-[#14532d]/[0.07]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={c.logo} alt="" loading="lazy" decoding="async" className="max-h-full max-w-full object-contain" />
                      </span>
                      <span className="mt-1.5 block truncate text-center text-[0.68rem] font-semibold text-[#0a2417]/70">{name}</span>
                    </li>
                  ) : null;
                })}
              </ul>
            ) : (
              <ul className="relative mt-5 flex flex-wrap gap-2">
                {["Soil analysis", "Crop analysis", "Field data"].map((x) => (
                  <li key={x} className="rounded-full bg-[#ecfdf3] px-3.5 py-1.5 text-xs font-semibold text-[#14532d]">{x}</li>
                ))}
              </ul>
            )}
            </div>
          </article>
        ))}
      </InView>
    </section>
  );
}
