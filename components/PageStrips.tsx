"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { TechChip } from "./Showcase";

/**
 * Scroll-scrubbed story strips for the Services, Products and Projects pages (each replaces the paper-plane strip there).
 * One rAF loop per strip writes a single smoothed CSS variable, --p (0 → 1), onto the strip as it scrolls through the
 * screen; every visual piece derives its own local progress in CSS:
 *   --t: clamp(0, (p - a) / (b - a), 1)       (each piece sets its own --a / --b window)
 * so nothing in React re-renders while scrolling, and only transform / opacity / stroke-dashoffset change.
 */
function useScrub<T extends HTMLElement>(onFrame?: (p: number) => void, caps?: Cap[], capRef?: React.RefObject<HTMLParagraphElement | null>) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    const scene = el?.closest<HTMLElement>("[data-ps-scene]");
    if (!el || !scene) return;
    const writeCap = caps && capRef ? captionWriter(caps, capRef) : null;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      scene.dataset.static = "1";
      el.style.setProperty("--p", "1");
      el.dataset.done = "1";
      onFrame?.(1);
      writeCap?.(1);
      return;
    }
    let shown = 0;
    let target = 0;
    let raf = 0;
    const measure = () => {
      // The strip sticks while its scene scrolls past: progress runs from "the strip just stuck" (0) to "it is about
      // to be released" (1). Nothing plays before the visitor scrolls, so the page always opens on an unplayed scene.
      const r = scene.getBoundingClientRect();
      const stick = parseFloat(getComputedStyle(el).top) || 0;
      const travel = Math.max(1, r.height - el.offsetHeight);
      target = Math.min(1, Math.max(0, (stick - r.top) / travel));
    };
    const frame = () => {
      raf = 0;
      const d = target - shown;
      shown = Math.abs(d) < 0.0008 ? target : shown + d * 0.14; // eased toward the scroll position: glides, never jumps
      el.style.setProperty("--p", shown.toFixed(4));
      el.toggleAttribute("data-done", shown > 0.965);
      onFrame?.(shown);
      writeCap?.(shown);
      if (shown !== target) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      measure();
      if (!raf) raf = requestAnimationFrame(frame);
    };
    kick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onFrame is a stable per-strip writer
  }, []);
  return ref;
}

/** live caption: picks the line for the current progress and swaps it in (no React state while scrolling) */
type Cap = { at: number; k: string; t: string };
function captionWriter(caps: Cap[], el: React.RefObject<HTMLParagraphElement | null>) {
  let last = -1;
  return (p: number) => {
    let i = 0;
    caps.forEach((c, j) => {
      if (p >= c.at) i = j;
    });
    if (i === last || !el.current) return;
    last = i;
    const k = el.current.querySelector("[data-k]");
    const t = el.current.querySelector("[data-t]");
    if (k) k.textContent = caps[i].k;
    if (t) t.textContent = caps[i].t;
    el.current.classList.remove("ps-cap-in");
    void el.current.offsetWidth; // restart the little entrance
    el.current.classList.add("ps-cap-in");
  };
}

/** a piece's progress window: style={win(a, b)} gives it --t from 0 (at p = a) to 1 (at p = b) */
const win = (a: number, b: number, extra?: Record<string, string | number>) => ({ ["--a" as string]: a, ["--b" as string]: b, ...extra });

function Frame({ from, to, note, children, tone = "#16a34a", stripRef }: { from: string; to: string; note: string; children: ReactNode; tone?: string; stripRef: React.RefObject<HTMLDivElement | null>; caps: Cap[]; capRef: React.RefObject<HTMLParagraphElement | null> }) {
  return (
    <div data-nolift data-ps-scene className="ps-scene relative mx-auto my-6 w-full max-w-7xl px-4 sm:px-6">
      <div ref={stripRef} className="ps sticky top-[max(5.5rem,calc(50vh-15rem))] z-10 overflow-hidden rounded-[2rem] border border-[#14532d]/10 bg-[linear-gradient(135deg,#ffffff_0%,#f3fbf6_55%,#fefce8_100%)] px-4 pb-5 pt-5 shadow-[0_40px_90px_-60px_rgba(20,83,45,0.7)] sm:px-8 sm:pt-7" style={{ ["--tone" as string]: tone }}>
        <span aria-hidden className="pointer-events-none absolute inset-0 opacity-50 [background-image:radial-gradient(rgba(22,163,74,0.12)_1px,transparent_1.2px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_50%_50%,#000,transparent_75%)]" />
        {/* scroll progress hairline along the top edge */}
        <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-[#14532d]/[0.06]">
          <span className="ps-t ps-grow absolute inset-0 origin-left bg-[linear-gradient(90deg,#14532d,#16a34a,#eab308)]" style={win(0, 1)} />
        </span>
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <span className="ps-from rounded-full bg-white px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-[#14532d] shadow-sm ring-1 ring-[#14532d]/10">{from}</span>
          <p className="ps-t ps-note order-last w-full text-center font-display text-lg text-[#14532d] sm:order-none sm:w-auto sm:text-2xl" style={win(0.85, 0.97)}>{note}</p>
          <span className="ps-to inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-white shadow-sm">
            <span className="ps-led h-2 w-2 rounded-full bg-white/70" />
            {to}
          </span>
        </div>
        <div className="relative mt-4">{children}</div>
      </div>
      {/* the scroll distance over which the strip stays in place and plays */}
      <div aria-hidden className="ps-track h-[95vh]" />
    </div>
  );
}

/* ───────────────────────── Services: the build pipeline ───────────────────────── */

const PIPE = [
  { k: "Discover", d: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm10 3-5-5", c: "#059669", t: "We map your workflows, data and goals before a single line is written.", tags: ["Roadmaps", "Modernization"] },
  { k: "Design", d: "M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3", c: "#0284c7", t: "Architecture, interfaces and AI flows shaped around how your team really works.", tags: ["Architecture", "React"] },
  { k: "Build", d: "M8 7l-5 5 5 5m8-10 5 5-5 5M14 4l-4 16", c: "#7c3aed", t: "Iterative delivery with testing and security built in from the first sprint.", tags: ["Python", "OpenAI", "n8n"] },
  { k: "Scale", d: "M4 18l6-6 4 4 6-8M14 8h6v6", c: "#d97706", t: "Cloud, monitoring and continuous improvement so it keeps performing.", tags: ["AWS", "Kubernetes", "Docker"] },
];

const PIPE_CAPS: Cap[] = [
  { at: 0, k: "Scroll", t: "Follow an idea through our process" },
  { at: 0.17, k: "Stage 01 · Discover", t: "We map your workflows, data and goals before a single line is written." },
  { at: 0.37, k: "Stage 02 · Design", t: "Architecture, interfaces and AI flows shaped around how your team really works." },
  { at: 0.57, k: "Stage 03 · Build", t: "Iterative delivery with testing and security built in from the first sprint." },
  { at: 0.77, k: "Stage 04 · Scale", t: "Cloud, monitoring and continuous improvement so it keeps performing." },
  { at: 0.95, k: "Live", t: "Working software, running for your team." },
];

/** Services: an idea travels a glowing line; four stage cards light up as it reaches them, and it goes live at the end. */
export function PipelineStrip({ from, to, note }: { from: string; to: string; note: string }) {
  const cap = useRef<HTMLParagraphElement>(null);
  const ref = useScrub<HTMLDivElement>(undefined, PIPE_CAPS, cap);
  const n = PIPE.length;
  const cx = (i: number) => (i + 0.5) / n; // column centre, 0..1 across the line
  const start = (i: number) => 0.04 + 0.86 * cx(i) - 0.07; // when the orb gets to stage i
  return (
    <Frame from={from} to={to} note={note} stripRef={ref} caps={PIPE_CAPS} capRef={cap}>
      {/* the line: nodes sit above their cards (wide screens) */}
      <div className="relative hidden h-[4.2rem] sm:block">
        <span className="absolute inset-x-[2%] top-1/2 h-[7px] -translate-y-1/2 rounded-full bg-[#14532d]/[0.09]" />
        <span className="absolute inset-x-[2%] top-1/2 h-[7px] -translate-y-1/2 overflow-hidden rounded-full">
          <span className="ps-t ps-grow ps-flowline absolute inset-0 origin-left rounded-full" style={win(0.02, 0.94)} />
        </span>
        {/* the travelling orb */}
        <span className="pointer-events-none absolute inset-x-[2%] top-1/2 h-0">
          <span className="ps-t ps-orb absolute top-0 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full" style={win(0.02, 0.94)} />
        </span>
        {PIPE.map((s, i) => (
          <span key={s.k} className="ps-t ps-node absolute top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full font-display text-[0.95rem] font-bold" style={{ ...win(start(i), start(i) + 0.07), left: `${(0.02 + 0.96 * cx(i)) * 100}%`, ["--tc" as string]: s.c }}>
            <span aria-hidden className="ps-ripple-h absolute -inset-[5px] rounded-full" />
            <span aria-hidden className="ps-node-fill absolute inset-0 rounded-full" />
            <span className="relative">{i + 1}</span>
          </span>
        ))}
        {/* the finish */}
        <span className="ps-live-node absolute right-0 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-white">
          <span aria-hidden className="ps-ripple-live absolute -inset-[5px] rounded-full" />
          <svg viewBox="0 0 24 24" className="relative h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 14l6-6 4 4 6-8M16 4h4v4" /><path d="M5 20h14" /></svg>
        </span>
      </div>

      {/* the stages */}
      <div className="mt-2 grid grid-cols-2 gap-3 sm:mt-1 sm:grid-cols-4 sm:gap-4">
        {PIPE.map((s, i) => {
          const a = start(i);
          const nextA = i < n - 1 ? start(i + 1) : 0.95;
          return (
            <div key={s.k} className="ps-t ps-card relative overflow-hidden rounded-2xl bg-white p-3.5 sm:p-4" style={{ ...win(a, a + 0.08), ["--tc" as string]: s.c }}>
              <span aria-hidden className="ps-t ps-grow absolute inset-x-0 top-0 h-[3px] origin-left" style={{ ...win(a + 0.02, nextA), background: `linear-gradient(90deg, ${s.c}, color-mix(in srgb, ${s.c} 40%, #fde68a))` }} />
              <div className="flex items-center justify-between gap-2">
                <span className="ps-ico relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl sm:h-11 sm:w-11">
                  <span aria-hidden className="ps-ico-fill absolute inset-0" />
                  <svg viewBox="0 0 24 24" className="relative h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path className="ps-draw" d={s.d} pathLength={1} /></svg>
                </span>
                <span className="ps-t ps-pop grid h-6 w-6 place-items-center rounded-full text-white" style={{ ...win(nextA - 0.03, nextA + 0.03), background: s.c }}>
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 13l4 4L19 7" /></svg>
                </span>
              </div>
              <p className="mt-2.5 font-mono text-[0.58rem] font-bold uppercase tracking-[0.26em]" style={{ color: s.c }}>Stage 0{i + 1}</p>
              <h4 className="font-display text-[1.05rem] font-semibold leading-tight text-[#0a2417] sm:text-lg">{s.k}</h4>
              <p className="mt-1 hidden text-[0.78rem] leading-snug text-[#0a2417]/60 lg:block">{s.t}</p>
              <div className="mt-2.5 hidden flex-wrap gap-1.5 sm:flex">
                {s.tags.map((tg) => (
                  <TechChip key={tg} name={tg} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Frame>
  );
}

/* ───────────────────────── Products: the launch stage ───────────────────────── */

const LAUNCH = [
  { n: "GoByt", d: "City discovery & travel", c: "#15504f", c2: "#ff6a00" },
  { n: "Garage Bill", d: "Wrenches to Wallets", c: "#0284c7", c2: "#f59e0b" },
  { n: "HRMS", d: "People operations, simplified", c: "#7c3aed", c2: "#ec4899" },
  { n: "Coolie", d: "Something new is on its way", c: "#94a3b8", c2: "#cbd5e1", soon: true },
];

const BUILD_CAPS: Cap[] = [{ at: 0, k: "", t: "" }];

/** Products: a launch stage. One big app window builds for each product in turn (grey wireframe → its own colours → Live) while the product list beside it tracks progress. */
export function AssembleStrip({ from, to, note }: { from: string; to: string; note: string }) {
  const cap = useRef<HTMLParagraphElement>(null);
  const ref = useScrub<HTMLDivElement>(undefined, BUILD_CAPS, cap);
  const live = LAUNCH.filter((p) => !p.soon);
  const slot = 0.3; // each live product's share of the scroll
  const a0 = (i: number) => 0.04 + i * slot;
  return (
    <Frame from={from} to={to} note={note} stripRef={ref} caps={BUILD_CAPS} capRef={cap}>
      <div className="grid items-stretch gap-4 sm:grid-cols-[1.2fr_1fr] sm:gap-5">
        {/* the stage */}
        <div className="relative h-[14.5rem] overflow-hidden rounded-2xl border border-[#0a2417]/[0.07] bg-[linear-gradient(160deg,#f4fbf7,#eef6f2)] sm:h-[17.5rem]">
          <span aria-hidden className="ps-blueprint pointer-events-none absolute inset-0 [background-image:linear-gradient(rgba(14,116,144,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(14,116,144,0.12)_1px,transparent_1px)] [background-size:20px_20px]" />
          {live.map((p, i) => {
            const a = a0(i);
            const b = a + slot;
            return (
              <div key={p.n} className="ps-t ps-fade absolute inset-0 grid place-items-center p-3 sm:p-5" style={win(a, a + 0.05)}>
                <div className={`${i < live.length - 1 ? "ps-t ps-fadeout" : ""} w-full max-w-md`} style={i < live.length - 1 ? win(b - 0.02, b + 0.04) : undefined}>
                  <div className="ps-t pr-stage overflow-hidden rounded-2xl border border-[#0a2417]/[0.08] bg-white" style={{ ...win(a + 0.02, a + 0.2), ["--tc" as string]: p.c, ["--tc2" as string]: p.c2 }}>
                    <div className="flex items-center gap-1.5 border-b border-[#0a2417]/[0.06] bg-[#f6f8f7] px-3 py-2">
                      {[0, 1, 2].map((k) => <span key={k} className="h-2 w-2 rounded-full bg-[#0a2417]/15" />)}
                      <span className="pr-bar2 ml-2 h-2 w-24 rounded-full" />
                      <span className="relative ml-auto h-5 w-16">
                        <span className="pr-pill-a absolute right-0 rounded-full bg-[#eef2ef] px-2 py-0.5 font-mono text-[0.5rem] font-bold uppercase tracking-[0.2em] text-[#0a2417]/55">Prototype</span>
                        <span className="pr-pill-b absolute right-0 inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[0.5rem] font-bold uppercase tracking-[0.2em] text-white" style={{ background: p.c }}>
                          <span className="pr-livedot h-1.5 w-1.5 rounded-full bg-white" />
                          Live
                        </span>
                      </span>
                    </div>
                    <div className="grid grid-cols-[3.2rem_1fr] gap-2.5 p-3 sm:grid-cols-[4.2rem_1fr]">
                      <div className="space-y-1.5 rounded-lg bg-[#f3f7f5] p-1.5">
                        {[0, 1, 2, 3].map((k) => <span key={k} className="pr-bar block h-2 rounded-full" style={{ width: `${[90, 70, 80, 60][k]}%`, opacity: 0.7 }} />)}
                      </div>
                      <div className="space-y-2">
                        <span className="pr-bar block h-6 rounded-lg" />
                        <div className="grid grid-cols-3 gap-1.5">
                          <span className="pr-bar2 block h-9 rounded-lg" />
                          <span className="pr-bar block h-9 rounded-lg opacity-80" />
                          <span className="pr-bar2 block h-9 rounded-lg opacity-70" />
                        </div>
                        <svg viewBox="0 0 240 46" className="block h-10 w-full sm:h-12" fill="none" aria-hidden>
                          <path d="M2 38 L40 28 L78 33 L116 16 L154 22 L192 8 L238 13" stroke={p.c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="ps-draw" />
                        </svg>
                      </div>
                    </div>
                  </div>
                  <p className="mt-2 text-center font-display text-lg font-semibold text-[#0a2417]">{p.n}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* the product list: each row fills a progress ring while its app builds, then ticks */}
        <ul className="flex flex-col justify-between gap-2.5">
          {LAUNCH.map((p, i) => {
            const a = a0(i);
            const b = a + slot;
            return (
              <li key={p.n} className={`relative flex flex-1 items-center gap-3 overflow-hidden rounded-2xl bg-white px-3 py-2.5 ring-1 ${p.soon ? "pr-soon ring-[#64748b]/25" : "ring-[#0a2417]/[0.07]"}`} style={{ ["--tc" as string]: p.c }}>
                {!p.soon && (
                  <span aria-hidden className="ps-t ps-fade absolute inset-0" style={win(a, a + 0.05)}>
                    <span className="ps-t ps-fadeout absolute inset-0" style={{ ...win(b - 0.02, b + 0.04), background: `linear-gradient(90deg, color-mix(in srgb, ${p.c} 12%, transparent), transparent)`, boxShadow: `inset 3px 0 0 ${p.c}` }} />
                  </span>
                )}
                <span className="relative grid h-11 w-11 shrink-0 place-items-center">
                  <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full -rotate-90" fill="none" aria-hidden>
                    <circle cx="20" cy="20" r="17" stroke="rgba(10,36,23,0.08)" strokeWidth="3.5" />
                    {!p.soon && <circle className="ps-t pr-ring" cx="20" cy="20" r="17" stroke={p.c} strokeWidth="3.5" strokeLinecap="round" pathLength={1} style={win(a + 0.02, b)} />}
                  </svg>
                  <span className="relative font-display text-sm font-bold" style={{ color: p.soon ? "#94a3b8" : p.c }}>{p.n[0]}</span>
                </span>
                <span className="relative min-w-0 flex-1">
                  <span className="block truncate font-display text-[1.02rem] font-semibold leading-tight text-[#0a2417]">{p.n}</span>
                  <span className="block truncate text-[0.74rem] text-[#0a2417]/55">{p.d}</span>
                </span>
                {p.soon ? (
                  <span className="relative shrink-0 rounded-full border border-dashed border-[#64748b]/50 px-2.5 py-0.5 font-mono text-[0.54rem] font-bold uppercase tracking-[0.2em] text-[#64748b]">Soon</span>
                ) : (
                  <span className="ps-t ps-pop relative grid h-6 w-6 shrink-0 place-items-center rounded-full text-white" style={{ ...win(b - 0.03, b + 0.03), background: p.c }}>
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 13l4 4L19 7" /></svg>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Projects: the delivery line ───────────────────────── */

const SECTORS = [
  { k: "Healthcare", c: "#e11d48", d: "M3 12h4l2-5 4 10 2-5h6" },
  { k: "Education", c: "#0284c7", d: "M12 4 2 9l10 5 10-5-10-5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5" },
  { k: "eCommerce", c: "#7c3aed", d: "M3 4h2l2 11h10l2-8H7M9 20h.01M16 20h.01" },
  { k: "Manufacturing", c: "#d97706", d: "M3 21V10l6 4V10l6 4V6h6v15H3z" },
  { k: "HR", c: "#0d9488", d: "M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20a6 6 0 0 1 12 0M14 20a6 6 0 0 1 8 0" },
  { k: "Agriculture", c: "#16a34a", d: "M12 21v-8m0 0c0-4 3-7 8-7 0 4-3 7-8 7zm0 0C12 9 9 6 4 6c0 4 3 7 8 7z" },
];

const COMMIT_CAPS: Cap[] = [
  { at: 0, k: "Brief", t: "Every project starts with a clear brief" },
  { at: 0.1, k: "Healthcare", t: "Software that keeps care running" },
  { at: 0.27, k: "Education", t: "Learning platforms people enjoy using" },
  { at: 0.43, k: "eCommerce", t: "Stores and systems built to sell" },
  { at: 0.58, k: "Manufacturing", t: "Operations connected end to end" },
  { at: 0.72, k: "HR & Agriculture", t: "People and field work, digitised" },
  { at: 0.94, k: "Delivered", t: "50+ projects, delivered and supported" },
];

/** Projects: a delivery line. A parcel rides a metro-style route through the industries we serve; each station lights up as it arrives. */
export function CommitStrip({ from, to, note }: { from: string; to: string; note: string }) {
  const cap = useRef<HTMLParagraphElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const ref = useScrub<HTMLDivElement>(
    (p) => {
      if (count.current) count.current.textContent = String(Math.round(Math.min(1, p / 0.94) * 50));
    },
    COMMIT_CAPS,
    cap
  );
  const n = SECTORS.length;
  const frac = (i: number) => (i + 0.5) / (n + 0.6); // station position along the line, 0..1
  const hit = (i: number) => 0.04 + 0.86 * frac(i) - 0.05; // when the parcel reaches it
  return (
    <Frame from={from} to={to} note={note} stripRef={ref} caps={COMMIT_CAPS} capRef={cap}>
      {/* desktop: the route */}
      <div className="relative mx-1 hidden h-[12.5rem] sm:block">
        <span className="absolute inset-x-0 top-1/2 h-[9px] -translate-y-1/2 rounded-full bg-[#14532d]/[0.09]" />
        <span className="absolute inset-x-0 top-1/2 h-[9px] -translate-y-1/2 overflow-hidden rounded-full">
          <span className="ps-t ps-grow ps-flowline absolute inset-0 origin-left rounded-full" style={win(0.02, 0.92)} />
        </span>
        <span className="pointer-events-none absolute inset-x-0 top-1/2 h-0">
          <span className="ps-t ps-orb absolute top-0 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full" style={win(0.02, 0.92)} />
        </span>
        {SECTORS.map((s, i) => {
          const up = i % 2 === 0;
          return (
            <div key={s.k} className="ps-t absolute top-1/2 -translate-x-1/2" style={{ ...win(hit(i), hit(i) + 0.08), left: `${frac(i) * 100}%`, ["--tc" as string]: s.c }}>
              <span className="ps-node absolute left-1/2 top-0 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full">
                <span aria-hidden className="ps-ripple-h absolute -inset-[5px] rounded-full" />
                <span aria-hidden className="ps-node-fill absolute inset-0 rounded-full" />
                <svg viewBox="0 0 24 24" className="relative h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={s.d} /></svg>
              </span>
              {/* stem + label */}
              <span aria-hidden className={`pj-stem absolute left-1/2 w-[2px] -translate-x-1/2 ${up ? "bottom-6 h-7" : "top-6 h-7"}`} />
              <span className={`pj-label absolute left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white py-1 pl-3 pr-1.5 text-[0.8rem] font-bold text-[#0a2417] ${up ? "bottom-[3.9rem]" : "top-[3.9rem]"}`}>
                {s.k}
                <span className="grid h-5 w-5 place-items-center rounded-full text-white" style={{ background: s.c }}>
                  <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 13l4 4L19 7" /></svg>
                </span>
              </span>
            </div>
          );
        })}
        {/* the finish: the delivered flag */}
        <span className="ps-live-node absolute right-0 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full text-white">
          <span aria-hidden className="ps-ripple-live absolute -inset-[5px] rounded-full" />
          <svg viewBox="0 0 24 24" className="relative h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>
        </span>
      </div>

      {/* phones: the same stations as a grid that fills in */}
      <div className="grid grid-cols-2 gap-2.5 sm:hidden">
        {SECTORS.map((s, i) => (
          <div key={s.k} className="ps-t pr-card flex items-center gap-2.5 rounded-2xl bg-white p-2.5" style={{ ...win(hit(i), hit(i) + 0.1), ["--tc" as string]: s.c }}>
            <span className="ps-node relative grid h-9 w-9 shrink-0 place-items-center rounded-xl">
              <span aria-hidden className="ps-node-fill absolute inset-0 rounded-xl" />
              <svg viewBox="0 0 24 24" className="relative h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={s.d} /></svg>
            </span>
            <span className="text-[0.82rem] font-bold leading-tight text-[#0a2417]">{s.k}</span>
          </div>
        ))}
      </div>

      {/* the counter */}
      <div className="mt-3 flex items-baseline justify-center gap-3 sm:mt-1">
        <span className="font-display text-[clamp(2.2rem,4.4vw,3.4rem)] font-semibold leading-none text-[#0a2417]">
          <span ref={count}>0</span>
          <span className="text-[#16a34a]">+</span>
        </span>
        <span className="font-mono text-[0.66rem] font-bold uppercase tracking-[0.3em] text-[#14532d]/60">projects delivered</span>
      </div>
    </Frame>
  );
}
