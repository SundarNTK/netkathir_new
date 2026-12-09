"use client";

import { useRef, type CSSProperties } from "react";
import { useScrub } from "./useScrub";
import { TechChip } from "./Showcase";

/**
 * Services: "watch the software get built". One app screen stays in place while the visitor scrolls, and the same six
 * pieces turn from sticky notes (Discover) into a wireframe (Design), a working app (Build) and a live, growing one
 * (Scale). The scroll position is written once as --p on the panel; every piece is derived from it in CSS (.bs-* in
 * ui-extra.css) and only transform and opacity change, so it stays smooth on slow phones.
 */
const STAGES = [
  { k: "Discover", c: "#059669", at: 0.04, d: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm10 3-5-5", file: "your-brief", t: "We map your workflows, data and goals before a single line is written.", tags: ["Roadmaps", "Modernization"] },
  { k: "Design", c: "#0284c7", at: 0.37, d: "M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3", file: "wireframe", t: "Architecture, interfaces and AI flows shaped around how your team really works.", tags: ["Architecture", "React"] },
  { k: "Build", c: "#7c3aed", at: 0.62, d: "M8 7l-5 5 5 5m8-10 5 5-5 5M14 4l-4 16", file: "sprint-build", t: "Iterative delivery with testing and security built in from the first sprint.", tags: ["Python", "OpenAI", "n8n"] },
  { k: "Scale", c: "#d97706", at: 0.93, d: "M4 18l6-6 4 4 6-8M14 8h6v6", file: "live", t: "Cloud, monitoring and continuous improvement so it keeps performing.", tags: ["AWS", "Kubernetes", "Docker"] },
];

/** the six pieces of the app: where each one ends up (% of the screen), and how far away its sticky note starts */
const PIECES = [
  { id: "top", box: [3, 4, 94, 13], from: [-28, 15, -6], note: "Goals", paper: "#fef08a" },
  { id: "side", box: [3, 20, 19, 76], from: [6, 13, 7], note: "Team", paper: "#bbf7d0" },
  { id: "stat1", box: [25, 20, 22, 23], from: [12, 36, -4], note: "Orders", paper: "#bae6fd" },
  { id: "stat2", box: [50, 20, 22, 23], from: [-9, -4, 5], note: "Reports", paper: "#fbcfe8" },
  { id: "stat3", box: [75, 20, 22, 23], from: [-6, 1, -7], note: "Stock", paper: "#fed7aa" },
  { id: "chart", box: [25, 47, 72, 49], from: [18, 1, 4], note: "Approvals", paper: "#ddd6fe" },
] as const;

const BARS = [42, 58, 50, 70, 63, 84, 76, 96];
const CODE = [62, 84, 46, 72, 55];

const vars = (v: Record<string, string | number>) => v as CSSProperties;

function Ui({ id }: { id: (typeof PIECES)[number]["id"] }) {
  if (id === "top")
    return (
      <div className="flex h-full items-center gap-[2cqw] px-[2cqw]">
        <i className="h-[55%] w-[3.4cqw] rounded-md bg-[linear-gradient(135deg,#15803d,#4ade80)]" />
        <i className="h-[22%] w-[14cqw] rounded-full bg-[#14532d]/25" />
        <i className="ml-auto h-[22%] w-[9cqw] rounded-full bg-[#14532d]/12" />
        <i className="h-[55%] w-[3.4cqw] rounded-full bg-[#fbbf24]" />
      </div>
    );
  if (id === "side")
    return (
      <div className="flex h-full flex-col gap-[3.5cqh] rounded-[inherit] bg-[#0f3d2a] p-[1.8cqw]">
        {[90, 66, 78, 54, 70].map((w, i) => (
          <i key={i} className={`block h-[4cqh] rounded-full ${i === 0 ? "bg-[#4ade80]" : "bg-white/25"}`} style={{ width: `${w}%` }} />
        ))}
      </div>
    );
  if (id === "chart")
    return (
      <div className="flex h-full items-end gap-[2cqw] px-[3cqw] pb-[3cqh] pt-[7cqh]">
        {BARS.map((h, i) => (
          <i key={i} className="bs-bar block flex-1 rounded-t-[0.9cqw]" style={vars({ height: `${h}%`, "--n": i })} />
        ))}
      </div>
    );
  const [value, label, color] = id === "stat1" ? ["1,284", "Orders", "#0284c7"] : id === "stat2" ? ["98%", "On time", "#7c3aed"] : ["24/7", "Uptime", "#d97706"];
  return (
    <div className="flex h-full flex-col justify-center px-[2cqw]">
      <b className="font-display text-[clamp(0.8rem,min(4.4cqw,9cqh),1.7rem)] font-bold leading-none" style={{ color }}>{value}</b>
      <span className="mt-[1cqh] text-[clamp(0.55rem,min(2.2cqw,4.8cqh),0.8rem)] font-semibold text-[#0a2417]/55">{label}</span>
    </div>
  );
}

export default function BuildStory() {
  const url = useRef<HTMLSpanElement>(null);
  const last = useRef(-1);
  const ref = useScrub<HTMLDivElement>(
    (p) => {
      const i = p < 0.25 ? 0 : p < 0.5 ? 1 : p < 0.75 ? 2 : 3;
      if (i === last.current || !ref.current) return;
      last.current = i;
      ref.current.dataset.stage = String(i);
      if (url.current) url.current.textContent = STAGES[i].file;
    },
    // a screen too short to hold the panel (a phone on its side) shows the finished app and all four stages
    "(max-width: 1023px), (max-height: 520px)",
    true,
    // on iPhone the four steps are shown one by one (CSS eases between them) instead of following every scroll frame
    { cuts: [0.25, 0.5, 0.75], to: [0.06, 0.36, 0.62, 1] },
  );

  /** a step button scrolls to the point where its stage is complete */
  const go = (at: number) => {
    const el = ref.current;
    const scene = el?.closest<HTMLElement>("[data-ps-scene]");
    if (!el || !scene) return;
    const r = scene.getBoundingClientRect();
    const y = r.top + window.scrollY - (parseFloat(getComputedStyle(el).top) || 0) + at * (r.height - el.offsetHeight);
    const lenis = (window as unknown as { __nkLenis?: { scrollTo: (n: number, o?: object) => void } }).__nkLenis;
    if (lenis) lenis.scrollTo(y);
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <section data-nolift data-ps-scene aria-label="How we build your software" className="ps-scene relative mx-auto my-6 w-full max-w-7xl px-4 sm:px-6">
      <div ref={ref} data-stage="0" className="ps bs sticky top-[max(5.5rem,calc(50svh-17rem))] z-10 grid gap-x-10 gap-y-3 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:grid-rows-[auto_1fr_auto]">
        <header className="text-center lg:text-left">
          <p className="font-mono text-[0.66rem] font-bold uppercase tracking-[0.32em] text-[#15803d]">How we build</p>
          <h2 className="mt-1.5 font-display text-[clamp(1.4rem,3.3vw,2.7rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-[#0a2417]">
            Brief in. <span className="text-[#15803d]">Working software out.</span>
          </h2>
        </header>

        {/* the app screen that gets built */}
        <div className="bs-stage relative lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:self-center" aria-hidden>
          <span className="bs-glow absolute -inset-6 rounded-full" />
          {/* copies that fan out behind it once it scales */}
          <span className="bs-copy bs-copy-2 absolute inset-0 rounded-2xl" />
          <span className="bs-copy bs-copy-1 absolute inset-0 rounded-2xl" />

          <div className="bs-window relative flex h-full flex-col rounded-2xl bg-white">
            <div className="flex items-center gap-1.5 border-b border-[#14532d]/10 px-3 py-2">
              <i className="h-2 w-2 rounded-full bg-[#f87171]" />
              <i className="h-2 w-2 rounded-full bg-[#fbbf24]" />
              <i className="h-2 w-2 rounded-full bg-[#4ade80]" />
              <span className="ml-2 min-w-0 flex-1 truncate rounded-full bg-[#14532d]/[0.06] px-3 py-0.5 font-mono text-[0.62rem] text-[#14532d]/70">
                netkathir.app/<span ref={url}>{STAGES[0].file}</span>
              </span>
              <span className="bs-live inline-flex items-center gap-1 rounded-full bg-[#16a34a] px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-widest text-white">
                <i className="h-1.5 w-1.5 rounded-full bg-white" /> Live
              </span>
            </div>

            <div className="bs-canvas relative flex-1">
              <span className="bs-grid absolute inset-0" />
              {PIECES.map((p, i) => (
                <div key={p.id} className="bs-piece absolute rounded-[1.6cqw]" style={vars({ left: `${p.box[0]}%`, top: `${p.box[1]}%`, width: `${p.box[2]}%`, height: `${p.box[3]}%`, "--x": p.from[0], "--y": p.from[1], "--r": `${p.from[2]}deg`, "--n": i })}>
                  <span className="bs-note absolute grid place-items-center rounded-md font-display text-[clamp(0.68rem,3cqw,1.15rem)] font-semibold text-[#3f3f1f]" style={{ background: p.paper }}>
                    <i className="absolute -top-[1.8cqh] left-1/2 h-[4cqh] w-[36%] -translate-x-1/2 rounded-[2px] bg-white/70 shadow-sm" />
                    {p.note}
                  </span>
                  <span className="bs-wire absolute inset-0 rounded-[inherit]" />
                  <div className="bs-ui absolute inset-0 rounded-[inherit]">
                    <Ui id={p.id} />
                  </div>
                </div>
              ))}

              {/* the designer's pointer */}
              <svg viewBox="0 0 24 24" className="bs-cursor absolute left-0 top-0 h-6 w-6">
                <path d="M4 3l16 8-7 2-3 7z" fill="#0284c7" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>

              {/* the code being written */}
              <div className="bs-code absolute bottom-[5cqh] right-[3cqw] w-[46%] rounded-xl bg-[#0b1f16] p-[2.4cqw] shadow-2xl">
                {CODE.map((w, i) => (
                  <span key={i} className="mt-[2.6cqh] flex items-center gap-[1.2cqw] first:mt-0">
                    <i className="h-[2.6cqh] w-[2.4cqw] rounded-full bg-[#a78bfa]" />
                    <i className="bs-type block h-[2.6cqh] rounded-full" style={vars({ width: `${w}%`, "--n": i, background: i % 2 ? "#38bdf8" : "#4ade80" })} />
                  </span>
                ))}
              </div>

              <div className="bs-toast absolute right-[3cqw] top-[2cqh] flex items-center gap-2 rounded-xl bg-white px-3 py-1.5 text-[clamp(0.62rem,2.2cqw,0.8rem)] font-bold text-[#0a2417] shadow-xl ring-1 ring-[#14532d]/10">
                <span className="grid h-4 w-4 place-items-center rounded-full bg-[#16a34a] text-white">
                  <svg viewBox="0 0 24 24" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7" /></svg>
                </span>
                Deployed to cloud
              </div>
            </div>
          </div>
        </div>

        {/* what happens in each stage: one at a time, in the same place */}
        <div className="bs-texts order-last grid lg:order-none lg:col-start-1 lg:content-center">
          {STAGES.map((s, i) => (
            <div key={s.k} data-i={i} className="bs-text text-center lg:text-left" style={vars({ "--tc": s.c })}>
              <h3 className="font-display text-[clamp(1.15rem,2.2vw,1.7rem)] font-semibold text-[#0a2417]">
                <span className="mr-2 font-mono text-[0.75em]" style={{ color: s.c }}>0{i + 1}</span>
                {s.k}
              </h3>
              <p className="mx-auto mt-1 max-w-md text-[clamp(0.85rem,1.2vw,1rem)] leading-snug text-[#0a2417]/65 lg:mx-0">{s.t}</p>
              <div className="mt-2.5 flex flex-wrap justify-center gap-1.5 lg:justify-start">
                {s.tags.map((tg) => (
                  <TechChip key={tg} name={tg} />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* the four steps, filling up as the screen is built */}
        <ol className="bs-steps grid grid-cols-4 gap-2 lg:col-start-1">
          {STAGES.map((s, i) => (
            <li key={s.k}>
              <button type="button" data-i={i} onClick={() => go(s.at)} className="bs-step group w-full cursor-pointer text-left" style={vars({ "--tc": s.c, "--n": i })}>
                <span className="block h-1.5 overflow-hidden rounded-full bg-[#14532d]/10">
                  <span className="bs-fill block h-full origin-left" />
                </span>
                <span className="mt-2 flex flex-col items-center gap-1 sm:flex-row sm:gap-2">
                  <span className="bs-ico grid h-7 w-7 shrink-0 place-items-center rounded-lg">
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={s.d} /></svg>
                  </span>
                  <span className="text-[0.72rem] font-bold text-[#0a2417] sm:text-sm">{s.k}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      {/* the scroll distance over which the panel stays in place and plays */}
      <div aria-hidden className="ps-track h-[150vh] lg:h-[220vh]" />
    </section>
  );
}
