import type { CSSProperties } from "react";
import InView from "./InView";
import { TechChip } from "./Showcase";

/**
 * Services: "watch the software get built", as four steps laid out side by side. Nothing is pinned to the scroll: each
 * step simply rises into place as it comes into view and its little screen builds itself once (sticky notes, a wireframe,
 * code, a growing chart). One-shot transform + opacity animations, so it is smooth in every browser, Safari included.
 */
const STAGES = [
  { k: "Discover", c: "#059669", at: 0.04, d: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm10 3-5-5", file: "your-brief", t: "We map your workflows, data and goals before a single line is written.", tags: ["Roadmaps", "Modernization"] },
  { k: "Design", c: "#0284c7", at: 0.37, d: "M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3", file: "wireframe", t: "Architecture, interfaces and AI flows shaped around how your team really works.", tags: ["Architecture", "React"] },
  { k: "Build", c: "#7c3aed", at: 0.62, d: "M8 7l-5 5 5 5m8-10 5 5-5 5M14 4l-4 16", file: "sprint-build", t: "Iterative delivery with testing and security built in from the first sprint.", tags: ["Python", "OpenAI", "n8n"] },
  { k: "Scale", c: "#d97706", at: 0.93, d: "M4 18l6-6 4 4 6-8M14 8h6v6", file: "live", t: "Cloud, monitoring and continuous improvement so it keeps performing.", tags: ["AWS", "Kubernetes", "Docker"] },
];

const vars = (v: Record<string, string | number>) => v as CSSProperties;

function Screen({ k }: { k: string }) {
  if (k === "Discover")
    return (
      <div className="relative h-full">
        {[
          ["Goals", "#fef08a", "left-[6%] top-[14%] -rotate-[6deg]"],
          ["Team", "#bbf7d0", "left-[38%] top-[8%] rotate-[4deg]"],
          ["Orders", "#bae6fd", "left-[22%] top-[52%] -rotate-[3deg]"],
          ["Stock", "#fed7aa", "left-[58%] top-[50%] rotate-[6deg]"],
        ].map(([t, c, pos], i) => (
          <span key={t} className={`bs2-pop absolute w-[34%] rounded-md px-2 py-3 text-center font-display text-[0.8rem] font-semibold text-[#3f3f1f] shadow-md ${pos}`} style={vars({ background: c, "--n": i })}>
            <i className="absolute -top-1.5 left-1/2 h-2.5 w-[36%] -translate-x-1/2 rounded-[2px] bg-white/70" />
            {t}
          </span>
        ))}
      </div>
    );
  if (k === "Design")
    return (
      <div className="relative grid h-full grid-cols-[22%_1fr] grid-rows-[18%_1fr] gap-2 p-1">
        <span className="bs2-pop col-span-2 rounded-md border-2 border-dashed border-[#0284c7]/50 bg-[#0284c7]/5" style={vars({ "--n": 0 })} />
        <span className="bs2-pop rounded-md border-2 border-dashed border-[#0284c7]/50 bg-[#0284c7]/5" style={vars({ "--n": 1 })} />
        <span className="grid grid-cols-2 gap-2">
          {[2, 3, 4, 5].map((n) => (
            <i key={n} className="bs2-pop rounded-md border-2 border-dashed border-[#0284c7]/50 bg-[#0284c7]/5" style={vars({ "--n": n })} />
          ))}
        </span>
        <svg viewBox="0 0 24 24" className="bs2-cursor absolute left-[40%] top-[40%] h-6 w-6"><path d="M4 3l16 8-7 2-3 7z" fill="#0284c7" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg>
      </div>
    );
  if (k === "Build")
    return (
      <div className="h-full rounded-lg bg-[#0b1f16] p-3">
        {[62, 84, 46, 72, 55, 78].map((w, i) => (
          <span key={i} className="mt-2.5 flex items-center gap-1.5 first:mt-0">
            <i className="h-2 w-2 rounded-full bg-[#a78bfa]" />
            <i className="bs2-type block h-2 rounded-full" style={vars({ width: `${w}%`, "--n": i, background: i % 2 ? "#38bdf8" : "#4ade80" })} />
          </span>
        ))}
      </div>
    );
  return (
    <div className="relative flex h-full items-end gap-1.5 px-2 pb-1 pt-7">
      <span className="bs2-pop absolute left-2 top-1 rounded-full bg-[#16a34a] px-2 py-0.5 text-[0.55rem] font-bold uppercase tracking-widest text-white" style={vars({ "--n": 0 })}>Live</span>
      <span className="bs2-pop absolute right-2 top-1 font-display text-sm font-bold text-[#d97706]" style={vars({ "--n": 1 })}>24/7</span>
      {[42, 58, 50, 70, 63, 84, 76, 96].map((h, i) => (
        <i key={i} className="bs2-bar block flex-1 rounded-t-md" style={vars({ height: `${h}%`, "--n": i, background: i > 5 ? "linear-gradient(180deg,#fbbf24,#d97706)" : "linear-gradient(180deg,#4ade80,#16a34a)" })} />
      ))}
    </div>
  );
}

export default function BuildStory() {
  return (
    <section aria-label="How we build your software" className="relative mx-auto my-6 w-full max-w-7xl px-4 py-10 sm:px-6 md:py-14">
      <header className="mx-auto max-w-2xl text-center">
        <p className="font-mono text-[0.66rem] font-bold uppercase tracking-[0.32em] text-[#15803d]">How we build</p>
        <h2 className="mt-2 font-display text-[clamp(1.8rem,3.8vw,3rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-[#0a2417]">
          Brief in. <span className="text-[#15803d]">Working software out.</span>
        </h2>
      </header>

      <div className="relative mt-10 md:mt-14">
        <InView each settle={1800} className="bs2 relative grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {STAGES.map((s, i) => (
            <article key={s.k} className="bs2-card group relative flex flex-col" style={vars({ "--tc": s.c, "--n": i, "--cn": i })}>
              <div className="relative">
              <div className="relative overflow-hidden rounded-[1.4rem] border border-[#14532d]/10 bg-white p-3 shadow-[0_24px_50px_-34px_rgba(10,36,23,0.55)] transition-transform duration-500 group-hover:-translate-y-1">
                <div className="mb-2 flex items-center gap-1.5">
                  <i className="h-2 w-2 rounded-full bg-[#f87171]" />
                  <i className="h-2 w-2 rounded-full bg-[#fbbf24]" />
                  <i className="h-2 w-2 rounded-full bg-[#4ade80]" />
                  <span className="ml-1 min-w-0 flex-1 truncate rounded-full bg-[#14532d]/[0.06] px-2 py-0.5 font-mono text-[0.58rem] text-[#14532d]/70">netkathir.app/{s.file}</span>
                </div>
                <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[linear-gradient(160deg,#f8fcf9,#eef7f1)]">
                  <Screen k={s.k} />
                </div>
                <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: s.c }} />
              </div>
              {/* centred in the gap between this screen and the next, and level with the middle of the screen */}
              {i < STAGES.length - 1 && <span aria-hidden className="bs2-arrow absolute right-[-1.625rem] top-1/2 z-10 hidden h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-white text-sm leading-none shadow-md lg:grid" style={{ color: s.c }}>→</span>}
              </div>
              <div className="mt-5 flex items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white shadow-[0_10px_20px_-10px_var(--tc)]" style={{ background: s.c }}>
                  <svg viewBox="0 0 24 24" className="h-[1.1rem] w-[1.1rem]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={s.d} /></svg>
                </span>
                <h3 className="font-display text-xl font-semibold text-[#0a2417]">
                  <span className="mr-1.5 font-mono text-[0.75em]" style={{ color: s.c }}>0{i + 1}</span>
                  {s.k}
                </h3>
              </div>
              <p className="mt-2 leading-relaxed text-[#0a2417]/65">{s.t}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {s.tags.map((tg) => (
                  <TechChip key={tg} name={tg} />
                ))}
              </div>
            </article>
          ))}
        </InView>
      </div>
    </section>
  );
}
