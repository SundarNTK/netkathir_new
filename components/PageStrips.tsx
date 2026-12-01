"use client";

import { useEffect, useRef, type ReactNode } from "react";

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

function Frame({ from, to, note, children, tone = "#16a34a", stripRef, caps, capRef }: { from: string; to: string; note: string; children: ReactNode; tone?: string; stripRef: React.RefObject<HTMLDivElement | null>; caps: Cap[]; capRef: React.RefObject<HTMLParagraphElement | null> }) {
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
        {/* live caption: what is happening at this point of the scroll */}
        <p ref={capRef} className="ps-cap relative mx-auto mt-2 flex max-w-2xl flex-wrap items-baseline justify-center gap-x-3 gap-y-1 text-center" aria-live="polite">
          <span data-k className="font-mono text-[0.66rem] font-bold uppercase tracking-[0.28em] text-[color:var(--tone)]">{caps[0].k}</span>
          <span data-t className="text-[0.95rem] text-[#0a2417]/70">{caps[0].t}</span>
        </p>
      </div>
      {/* the scroll distance over which the strip stays in place and plays */}
      <div aria-hidden className="ps-track h-[95vh]" />
    </div>
  );
}

/* ───────────────────────── Services: the build pipeline ───────────────────────── */

const STAGES = [
  { k: "Discover", d: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm10 3-5-5" },
  { k: "Design", d: "M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3" },
  { k: "Build", d: "M8 7l-5 5 5 5m8-10 5 5-5 5M14 4l-4 16" },
  { k: "Scale", d: "M4 18l6-6 4 4 6-8M14 8h6v6" },
];

const PIPE_CAPS: Cap[] = [
  { at: 0, k: "Scroll", t: "Follow an idea through our process" },
  { at: 0.17, k: "Stage 01 · Discover", t: "We map your workflows, data and goals before a single line is written." },
  { at: 0.37, k: "Stage 02 · Design", t: "Architecture, interfaces and AI flows shaped around how your team really works." },
  { at: 0.57, k: "Stage 03 · Build", t: "Iterative delivery with testing and security built in from the first sprint." },
  { at: 0.77, k: "Stage 04 · Scale", t: "Cloud, monitoring and continuous improvement so it keeps performing." },
  { at: 0.95, k: "Live", t: "Working software, running for your team." },
];

export function PipelineStrip({ from, to, note }: { from: string; to: string; note: string }) {
  const cap = useRef<HTMLParagraphElement>(null);
  const ref = useScrub<HTMLDivElement>(undefined, PIPE_CAPS, cap);
  const X0 = 70;
  const X1 = 930;
  const xs = STAGES.map((_, i) => X0 + ((X1 - X0) * (i + 1)) / (STAGES.length + 1));
  const at = (x: number) => (x - X0) / (X1 - X0);
  return (
    <Frame from={from} to={to} note={note} stripRef={ref} caps={PIPE_CAPS} capRef={cap}>
      <div className="ps-pan-wrap">
      <div className="ps-pan">
      <svg viewBox="0 0 1000 200" className="block h-auto w-full overflow-visible" fill="none" aria-hidden>
        <defs>
          <linearGradient id="ps-pipe" x1="0" x2="1">
            <stop offset="0" stopColor="#14532d" />
            <stop offset="0.6" stopColor="#16a34a" />
            <stop offset="1" stopColor="#eab308" />
          </linearGradient>
          {/* a horizontal line has a zero-height box, so its gradient must be laid out in user space */}
          <linearGradient id="ps-pipe-line" gradientUnits="userSpaceOnUse" x1={X0} y1="0" x2={X1} y2="0">
            <stop offset="0" stopColor="#14532d" />
            <stop offset="0.6" stopColor="#16a34a" />
            <stop offset="1" stopColor="#eab308" />
          </linearGradient>
          <radialGradient id="ps-packet">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.35" stopColor="#fde68a" />
            <stop offset="1" stopColor="#facc15" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* the pipe: a dashed track, the travelled part filling over it */}
        <line x1={X0} y1="90" x2={X1} y2="90" stroke="#14532d" strokeOpacity=".15" strokeWidth="10" strokeLinecap="round" />
        <line x1={X0} y1="90" x2={X1} y2="90" stroke="#14532d" strokeOpacity=".35" strokeWidth="2" strokeDasharray="4 10" strokeLinecap="round" />
        <line className="ps-t ps-draw" x1={X0} y1="90" x2={X1} y2="90" stroke="url(#ps-pipe-line)" strokeWidth="6" strokeLinecap="round" pathLength={1} style={win(0, 1)} />

        {STAGES.map((s, i) => {
          const a = at(xs[i]) - 0.035;
          return (
            <g key={s.k} transform={`translate(${xs[i]} 90)`} className="ps-t" style={win(a, a + 0.07)}>
              {/* ripple that expands as the packet arrives */}
              <circle className="ps-ripple" r="34" stroke="#22c55e" strokeWidth="2" />
              <circle r="32" fill="#fff" stroke="#14532d" strokeOpacity=".15" strokeWidth="2" />
              <circle className="ps-fill" r="32" fill="url(#ps-pipe)" />
              {/* outline icon (waiting) → white icon (done) */}
              <g transform="translate(-12 -12)">
                <path className="ps-off" d={s.d} stroke="#14532d" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path className="ps-on" d={s.d} stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </g>
              <text y="64" textAnchor="middle" className="ps-label" fontSize="17" fontWeight="700" fill="#0a2417">{s.k}</text>
              <text y="84" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="2" fill="#16a34a" opacity=".6">{`STAGE 0${i + 1}`}</text>
            </g>
          );
        })}

        {/* the packet riding the pipe */}
        <g className="ps-packet">
          <circle cx={X0} cy="90" r="22" fill="url(#ps-packet)" />
          <circle cx={X0} cy="90" r="7" fill="#fff" stroke="#eab308" strokeWidth="3" />
        </g>
      </svg>
      </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Products: the app assembling itself ───────────────────────── */

const BUILD_CAPS: Cap[] = [
  { at: 0, k: "Prototype", t: "A blueprint and an idea" },
  { at: 0.12, k: "Wireframe", t: "The layout takes shape" },
  { at: 0.3, k: "Interface", t: "Navigation, header and the first screens" },
  { at: 0.55, k: "Data & insights", t: "Live numbers and charts wired in" },
  { at: 0.8, k: "Launch", t: "Tested, polished and ready to ship" },
  { at: 0.93, k: "In production", t: "Built in-house, run by real teams" },
];

export function AssembleStrip({ from, to, note }: { from: string; to: string; note: string }) {
  const pct = useRef<HTMLSpanElement>(null);
  const cap = useRef<HTMLParagraphElement>(null);
  const ref = useScrub<HTMLDivElement>(
    (p) => {
      if (pct.current) pct.current.textContent = `${Math.round(Math.min(1, p / 0.9) * 100)}%`;
    },
    BUILD_CAPS,
    cap
  );
  return (
    <Frame from={from} to={to} note={note} stripRef={ref} caps={BUILD_CAPS} capRef={cap}>
      <div className="relative mx-auto grid max-w-4xl items-center gap-6 sm:grid-cols-[1fr_auto]">
        {/* the app window */}
        <div className="relative">
          {/* blueprint grid: it fades as the real product takes shape */}
          <span aria-hidden className="ps-blueprint pointer-events-none absolute -inset-4 rounded-[1.6rem] [background-image:linear-gradient(rgba(14,116,144,0.16)_1px,transparent_1px),linear-gradient(90deg,rgba(14,116,144,0.16)_1px,transparent_1px)] [background-size:18px_18px]" />
          <div className="ps-t ps-window relative overflow-hidden rounded-2xl border border-[#0e7490]/30 bg-white shadow-[0_30px_60px_-34px_rgba(14,116,144,0.7)]" style={win(0, 0.1)}>
            <div className="ps-t ps-fade flex items-center gap-1.5 border-b border-[#0a2417]/[0.06] bg-[#f6f8f7] px-3 py-2" style={win(0.04, 0.14)}>
              {["#f87171", "#fbbf24", "#34d399"].map((c) => <span key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />)}
              <span className="ml-3 h-2.5 w-40 rounded-full bg-[#0a2417]/[0.07]" />
            </div>
            <div className="grid grid-cols-[4.5rem_1fr] gap-3 p-3 sm:grid-cols-[6.5rem_1fr]">
              {/* sidebar */}
              <div className="space-y-2 rounded-xl bg-[#f3fbf6] p-2">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="ps-t ps-slide block h-3 rounded-full bg-[#16a34a]/25" style={win(0.14 + i * 0.04, 0.22 + i * 0.04, { width: `${[90, 70, 80, 60][i]}%` })} />
                ))}
              </div>
              <div className="min-w-0 space-y-3">
                {/* header bar */}
                <span className="ps-t ps-grow block h-6 origin-left rounded-lg bg-[linear-gradient(90deg,#14532d,#16a34a,#eab308)]" style={win(0.3, 0.42)} />
                {/* stat cards */}
                <div className="grid grid-cols-3 gap-2">
                  {["#16a34a", "#0e7490", "#ca8a04"].map((c, i) => (
                    <span key={c} className="ps-t ps-pop block rounded-xl border border-[#0a2417]/[0.06] bg-white p-2 shadow-[0_8px_16px_-12px_rgba(10,36,23,0.5)]" style={win(0.42 + i * 0.05, 0.5 + i * 0.05)}>
                      <span className="block h-2 w-1/2 rounded-full" style={{ background: c, opacity: 0.5 }} />
                      <span className="mt-2 block h-4 w-3/4 rounded-md" style={{ background: c }} />
                    </span>
                  ))}
                </div>
                {/* chart */}
                <svg viewBox="0 0 600 80" preserveAspectRatio="none" className="block h-16 w-full overflow-visible rounded-xl bg-[#f8faf9] sm:h-20" fill="none">
                  <path className="ps-t ps-fade" d="M0 68 L80 55 L160 59 L240 39 L320 43 L400 23 L480 30 L600 9 V80 H0Z" fill="url(#ps-area)" style={win(0.66, 0.8)} />
                  <path className="ps-t ps-draw" d="M0 68 L80 55 L160 59 L240 39 L320 43 L400 23 L480 30 L600 9" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength={1} style={win(0.6, 0.78)} />
                  <defs>
                    <linearGradient id="ps-area" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#22c55e" stopOpacity=".3" />
                      <stop offset="1" stopColor="#22c55e" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                </svg>
                <span className="ps-t ps-pop inline-block rounded-full bg-[#14532d] px-4 py-1.5 text-[0.7rem] font-bold text-white" style={win(0.8, 0.87)}>Launch</span>
              </div>
            </div>
          </div>
          {/* the stamp */}
          <span className="ps-t ps-stamp absolute right-2 top-9 z-10 rounded-xl border-[3px] border-[#16a34a] bg-white/95 px-2 py-1 font-mono text-[0.6rem] font-black uppercase tracking-[0.16em] text-[#16a34a] shadow-lg sm:-right-6 sm:-top-4 sm:px-3 sm:py-1.5 sm:text-xs sm:tracking-[0.2em]" style={win(0.88, 0.96)}>
            In production ✓
          </span>
        </div>
        {/* build meter */}
        <div className="flex items-center gap-4 sm:flex-col sm:items-end">
          <span className="font-mono text-[0.66rem] font-bold uppercase tracking-[0.3em] text-[#0e7490]">Build</span>
          <span ref={pct} className="font-display text-[clamp(2.4rem,5vw,3.6rem)] font-semibold leading-none text-[#0a2417]">0%</span>
          <span className="relative h-2 w-40 overflow-hidden rounded-full bg-[#0a2417]/[0.07] sm:w-36">
            <span className="ps-t ps-grow absolute inset-0 origin-left rounded-full bg-[linear-gradient(90deg,#0e7490,#16a34a,#eab308)]" style={win(0, 0.9)} />
          </span>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Projects: the commit graph ───────────────────────── */

const BRANCHES = [
  { d: "M120 110 C 160 110, 160 48, 200 48 H 360 C 400 48, 400 110, 440 110", x0: 120, x1: 440, c: "#0ea5e9", name: "idea", commits: [230, 290, 340], y: 48 },
  { d: "M300 110 C 340 110, 340 172, 380 172 H 580 C 620 172, 620 110, 660 110", x0: 300, x1: 660, c: "#a855f7", name: "design", commits: [410, 470, 540], y: 172 },
  { d: "M520 110 C 560 110, 560 48, 600 48 H 820 C 860 48, 860 110, 900 110", x0: 520, x1: 900, c: "#f59e0b", name: "build", commits: [640, 700, 760, 800], y: 48 },
];

const COMMIT_CAPS: Cap[] = [
  { at: 0, k: "main", t: "Every project starts from a stable base" },
  { at: 0.08, k: "feature/idea", t: "The idea branches off and gets shaped" },
  { at: 0.3, k: "feature/design", t: "Design work runs in parallel" },
  { at: 0.52, k: "feature/build", t: "Building, reviewing and testing, commit by commit" },
  { at: 0.8, k: "Merge", t: "Everything lands back on main" },
  { at: 0.94, k: "v1.0", t: "Released and delivered" },
];

export function CommitStrip({ from, to, note }: { from: string; to: string; note: string }) {
  const cap = useRef<HTMLParagraphElement>(null);
  const ref = useScrub<HTMLDivElement>(undefined, COMMIT_CAPS, cap);
  const X0 = 40;
  const X1 = 960;
  const at = (x: number) => (x - X0) / (X1 - X0);
  return (
    <Frame from={from} to={to} note={note} stripRef={ref} caps={COMMIT_CAPS} capRef={cap}>
      <div className="ps-pan-wrap">
      <div className="ps-pan">
      <svg viewBox="0 0 1000 220" className="block h-auto w-full overflow-visible" fill="none" aria-hidden>
        {/* main line */}
        <line x1={X0} y1="110" x2={X1} y2="110" stroke="#14532d" strokeOpacity=".12" strokeWidth="8" strokeLinecap="round" />
        <line className="ps-t ps-draw" x1={X0} y1="110" x2={X1} y2="110" stroke="#16a34a" strokeWidth="5" strokeLinecap="round" pathLength={1} style={win(0, 1)} />
        <text x={X0} y="94" fontSize="12" fontWeight="800" letterSpacing="2" fill="#16a34a">MAIN</text>

        {BRANCHES.map((b) => (
          <g key={b.name}>
            <path d={b.d} stroke={b.c} strokeOpacity=".15" strokeWidth="6" strokeLinecap="round" />
            <path className="ps-t ps-draw" d={b.d} stroke={b.c} strokeWidth="4" strokeLinecap="round" pathLength={1} style={win(at(b.x0), at(b.x1))} />
            <text x={(b.x0 + b.x1) / 2} y={b.y === 48 ? 30 : 200} textAnchor="middle" fontSize="13" fontWeight="800" fill={b.c} className="ps-t ps-fade" style={win(at(b.x0) + 0.05, at(b.x0) + 0.12)}>{`feature/${b.name}`}</text>
            {b.commits.map((x) => (
              <g key={x} transform={`translate(${x} ${b.y})`} className="ps-t" style={win(at(x) - 0.01, at(x) + 0.03)}>
                <circle className="ps-ripple" r="12" stroke={b.c} strokeWidth="2" />
                <circle className="ps-dot" r="8" fill="#fff" stroke={b.c} strokeWidth="4" />
              </g>
            ))}
          </g>
        ))}

        {/* merge / branch points on main */}
        {[120, 300, 440, 520, 660, 900].map((x) => (
          <g key={x} transform={`translate(${x} 110)`} className="ps-t" style={win(at(x) - 0.01, at(x) + 0.03)}>
            <circle className="ps-dot" r="7" fill="#16a34a" stroke="#fff" strokeWidth="3" />
          </g>
        ))}

        {/* HEAD rides the main line */}
        <g className="ps-head">
          <g transform={`translate(${X0} 110)`}>
            <circle r="14" fill="#fde68a" opacity=".45" />
            <circle r="7" fill="#fff" stroke="#14532d" strokeWidth="3" />
            <rect x="-20" y="16" width="40" height="17" rx="8.5" fill="#14532d" />
            <text y="28.5" textAnchor="middle" fontSize="10" fontWeight="800" letterSpacing="1" fill="#fde68a">HEAD</text>
          </g>
        </g>

        {/* the release tag */}
        <g transform={`translate(${X1} 110)`} className="ps-t ps-tag" style={win(0.93, 0.99)}>
          <g className="ps-tag-in">
            <path d="M-6 -62 h64 a8 8 0 0 1 8 8 v22 a8 8 0 0 1 -8 8 h-64 l-12 -19 z" fill="#14532d" />
            <text x="26" y="-38" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fde68a">v1.0</text>
            <line x1="0" y1="-24" x2="0" y2="-8" stroke="#14532d" strokeWidth="2.5" />
            {[[-30, -70], [64, -78], [80, -30], [-26, -20]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="3.5" fill={["#facc15", "#22c55e", "#0ea5e9", "#a855f7"][i]} className="ps-confetti" />
            ))}
          </g>
        </g>
      </svg>
      </div>
      </div>
    </Frame>
  );
}
