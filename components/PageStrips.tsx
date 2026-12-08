"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Scroll-scrubbed story strips for the Services and Projects pages (each replaces the paper-plane strip there).
 * One rAF loop per strip writes a single smoothed CSS variable, --p (0 → 1), onto the strip as it scrolls through the
 * screen; every visual piece derives its own local progress in CSS:
 *   --t: clamp(0, (p - a) / (b - a), 1)       (each piece sets its own --a / --b window)
 * so nothing in React re-renders while scrolling, and only transform / opacity / stroke-dashoffset change.
 */
export function useScrub<T extends HTMLElement>(onFrame?: (p: number) => void, still?: string, caps?: Cap[], capRef?: React.RefObject<HTMLParagraphElement | null>) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    const scene = el?.closest<HTMLElement>("[data-ps-scene]");
    if (!el || !scene) return;
    const writeCap = caps && capRef ? captionWriter(caps, capRef) : null;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || (still && window.matchMedia(still).matches)) {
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
    let prev = 0;
    // The strip sticks while its scene scrolls past: progress runs from "the strip just stuck" (0) to "it is about
    // to be released" (1). Nothing plays before the visitor scrolls, so the page always opens on an unplayed scene.
    // The geometry is measured only when the layout changes; scrolling itself does no layout reads at all.
    let top0 = 0;
    let stick = 0;
    let travel = 1;
    const geom = () => {
      const r = scene.getBoundingClientRect();
      top0 = r.top + window.scrollY;
      stick = parseFloat(getComputedStyle(el).top) || 0;
      travel = Math.max(1, r.height - el.offsetHeight);
    };
    const measure = () => {
      target = Math.min(1, Math.max(0, (stick - (top0 - window.scrollY)) / travel));
    };
    const frame = (now: number) => {
      raf = 0;
      const d = target - shown;
      // eased toward the scroll position: glides, never jumps. By elapsed time, so a slow phone does not trail behind.
      const step = 1 - Math.pow(0.86, prev ? Math.min(12, (now - prev) / 16.7) : 1);
      prev = now;
      shown = Math.abs(d) < 0.0008 ? target : shown + d * step;
      el.style.setProperty("--p", shown.toFixed(4));
      el.toggleAttribute("data-done", shown > 0.965);
      onFrame?.(shown);
      writeCap?.(shown);
      if (shown !== target) raf = requestAnimationFrame(frame);
      else prev = 0;
    };
    const kick = () => {
      measure();
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const remeasure = () => {
      geom();
      kick();
    };
    const ro = new ResizeObserver(remeasure);
    ro.observe(scene);
    ro.observe(document.body);
    remeasure();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", remeasure);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", remeasure);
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
    <div data-nolift data-ps-scene className="ps-scene pg-in relative mx-auto my-6 w-full max-w-7xl px-4 sm:px-6" style={{ ["--d" as string]: "0.28s" }}>
      <div ref={stripRef} className="ps sticky top-[max(5.5rem,calc(50vh-15rem))] z-10 overflow-hidden rounded-[2rem] border border-[#14532d]/10 bg-[linear-gradient(135deg,#ffffff_0%,#f3fbf6_55%,#fefce8_100%)] px-4 pb-5 pt-5 shadow-[0_40px_90px_-60px_rgba(20,83,45,0.7)] sm:px-8 sm:pt-7" style={{ ["--tone" as string]: tone }}>
        <span aria-hidden className="pointer-events-none absolute inset-0 opacity-50 [background-image:radial-gradient(rgba(22,163,74,0.12)_1px,transparent_1.2px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_50%_50%,#000,transparent_75%)]" />
        {/* scroll progress hairline along the top edge */}
        <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-[#14532d]/[0.06]">
          <span className="ps-t ps-grow absolute inset-0 origin-left bg-[linear-gradient(90deg,#14532d,#16a34a,#eab308)]" style={win(0, 1)} />
        </span>
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <span className="ps-from rounded-full bg-white px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-[#14532d] shadow-sm ring-1 ring-[#14532d]/10">{from}</span>
          <p className="ps-t ps-note order-last w-full text-center font-display text-lg text-[#14532d] sm:order-none sm:w-auto sm:text-2xl" style={win(0.66, 0.8)}>{note}</p>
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
    undefined,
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
          <div key={s.k} className="ps-t pr-card flex min-w-0 items-center gap-2 rounded-2xl bg-white p-2" style={{ ...win(hit(i), hit(i) + 0.1), ["--tc" as string]: s.c }}>
            <span className="ps-node relative grid h-8 w-8 shrink-0 place-items-center rounded-xl">
              <span aria-hidden className="ps-node-fill absolute inset-0 rounded-xl" />
              <svg viewBox="0 0 24 24" className="relative h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={s.d} /></svg>
            </span>
            <span className="min-w-0 flex-1 break-words text-[clamp(0.68rem,3.1vw,0.82rem)] font-bold leading-tight text-[#0a2417] [overflow-wrap:anywhere]">{s.k}</span>
          </div>
        ))}
      </div>

      {/* the counter */}
      <div className="mt-6 flex items-baseline justify-center gap-3 sm:mt-1">
        <span className="font-display text-[clamp(2.2rem,4.4vw,3.4rem)] font-semibold leading-none text-[#0a2417]">
          <span ref={count}>0</span>
          <span className="text-[#16a34a]">+</span>
        </span>
        <span className="font-mono text-[0.66rem] font-bold uppercase tracking-[0.3em] text-[#14532d]/60">projects delivered</span>
      </div>
    </Frame>
  );
}
