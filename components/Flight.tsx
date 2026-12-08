"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** A pin measured while the window is still on this section sticks to the viewport and covers the hero. */
function armWhenTop(build: () => () => void) {
  let undo = () => {};
  let dead = false;
  const started = performance.now();
  const arm = () => {
    if (dead) return;
    const y = window.scrollY || document.documentElement.scrollTop;
    if (y > 2 && performance.now() - started < 3000) {
      const id = window.setTimeout(arm, 40);
      undo = () => window.clearTimeout(id);
      return;
    }
    const off = build();
    undo = () => off();
  };
  const id = window.setTimeout(arm, 220);
  undo = () => window.clearTimeout(id);
  return () => {
    dead = true;
    undo();
  };
}

/** Scroll to a position through Lenis when it is running (the pinned sections are long, so the jump glides). */
function glideTo(y: number) {
  const lenis = (window as unknown as { __nkLenis?: { scrollTo: (y: number, o?: { duration?: number }) => void } }).__nkLenis;
  if (lenis) lenis.scrollTo(Math.max(0, y), { duration: 1.2 });
  else window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
}
const pinOf = (root: HTMLElement) => ScrollTrigger.getAll().find((t) => t.trigger === root && t.pin);

/** Draw the eye to a section's skip buttons for a few seconds (called when its scroll starts). */
export function hintSkip(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>("[data-skip]").forEach((el) => {
    el.dataset.hint = "1";
    window.setTimeout(() => delete el.dataset.hint, 4500);
  });
}

/** Skip down: to just past a pinned section. */
function skipPast(root: HTMLElement | null) {
  if (!root) return;
  const st = pinOf(root);
  glideTo(st ? st.end + root.offsetHeight : root.getBoundingClientRect().bottom + window.scrollY);
}
/** Skip up: to the content just before a pinned section. */
function skipBefore(root: HTMLElement | null) {
  if (!root) return;
  const st = pinOf(root);
  glideTo((st ? st.start : root.getBoundingClientRect().top + window.scrollY) - window.innerHeight * 0.85);
}

const SKIP_CLASS =
  "group inline-flex shrink-0 items-center gap-2 rounded-full border border-[#16a34a]/25 bg-white/95 py-1 pl-3.5 pr-1 font-sans text-[0.72rem] font-semibold tracking-wide text-[#14532d] shadow-[0_8px_20px_-10px_rgba(20,83,45,0.5)] transition hover:border-[#16a34a]/60 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]";
const SKIP_ICON = "grid h-6 w-6 place-items-center rounded-full bg-[#16a34a] text-[0.8rem] leading-none text-white transition-transform";

/** Skip down (top) and Skip up (bottom) for any pinned scroll section; both stay fixed to the pinned frame, in view the whole time. */
export function SkipBars({ target, align = "center", topClass = "" }: { target: React.RefObject<HTMLElement | null>; align?: "center" | "end"; topClass?: string }) {
  const pos = align === "end" ? "justify-end" : "justify-center";
  return (
    <>
      <div data-skip className={`pointer-events-none absolute inset-x-0 top-[5.75rem] z-40 hidden px-6 min-[768px]:flex ${pos} ${topClass}`}>
        <button type="button" onClick={() => skipPast(target.current)} className={`pointer-events-auto ${SKIP_CLASS}`}>
          Skip section <span aria-hidden className={`${SKIP_ICON} group-hover:translate-y-0.5`}>↓</span>
        </button>
      </div>
      <div data-skip className={`pointer-events-none absolute inset-x-0 bottom-3 z-40 hidden justify-center px-6 min-[768px]:flex`}>
        <button type="button" onClick={() => skipBefore(target.current)} className={`pointer-events-auto ${SKIP_CLASS}`}>
          Back up <span aria-hidden className={`${SKIP_ICON} group-hover:-translate-y-0.5`}>↑</span>
        </button>
      </div>
    </>
  );
}

const SKIP_CLASS_DARK =
  "inline-flex shrink-0 items-center gap-2 rounded-full border border-white/25 bg-white/5 px-4 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.25em] text-white/80 transition-colors hover:border-[#86efac] hover:text-[#86efac] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#86efac]";

/* Scroll "flight" sections — a paper plane (our intro motif) that flies along a path as you scroll.
   FlightJourney: pinned, plane visits stations, background shifts day → night.
   FlyAnywhere:   pinned, "We automate ✈ …" destination list that cycles with the scroll.
   FlightStrip:   light, un-pinned plane crossing used between sections. */

export function PlaneIcon({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  // Unique per instance: several pages draw a plane and the router keeps visited pages mounted (hidden). A shared id
  // made url(#…) resolve to the gradient inside a hidden page, which doesn't paint, so only half the plane showed.
  const gid = `pl-g-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg viewBox="0 0 26 24" className={className} style={style} aria-hidden>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22c55e" />
          <stop offset="1" stopColor="#14532d" />
        </linearGradient>
      </defs>
      <polygon points="25,12 1,2 7.5,12 1,22" fill={`url(#${gid})`} />
      <polygon points="25,12 7.5,12 1,22" fill="#0f3d22" opacity=".55" />
      <polyline points="25,12 7.5,12" stroke="#fde68a" strokeWidth="1.3" fill="none" />
    </svg>
  );
}

const PATH = "M0 358 C170 358 190 154 340 154 S 520 366 660 366 S 860 138 990 154 S 1130 268 1200 203";
const STOP_X = [0.14, 0.32, 0.5, 0.68, 0.86]; // inset edges so half-card overhang is not clipped on narrow desktop

export type Stop = { k: string; t: string; d: string; tags: string[]; image?: string };

/** Phones: the journey as a sideways swipe. The plane and the bar move on the elements themselves, so a flick does not re-render every card. */
function MobileFlight({ stops }: { stops: Stop[] }) {
  const rail = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const plane = useRef<HTMLSpanElement>(null);
  const [cur, setCur] = useState(0);
  const n = stops.length;

  const onScroll = () => {
    const el = rail.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const v = max > 0 ? el.scrollLeft / max : 0;
    if (bar.current) {
      bar.current.style.left = "3%";
      bar.current.style.width = `${v * 94}%`;
    }
    if (plane.current) plane.current.style.left = `${3 + v * 94}%`;
    const next = Math.min(n - 1, Math.round(v * (n - 1)));
    setCur((c) => (c === next ? c : next));
  };
  const go = (i: number) => {
    const el = rail.current;
    if (!el) return;
    const card = el.children[i] as HTMLElement | undefined;
    if (card) el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.clientWidth) / 2, behavior: "smooth" });
  };

  return (
    <div className="mt-2 md:hidden">
      <div className="relative mx-1 mb-5 mt-3 h-10">
        <span aria-hidden className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded bg-[#14532d]/10" />
        <span ref={bar} aria-hidden className="absolute left-0 top-1/2 h-[3px] w-0 -translate-y-1/2 rounded bg-gradient-to-r from-[#22c55e] to-[#eab308]" />
        {stops.map((s, i) => (
          <button
            key={s.k}
            type="button"
            onClick={() => go(i)}
            aria-label={`Stage ${i + 1}: ${s.k}`}
            className={`absolute top-1/2 grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 bg-white text-[0.6rem] font-bold transition-colors duration-200 ${i <= cur ? "border-[#16a34a] text-[#15803d]" : "border-[#14532d]/20 text-[#14532d]/40"}`}
            style={{ left: `${3 + (i / (n - 1)) * 94}%` }}
          >
            {i + 1}
          </button>
        ))}
        <span ref={plane} aria-hidden className="pointer-events-none absolute left-[3%] top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
          <PlaneIcon className="h-7 w-7 drop-shadow-md" />
        </span>
      </div>

      <ul ref={rail} onScroll={onScroll} className="-mx-6 flex items-stretch snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {stops.map((s, i) => (
          <li key={s.k} className={`flex w-[80%] shrink-0 snap-center flex-col overflow-hidden rounded-[1.5rem] border bg-white text-[#0a2417] shadow-[0_24px_50px_-30px_rgba(10,36,23,0.5)] ${i === cur ? "border-[#16a34a]/30" : "border-[#14532d]/10"}`}>
            {s.image && (
              <div className="relative h-36 shrink-0 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.image} alt="" loading="lazy" decoding="async" fetchPriority="low" className="h-full w-full object-cover" />
                <span className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-[#14532d] to-[#22a559] px-3 py-1 font-mono text-[0.68rem] font-bold tracking-widest text-white">0{i + 1}</span>
              </div>
            )}
            <div className="flex flex-1 flex-col p-5">
              <p className="text-[0.7rem] font-semibold uppercase tracking-widest text-[#15803d]">{s.k}</p>
              <h3 className="mt-1 min-h-[2.6rem] font-display text-xl leading-tight">{s.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#3f5a4a]">{s.d}</p>
              <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
                {s.tags.map((t) => (
                  <span key={t} className="rounded-full bg-[#ecfccb] px-2.5 py-0.5 text-[0.68rem] font-semibold text-[#14532d]">{t}</span>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function useWideScreen() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia("(min-width: 768px)");
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(min-width: 768px)").matches,
    () => false,
  );
}

export function FlightJourney({ kicker, title, stops }: { kicker: string; title: string; stops: Stop[] }) {
  const sec = useRef<HTMLElement>(null);
  const path = useRef<SVGPathElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const wide = useWideScreen();

  useEffect(() => {
    if (!wide) return;
    const root = sec.current;
    const p = path.current;
    const tr = trail.current;
    const stageEl = stage.current;
    const innerEl = inner.current;
    if (!root || !p || !tr || !stageEl || !innerEl) return;
    const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-stop]"));
    const dots = Array.from(root.querySelectorAll<HTMLElement>("[data-dot]"));
    const plane = root.querySelector<SVGGElement>("[data-plane]")!;
    const floats = Array.from(root.querySelectorAll<HTMLElement>("[data-float]"));
    const count = root.querySelector<HTMLElement>("[data-count-now]");
    const bar = root.querySelector<HTMLElement>("[data-bar]");
    const len = p.getTotalLength();
    // length fraction at which the path reaches each stage's x position
    const FRACS = STOP_X.map((tx) => {
      let lo = 0, hi = len;
      for (let k = 0; k < 24; k++) {
        const mid = (lo + hi) / 2;
        if (p.getPointAtLength(mid).x < tx * 1200) lo = mid;
        else hi = mid;
      }
      return lo / len;
    });
    const pts = FRACS.map((f) => p.getPointAtLength(f * len));
    // The curve between two stages rises and falls underneath a card, so a card placed straight off its own dot can sit on the line.
    // Sample the path once, and park each lower card clear of the curve over its whole width.
    const samples: { x: number; y: number }[] = [];
    for (let k = 0; k <= 160; k++) {
      const q = p.getPointAtLength((k / 160) * len);
      samples.push({ x: q.x, y: q.y });
    }
    const anchors = pts.map((q) => q.y); // y (in path units) each card hangs from
    const GAP = 22;
    const on = cards.map(() => 0);
    let k = 1; // cards shrink a little on short windows, so the whole route still fits
    const place = () => {
      const unit = 1200 / (stageEl.clientWidth || 1200); // path units per pixel
      cards.forEach((c, i) => {
        const above = pts[i].y > 280;
        const half = (c.offsetWidth / 2) * unit * 0.1; // only the stretch right under the point: the card hugs its point, the line may pass behind it
        let hi = pts[i].y;
        samples.forEach((q) => {
          if (Math.abs(q.x - pts[i].x) <= half) {
            hi = Math.max(hi, q.y);
          }
        });
        anchors[i] = above ? pts[i].y : hi; // cards above the line keep their own point (so they stay inside the view); cards below clear the curve
        c.style.left = `${(pts[i].x / 1200) * 100}%`;
        c.style.top = `${(anchors[i] / 520) * 100}%`;
        c.dataset.side = above ? "up" : "down";
        c.style.marginTop = above ? `-${GAP}px` : `${GAP}px`;
        gsap.set(c, { xPercent: -50, yPercent: above ? -100 : 0, transformOrigin: above ? "50% 100%" : "50% 0%", scale: (on[i] ? 1 : 0.92) * k });
      });
      dots.forEach((d, i) => {
        d.style.left = `${(pts[i].x / 1200) * 100}%`;
        d.style.top = `${(pts[i].y / 520) * 100}%`;
      });
    };
    place();

    // Cards keep their full size. The ones above the line grow up into the heading and the ones below it past the bottom of the section,
    // so give the stage room for them: top margin for the upper cards, bottom padding for the lower ones. If that makes the section taller
    // than the window (short screens), the pinned content is panned up with the scroll (see the timeline) so nothing is cut off.
    // How far the pinned content must be panned up so every card reached so far is fully in view: down cards need room at the
    // bottom (above the "Back up" button), up cards must stay clear of the heading band. Eased in just before each stage appears.
    let shifts: number[] = cards.map(() => 0);
    let over = 0; // px by which the cards still do not fit at the smallest size (only then is the content panned)
    const calc = () => {
      if (over <= 0) {
        shifts = cards.map(() => 0);
        return;
      }
      const base = innerEl.getBoundingClientRect().top;
      const cy = Number(gsap.getProperty(stageEl, "y")) || 0;
      const headEl = innerEl.firstElementChild as HTMLElement | null;
      const hb = headEl ? headEl.getBoundingClientRect().bottom - base + 8 : 140; // the heading always stays in view
      const H = root.clientHeight;
      let need = 0, prevTop = Infinity;
      const stageOff = stageEl.getBoundingClientRect().top - base - cy;
      const sh = stageEl.clientHeight;
      shifts = cards.map((c, i) => {
        // from the layout, not the live boxes: a card that has not appeared yet is still scaled and nudged down
        const y = stageOff + (anchors[i] / 520) * sh;
        const h = c.offsetHeight * k;
        const up = pts[i].y > 280;
        const top = up ? y - GAP - h : y + GAP;
        const bottom = up ? y - GAP : y + GAP + h;
        need = Math.max(need, bottom - H + 76);
        prevTop = Math.min(prevTop, top);
        const lim = prevTop - hb; // every card shown so far stays clear of the heading
        return Math.max(0, Math.min(need, lim));
      });
    };
    calc();
    const shiftAt = (v: number) => {
      let s = 0;
      for (let i = 0; i < FRACS.length; i++) {
        const a = FRACS[i] - 0.12;
        const b = FRACS[i] - 0.03;
        let t = Math.min(1, Math.max(0, (v - a) / (b - a)));
        t = t * t * (3 - 2 * t);
        const prev = i ? shifts[i - 1] : 0;
        s = prev + (shifts[i] - prev) * t;
      }
      return s;
    };

    const fit = () => {
      const H = root.clientHeight;
      const sh = stageEl.clientHeight;
      if (!H || !sh) return;
      const head = innerEl.firstElementChild as HTMLElement | null;
      const TOP = (head ? head.getBoundingClientRect().bottom - innerEl.getBoundingClientRect().top : 150) + 14; // just under the heading
      const BOT = 70; // above the "Back up" button
      const dotsLow = Math.max(...pts.map((q) => (q.y / 520) * sh)) + 14;
      let kk = 1;
      let minT = 0;
      let bound = 0;
      for (;;) {
        minT = -10;
        let maxB = dotsLow;
        cards.forEach((c, i) => {
          const y = (anchors[i] / 520) * sh;
          const h = c.offsetHeight * kk;
          if (pts[i].y > 280) minT = Math.min(minT, y - GAP - h);
          else maxB = Math.max(maxB, y + GAP + h);
        });
        bound = maxB - minT;
        if (bound <= H - TOP - BOT || kk <= 0.86) break;
        kk -= 0.03;
      }
      k = kk;
      over = Math.max(0, bound - (H - TOP - BOT));
      cards.forEach((c, i) => gsap.set(c, { scale: (on[i] ? 1 : 0.92) * k }));
      stageEl.style.marginTop = "0px";
      const off = stageEl.getBoundingClientRect().top - innerEl.getBoundingClientRect().top - (Number(gsap.getProperty(stageEl, "y")) || 0);
      stageEl.style.marginTop = `${Math.ceil(Math.max(0, TOP - off - minT))}px`;
      stageEl.style.marginBottom = "24px";
      calc();
    };
    fit();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => { place(); fit(); calc(); }) : null;
    ro?.observe(stageEl);
    cards.forEach((c) => ro?.observe(c));
    if (innerEl.firstElementChild) ro?.observe(innerEl.firstElementChild);
    document.fonts?.ready.then(() => { place(); fit(); });

    const stopArm = armWhenTop(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      root.style.setProperty("--fj-fg", "#0a2417");
      gsap.set([p, tr], { strokeDasharray: len, strokeDashoffset: len });
      gsap.set(p, { strokeDasharray: "6 12", strokeDashoffset: 0 });
      gsap.set(cards, { autoAlpha: 0, scale: 0.92 * k, y: 26 });
      gsap.set(dots, { scale: 0.4, opacity: 0.4 });
      const st = { p: 0 };
      const setP = (v: number) => {
        // plane is drawn inside the same SVG as the path, so it can never drift off the line
        const a = p.getPointAtLength(Math.max(0, v * len - 14));
        const b = p.getPointAtLength(Math.min(len, v * len + 14));
        const q = p.getPointAtLength(v * len);
        plane.setAttribute("transform", `translate(${q.x.toFixed(2)} ${q.y.toFixed(2)}) rotate(${((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI).toFixed(2)})`);
        tr.style.strokeDashoffset = String(len * (1 - v));
        const reached = FRACS.filter((f) => v >= f - 0.02).length; // a stage card appears only once the plane flies up to it
        FRACS.forEach((f, i) => {
          const now = i < reached ? 1 : 0; // a stage stays fully visible once the plane has reached it
          if (now === on[i]) return;
          on[i] = now;
          gsap.to(cards[i], { autoAlpha: now, scale: (now ? 1 : 0.92) * k, y: now ? 0 : 26, duration: 0.6, ease: "power3.out", overwrite: "auto" });
          gsap.to(dots[i], { scale: now ? 1 : 0.4, opacity: now ? 1 : 0.4, duration: 0.4, overwrite: "auto" });
        });
        const n = Math.max(1, reached);
        if (count) count.textContent = `0${n}`;
        if (bar) bar.style.transform = `scaleX(${v.toFixed(3)})`;
        gsap.set(stageEl, { y: -shiftAt(v), force3D: true });
      };
      setP(0);
      const tl = gsap.timeline({ scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${Math.max(5000, Math.round(window.innerHeight * 6))}`, // plenty of scroll per stage, so a quick scroll still shows every card
          pin: true,
          // Created after the pins below it (it waits for the wide-screen check), so it must be measured first or they start too early.
          refreshPriority: 1,
          scrub: true, // lock plane to scroll — lagged scrub was overshooting into the next section
          anticipatePin: 1,
          fastScrollEnd: true,
          invalidateOnRefresh: true,
          onEnter: () => hintSkip(root),
          onEnterBack: () => hintSkip(root),
          // A refresh (resize, devtools, route warm-up) rewinds the timeline to 0 and, when you are already past the pin, never replays it,
          // which left the plane at the start with no cards. Re-apply the real scroll progress once the refresh is done.
          onRefresh: (self) => {
            gsap.set(stageEl, { y: 0 });
            calc();
            st.p = Math.min(1, self.progress / 0.82);
            setP(st.p);
          },
        },
      });
      tl.to(st, { p: 1, ease: "none", duration: 0.82, onUpdate: () => setP(st.p) }, 0);
      tl.to({}, { duration: 0.18 }, 0.82); // hold at the end so every stage can be read
      // stays light: white to a soft mint
      tl.fromTo(root, { backgroundColor: "#ffffff" }, { backgroundColor: "#eefaf1", ease: "none", duration: 0.82 }, 0);
      const band = root.querySelector<HTMLElement>("[data-fj-band]");
      const headRow = root.querySelector<HTMLElement>("[data-fj-head]");
      if (headRow) tl.fromTo(headRow, { backgroundColor: "#ffffff" }, { backgroundColor: "#eefaf1", ease: "none", duration: 0.82 }, 0);
      if (band) tl.fromTo(band, { backgroundColor: "#ffffff" }, { backgroundColor: "#eefaf1", ease: "none", duration: 0.82 }, 0);
      floats.forEach((f, i) => tl.fromTo(f, { x: 80 + i * 40 }, { x: -(260 + i * 140), ease: "none", duration: 1 }, 0));
      ScrollTrigger.sort();
      requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    mm.add("(max-width: 767px), (prefers-reduced-motion: reduce)", () => {
      gsap.set(tr, { strokeDasharray: "none", strokeDashoffset: 0 });
      gsap.set(cards, { autoAlpha: 1, scale: 1, y: 0 });
      gsap.set(dots, { scale: 1, opacity: 1 });
    });
    return () => mm.revert();
    });
    return () => {
      ro?.disconnect();
      stopArm();
    };
  }, [wide]);

  return (
    <div data-pin-wrap>
      {/* pinned below: React hides this wrapper when the page is kept in the background; GSAP's pin-spacer stays inside it */}
      <section ref={sec} data-nolift className="relative overflow-hidden bg-white text-[color:var(--fj-fg,#0a2417)] md:h-screen" style={{ ["--fj-fg" as string]: "#0a2417" }}>
        {/* soft clouds / dust that drift past */}
        {[
          ["12%", "62%", "34rem", "9rem"],
          ["60%", "18%", "28rem", "7rem"],
          ["30%", "84%", "40rem", "10rem"],
        ].map(([l, t, w, h], i) => (
          <span key={i} data-float aria-hidden className="pointer-events-none absolute hidden rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,255,255,.95),rgba(255,255,255,0))] mix-blend-soft-light md:block" style={{ left: l, top: t, width: w, height: h }} />
        ))}

        <div ref={inner} className="mx-auto flex max-w-7xl flex-col justify-start px-6 py-8 md:min-h-screen md:pb-8 md:pt-[5.7rem]">
          <div data-fj-head className="relative z-[26] mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-2 md:-mx-6 md:px-6 md:pb-2">
            <div>
              <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#14532d]/15 bg-white px-4 py-1.5 text-sm font-semibold text-[#15803d] shadow-sm [@media(max-height:700px)]:hidden">
                <span className="h-1.5 w-1.5 rounded-full bg-[#eab308]" />
                {kicker}
              </p>
              <h2 className="font-display text-[clamp(2rem,4.4vw,3.8rem)] leading-[1.02] md:text-[clamp(1.8rem,3vw,2.8rem)]">{title}</h2>
            </div>
            <div className="hidden items-center gap-4 font-mono text-xs uppercase tracking-[0.3em] opacity-70 md:flex">
              <span>
                Stage <b data-count-now className="text-base">01</b> / 0{stops.length}
              </span>
              <span className="relative h-[3px] w-40 overflow-hidden rounded bg-current/20">
                <span data-bar className="absolute inset-0 origin-left bg-gradient-to-r from-[#22c55e] to-[#eab308]" style={{ transform: "scaleX(0)" }} />
              </span>
            </div>
          </div>

          {/* desktop: plane flies along the path */}
          {wide && (
          <div ref={stage} className="relative mx-auto w-[min(100%,calc((100vh-19rem)*2.3))]" style={{ aspectRatio: "1200 / 520" }}>
            <svg viewBox="0 0 1200 520" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
              <defs>
                <linearGradient id="fj-grad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1200" y2="0">
                  <stop offset="0" stopColor="#22c55e" />
                  <stop offset="0.6" stopColor="#84cc16" />
                  <stop offset="1" stopColor="#eab308" />
                </linearGradient>
              </defs>
              <path ref={path} d={PATH} stroke="currentColor" strokeOpacity=".35" strokeWidth="2" strokeLinecap="round" />
              <path ref={trail} d={PATH} stroke="url(#fj-grad)" strokeWidth="5" strokeLinecap="round" />
            </svg>
            {stops.map((s, i) => (
              <span key={`d${i}`} data-dot aria-hidden className="absolute z-10 grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] border-white bg-[#16a34a] font-mono text-[0.62rem] font-bold leading-none text-white shadow-[0_0_0_6px_rgba(34,197,94,0.25)]">{i + 1}</span>
            ))}
            {stops.map((s, i) => (
              <article key={s.k} data-stop className="absolute z-20 w-[min(16rem,28%)] rounded-2xl border border-[#14532d]/10 bg-white p-4 text-[#0a2417] shadow-[0_26px_60px_-30px_rgba(0,0,0,0.5)]">
                {s.image && (
                  <div className="relative -mx-1 -mt-1 mb-3 h-24 overflow-hidden rounded-xl [@media(max-height:560px)]:hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                    <span className="absolute left-2 top-2 rounded-full bg-gradient-to-r from-[#14532d] to-[#22a559] px-2.5 py-0.5 font-mono text-[0.65rem] font-bold tracking-widest text-white">0{i + 1}</span>
                  </div>
                )}
                <div className="mb-2 flex items-center justify-between">
                  <span className={`rounded-full bg-gradient-to-r from-[#14532d] to-[#22a559] px-2.5 py-0.5 font-mono text-[0.65rem] font-bold tracking-widest text-white ${s.image ? "hidden [@media(max-height:560px)]:inline-block" : ""}`}>0{i + 1}</span>
                  <span className="text-[0.7rem] font-semibold uppercase tracking-widest text-[#15803d]">{s.k}</span>
                </div>
                <h3 className="font-display text-lg leading-tight">{s.t}</h3>
                <p className="mt-1 text-[0.86rem] leading-snug text-[#3f5a4a] [@media(max-height:600px)]:hidden">{s.d}</p>
                <div className="mt-3 flex flex-wrap gap-1.5 [@media(max-height:700px)]:hidden">
                  {s.tags.map((t) => (
                    <span key={t} className="rounded-full bg-[#ecfccb] px-2 py-0.5 text-[0.65rem] font-semibold text-[#14532d]">{t}</span>
                  ))}
                </div>
              </article>
            ))}
            <svg viewBox="0 0 1200 520" className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible" fill="none" aria-hidden>
              <defs>
                <linearGradient id="fj-pl" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#22c55e" />
                  <stop offset="1" stopColor="#14532d" />
                </linearGradient>
              </defs>
              <g data-plane transform="translate(0 358)" style={{ filter: "drop-shadow(0 8px 8px rgba(0,0,0,0.28))" }}>
                <g transform="translate(-23 -22) scale(1.85)">
                  <polygon points="25,12 1,2 7.5,12 1,22" fill="url(#fj-pl)" />
                  <polygon points="25,12 7.5,12 1,22" fill="#0f3d22" opacity=".55" />
                  <polyline points="25,12 7.5,12" stroke="#fde68a" strokeWidth="1.3" />
                </g>
              </g>
            </svg>
          </div>
          )}

          {/* mobile: a swipeable flight, one stage card at a time, with the plane riding a progress track above */}
          <MobileFlight stops={stops} />
        </div>
        {/* skip down sits at the top, skip up at the bottom: both fixed to the pinned section (outside the panned content), so they are always in view */}
        {/* a band in the section's own colour sits behind the top skip button: cards that pan up slide under it instead of behind the button */}
        <span data-fj-band aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-[25] hidden h-[5.6rem] [mask-image:linear-gradient(to_bottom,#000_calc(100%-0.8rem),transparent)] min-[768px]:block" style={{ backgroundColor: "#ffffff" }} />
        <div data-skip className="absolute inset-x-0 top-[5.75rem] z-30 mx-auto hidden max-w-7xl justify-end px-6 min-[768px]:flex">
          <button type="button" onClick={() => skipPast(sec.current)} className={SKIP_CLASS}>
            Skip section <span aria-hidden className={`${SKIP_ICON} group-hover:translate-y-0.5`}>↓</span>
          </button>
        </div>
        <div data-skip className="absolute inset-x-0 bottom-5 z-30 mx-auto hidden max-w-7xl justify-center px-6 min-[768px]:flex">
          <button type="button" onClick={() => skipBefore(sec.current)} className={SKIP_CLASS}>
            Back up <span aria-hidden className={`${SKIP_ICON} group-hover:-translate-y-0.5`}>↑</span>
          </button>
        </div>
      </section>
    </div>
  );
}

export function FlyAnywhere({ lead, items, mark, caption }: { lead: string; items: (string | { t: string; d?: string })[]; mark: string; caption?: string }) {
  const sec = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = sec.current;
    if (!root) return;
    const lis = Array.from(root.querySelectorAll<HTMLElement>("[data-li]"));
    const list = root.querySelector<HTMLElement>("[data-list]")!;
    const word = root.querySelector<HTMLElement>("[data-mark]");
    const now = root.querySelector<HTMLElement>("[data-now]");
    const line = root.querySelector<HTMLElement>("[data-line]");
    const rowH = lis[0].offsetHeight || 56;
    const n = lis.length;
    const paint = (v: number) => {
      const f = v * (n - 1);
      gsap.set(list, { y: -f * rowH });
      lis.forEach((li, i) => {
        const d = Math.abs(i - f);
        gsap.set(li, { opacity: Math.max(0.08, 1 - d * 0.55), scale: Math.max(0.8, 1 - d * 0.08), x: d * 6 });
      });
      if (now) now.textContent = `${String(Math.round(f) + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
    };
    return armWhenTop(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const st = { p: 0 };
      paint(0);
      // Enough distance per item that a wheel flick can't whip through the whole list (the wheel governor in Effects also caps the speed here).
      // scrub:true + fastScrollEnd keep the list locked to the wheel (no lag catch-up jump on exit).
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${Math.max(n * 440, Math.round(n * window.innerHeight * 0.5))}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          fastScrollEnd: true,
          invalidateOnRefresh: true,
          onEnter: () => hintSkip(root),
          onEnterBack: () => hintSkip(root),
        },
      });
      tl.to(st, { p: 1, ease: "none", duration: 1, onUpdate: () => paint(st.p) }, 0);
      if (word) tl.fromTo(word, { xPercent: 12 }, { xPercent: -22, ease: "none", duration: 1 }, 0);
      if (line) tl.fromTo(line, { scaleX: 0.25 }, { scaleX: 1, ease: "none", duration: 0.25 }, 0);
    });
    mm.add("(prefers-reduced-motion: reduce)", () => paint(0));
    return () => mm.revert();
    });
  }, []);

  const skip = () => skipPast(sec.current);
  const skipUp = () => skipBefore(sec.current);

  return (
    <div data-pin-wrap>
      {/* pinned below: React hides this wrapper when the page is kept in the background; GSAP's pin-spacer stays inside it */}
      <section ref={sec} data-nolift className="relative overflow-hidden bg-[#07210f] text-white">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#07210f] to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-60" style={{ backgroundImage: "radial-gradient(rgba(134,239,172,.18) 1.2px, transparent 1.4px)", backgroundSize: "38px 38px", maskImage: "radial-gradient(ellipse at 50% 55%, #000, transparent 70%)", WebkitMaskImage: "radial-gradient(ellipse at 50% 55%, #000, transparent 70%)" }} />
        <div data-mark aria-hidden className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 whitespace-nowrap font-display text-[clamp(9rem,26vw,24rem)] font-semibold leading-none text-white/[0.05]">
          {mark}
        </div>
        <div className="relative mx-auto flex h-[100svh] max-w-7xl flex-col items-center justify-center px-6 pb-6 pt-20 md:h-screen md:max-h-[52rem] md:pb-0 md:pt-0">
          <p className="mb-5 font-mono text-xs uppercase tracking-[0.3em] text-[#86efac] md:mb-8">{caption ?? "Our reach"}</p>
          <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-8">
            <p className="text-right font-display text-[clamp(1.2rem,3.4vw,3rem)] leading-tight">{lead}</p>
            <div className="flex items-center gap-2">
              <span data-line className="hidden h-px w-12 origin-right bg-gradient-to-r from-transparent to-[#86efac] sm:block md:w-24" />
              <PlaneIcon className="h-7 w-7 sm:h-10 sm:w-10" />
              <span className="hidden h-px w-12 bg-gradient-to-r from-[#86efac] to-transparent sm:block md:w-24" />
            </div>
            <div className="relative h-[10.5rem] overflow-hidden sm:h-[17.5rem] md:h-[24.5rem]" style={{ maskImage: "linear-gradient(transparent, #000 22%, #000 78%, transparent)", WebkitMaskImage: "linear-gradient(transparent, #000 22%, #000 78%, transparent)" }}>
              <ul data-list className="absolute inset-x-0 top-[2.75rem] will-change-transform sm:top-[6.25rem] md:top-[9.75rem]">
                {items.map((it) => {
                  const { t, d } = typeof it === "string" ? { t: it, d: undefined } : it;
                  return (
                    <li key={t} data-li className="flex h-20 flex-col justify-center will-change-transform">
                      <span className="font-display text-[clamp(1.1rem,3vw,2.6rem)] leading-none">{t}</span>
                      {d && <span className="mt-1.5 line-clamp-2 max-w-[28rem] text-[clamp(0.72rem,1.15vw,1rem)] leading-snug text-white/60">{d}</span>}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
          <p data-now className="mt-6 shrink-0 font-mono text-xs tracking-[0.3em] text-white/70 md:mt-10">01 / 01</p>
        </div>
        <div data-skip data-dark className="absolute inset-x-0 top-[5.75rem] z-30 mx-auto flex max-w-7xl justify-end px-6">
          <button type="button" onClick={skip} className={SKIP_CLASS_DARK}>
            Skip section <span aria-hidden className={`${SKIP_ICON} group-hover:translate-y-0.5`}>↓</span>
          </button>
        </div>
        <div data-skip data-dark className="absolute inset-x-0 bottom-5 z-30 mx-auto flex max-w-7xl justify-center px-6 md:bottom-6">
          <button type="button" onClick={skipUp} className={SKIP_CLASS_DARK}>
            Back up <span aria-hidden className={`${SKIP_ICON} group-hover:-translate-y-0.5`}>↑</span>
          </button>
        </div>
      </section>
    </div>
  );
}

export function FlightStrip({ from, to, note }: { from?: string; to?: string; note: string }) {
  const sec = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = sec.current;
    if (!root) return;
    const p = root.querySelector<SVGPathElement>("[data-sp]")!;
    const tr = root.querySelector<SVGPathElement>("[data-st]")!;
    const plane = root.querySelector<HTMLElement>("[data-sx]")!;
    const msg = root.querySelector<HTMLElement>("[data-sm]")!;
    const len = p.getTotalLength();
    const box = plane.parentElement!;
    let mm: gsap.MatchMedia | undefined;
    let dead = false;
    // The plane is positioned with a GPU transform measured against the strip box (left/top forced a layout every frame).
    // The SVG is stretched (preserveAspectRatio="none"), so path units map to the box with separate x / y scales.
    let bw = box.clientWidth;
    let bh = box.clientHeight;
    let last = 0;
    const paint = (v: number) => {
      last = v;
      const a = p.getPointAtLength(Math.max(0, v * len - 3));
      const b = p.getPointAtLength(Math.min(len, v * len + 3));
      const q = p.getPointAtLength(v * len);
      // the rotation follows the path as drawn on screen (stretched), so the nose always points along the visible line
      const ang = (Math.atan2(((b.y - a.y) * bh) / 180, ((b.x - a.x) * bw) / 1000) * 180) / Math.PI;
      plane.style.transform = `translate3d(${((q.x / 1000) * bw).toFixed(2)}px, ${((q.y / 180) * bh).toFixed(2)}px, 0) rotate(${ang.toFixed(2)}deg)`;
      tr.style.strokeDashoffset = String(len * (1 - v));
    };
    const ro = new ResizeObserver(() => {
      bw = box.clientWidth;
      bh = box.clientHeight;
      paint(last);
    });
    ro.observe(box);
    // first paint: the plane already sits at the start of the line (it used to wait in the corner until the timer below fired)
    const reducedNow = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reducedNow) tr.style.strokeDasharray = String(len);
    paint(reducedNow ? 1 : 0);
    plane.style.visibility = "visible";
    const id = window.setTimeout(() => {
    if (dead) return;
    mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.set(tr, { strokeDasharray: len, strokeDashoffset: len });
      gsap.set(msg, { autoAlpha: 0, y: 18 });
      // The plane always starts at the beginning and flies to wherever the scroll position says it should be: on arrival it
      // visibly glides there, and afterwards it follows the scroll smoothly.
      let target = 0;
      let shown = 0;
      let shownMsg = false;
      let go = false; // the plane waits for the strip to appear first
      paint(0);
      // the strip itself appears: line fades up, end tags pop in, then the plane takes off
      const pills = root.querySelectorAll<HTMLElement>("[data-pill]");
      const seen = root.getBoundingClientRect().top < window.innerHeight * 0.96;
      if (!seen) {
        gsap.set(root.firstElementChild, { opacity: 0, y: 26 });
        gsap.set(pills, { scale: 0.4, opacity: 0, y: 12 });
      }
      const appear = ScrollTrigger.create({
        trigger: root,
        start: "top 98%",
        once: true,
        onEnter: () => {
          if (seen) {
            go = true;
            return;
          }
          gsap.to(root.firstElementChild, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", delay: 0.45 });
          gsap.to(pills, { scale: 1, opacity: 1, y: 0, duration: 0.6, ease: "back.out(2)", stagger: 0.18, delay: 0.7 });
          gsap.delayedCall(0.95, () => (go = true));
        },
      });
      const trig = ScrollTrigger.create({ trigger: root, start: "top 92%", end: "bottom 30%", onUpdate: (self) => (target = self.progress) });
      target = trig.progress;
      const tick = () => {
        const d = go ? target - shown : 0;
        if (Math.abs(d) > 0.0005) {
          shown += d * 0.055;
          paint(Math.min(1, Math.max(0, shown)));
        }
        const want = shown > 0.5;
        if (want !== shownMsg) {
          shownMsg = want;
          gsap.to(msg, { autoAlpha: want ? 1 : 0, y: want ? 0 : 18, duration: 0.5, ease: "power2.out", overwrite: "auto" });
        }
      };
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        trig.kill();
        appear.kill();
      };
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(tr, { strokeDasharray: len, strokeDashoffset: 0 });
      paint(1);
    });
    }, 220);
    return () => {
      dead = true;
      window.clearTimeout(id);
      ro.disconnect();
      mm?.revert();
    };
  }, []);

  return (
    <div ref={sec} data-nolift className="relative mx-auto my-6 w-full max-w-7xl px-6">
      <div className="relative" style={{ aspectRatio: "1000 / 180", maxHeight: "11rem", margin: "0 auto" }}>
        <svg viewBox="0 0 1000 180" className="absolute inset-0 h-full w-full overflow-visible" fill="none" preserveAspectRatio="none">
          <path data-sp d="M0 140 C180 140 220 40 400 60 S 640 150 780 90 S 940 30 1000 50" stroke="#14532d" strokeOpacity=".3" strokeWidth="2" strokeDasharray="5 10" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path data-st d="M0 140 C180 140 220 40 400 60 S 640 150 780 90 S 940 30 1000 50" stroke="#22a559" strokeWidth="4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {/* Anchored at the box's top-left and moved with a transform. It stays hidden until the script has put it on the
            line, so it can never flash in the corner of the strip. */}
        <div data-sx className="absolute left-0 top-0 z-10 h-9 w-9 -ml-[1.125rem] -mt-[1.125rem] will-change-transform drop-shadow-[0_8px_10px_rgba(0,0,0,0.25)]" style={{ visibility: "hidden" }}>
          <PlaneIcon className="h-full w-full" />
        </div>
      </div>
      <div className={`mt-3 flex flex-wrap items-center gap-3 ${from || to ? "justify-between" : "justify-center"}`}>
        {from && <span data-pill className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-widest text-[#14532d] shadow-sm">{from}</span>}
        <p data-sm className="order-last w-full text-center font-display text-lg text-[#14532d] sm:order-none sm:w-auto sm:text-2xl">{note}</p>
        {to && <span data-pill className="rounded-full bg-gradient-to-r from-[#14532d] to-[#22a559] px-3 py-1 text-xs font-bold uppercase tracking-widest text-white shadow-sm">{to}</span>}
      </div>
    </div>
  );
}
