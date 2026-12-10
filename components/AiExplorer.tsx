"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { scrollY } from "@/lib/scroll";

const NOTES: Record<string, string> = {
  "AI & Machine Learning Solutions": "Models trained on your own data for forecasting, classification and decisions.",
  "Enterprise AI Chatbots & Virtual Assistants": "Assistants that answer from your documents and hand over to a person when needed.",
  "Retrieval-Augmented Generation (RAG) Solutions": "Answers grounded in your knowledge base, with the sources to check them.",
  "LLM Integration & Fine-Tuning": "The right model wired into your product and tuned to your domain.",
  "AI Workflow & Process Automation": "Repetitive steps handed to agents and workflows, so people do the thinking.",
  "Intelligent Business Analytics with AI": "Dashboards that explain what changed, and why it matters.",
  "AI Agent Development": "Agents that plan, call your tools and finish multi-step work.",
  "Soil Analysis": "Soil readings turned into clear, field-level recommendations.",
  "Crop Analysis": "Crop images and data turned into health and yield insight.",
};

// Middle of each card: a line icon for the topic, and three points taken from its note.
export const ART: Record<string, { icon: string; points: string[] }> = {
  "AI & Machine Learning Solutions": {
    icon: "M4 4v16h16M8 15l3.5-4 3 2.5L20 7M20 7h-3.5M20 7v3.5",
    points: ["Forecasting", "Classification", "Decisions"],
  },
  "Enterprise AI Chatbots & Virtual Assistants": {
    icon: "M4 5h16v11H11l-5 4v-4H4zM8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01",
    points: ["Your documents", "Instant answers", "Human handover"],
  },
  "Retrieval-Augmented Generation (RAG) Solutions": {
    icon: "M5 3h9l4 4v5M5 3v18h6M14 3v4h4M8 9h4M8 13h3M16.5 14a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19 19l2.5 2.5",
    points: ["Knowledge base", "Grounded answers", "Sources shown"],
  },
  "LLM Integration & Fine-Tuning": {
    icon: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4M4 12h16",
    points: ["Model choice", "Integration", "Domain tuning"],
  },
  "AI Workflow & Process Automation": {
    icon: "M3 4h6v5H3zM15 15h6v5h-6zM9 6.5h6a3 3 0 0 1 3 3V15M15 17.5H9a3 3 0 0 1-3-3V9",
    points: ["Agents", "Workflows", "Less manual work"],
  },
  "Intelligent Business Analytics with AI": {
    icon: "M4 20h16M6 20v-6h3v6M10.5 20V9h3v11M15 20V4h3v16",
    points: ["Dashboards", "What changed", "Why it matters"],
  },
  "AI Agent Development": {
    icon: "M5 8h14v11H5zM12 8V4M12 4h.01M9 13h.01M15 13h.01M9.5 16h5M2.5 12v3M21.5 12v3",
    points: ["Planning", "Tool calls", "Multi-step work"],
  },
  "Soil Analysis": {
    icon: "M12 11V6M12 8c0-3 2-4.5 5-4.5 0 3-2 4.5-5 4.5zM12 9C12 7 10.5 5.5 8 5.5c0 2.5 1.5 3.5 4 3.5zM3 13h18M5 17h.01M10 17h.01M15 17h.01M7.5 20.5h.01M12.5 20.5h.01M18 19h.01",
    points: ["Soil readings", "Field level", "Clear advice"],
  },
  "Crop Analysis": {
    icon: "M12 22V8M12 8c-2-1-3-3-2-6 2 1 3 3 2 6zM12 8c2-1 3-3 2-6M12 14c-4 0-6-2-6-5 4 0 6 2 6 5zM12 14c4 0 6-2 6-5-4 0-6 2-6 5zM12 20c-4 0-6-2-6-5 4 0 6 2 6 5zM12 20c4 0 6-2 6-5-4 0-6 2-6 5z",
    points: ["Crop images", "Health insight", "Yield insight"],
  },
};

const STEP = 14;
// Extra pinned scroll before the first card moves and after the last card arrives, so both ends are read in place.
const LEAD = 48;
const LEAD_MOBILE = 24; // where the stage beside the copy is narrow
// Pinned stage height: grows with tall / wide screens so the carousel fills the view instead of leaving a gap below it.
const STAGE = "clamp(30rem, calc(100svh - 12rem), 44rem)";
export const HUES: [string, string][] = [
  ["#0e8f9c", "#064e5a"],
  ["#0284c7", "#0b3b66"],
  ["#4f46e5", "#262a7a"],
  ["#0f766e", "#063f3a"],
  ["#7c3aed", "#3b1a80"],
  ["#16a34a", "#0b4a26"],
  ["#0891b2", "#0a3d52"],
  ["#65a30d", "#2c4a08"],
  ["#d97706", "#6b3a05"],
];

/**
 * One card follows the next along a shallow curve. The card in the centre is sharp and fully inside the frame.
 * The cards beside it stay blurred so only the centre card can be read.
 */
export default function AiExplorer({
  items,
  href,
  onAct,
  goRef,
}: {
  items: string[];
  href: string;
  onAct?: (i: number) => void;
  goRef?: React.MutableRefObject<(i: number) => void>;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const curRef = useRef(0);
  const jump = useRef<(i: number) => void>(() => {});
  const jumpTimer = useRef(0);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const ring = useRef<SVGCircleElement>(null);
  const glow = useRef<HTMLSpanElement>(null);
  const orbit = useRef<HTMLDivElement>(null);
  const beam = useRef<HTMLSpanElement>(null);
  const [act, setAct] = useState(0);
  const n = items.length;
  const onActRef = useRef(onAct);
  onActRef.current = onAct;

  // phones and tablets use the swipe cards below, so none of the scroll work runs there
  const [wideScreen, setWideScreen] = useState(false);
  // Safari shakes when a pinned stage is driven by the scroll, so there the section is not pinned: the cards
  // change by themselves while in view and on click, moved by CSS transitions only
  const [safari, setSafari] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const apply = () => {
      setSafari(document.documentElement.classList.contains("nk-webkit"));
      setWideScreen(mq.matches);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el || !wideScreen) return;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const unpinned = document.documentElement.classList.contains("nk-webkit");
    let target = 0;
    let cur = unpinned ? curRef.current : 0;
    let raf = 0;
    let last = -1;
    let lastTime = 0;
    // Layout is measured on resize only; the per-frame loop reads the Lenis scroll value, so it never forces a layout.
    let W = 600;
    let H = 420;
    let docTop = 0;
    let wrapH = 1;
    let stickPx = 8 * rem;
    let stagePx = 30 * rem;
    let sized = "";
    const measure = () => {
      const s = stage.current;
      const pinned = s?.parentElement;
      W = s?.clientWidth || 600;
      H = s?.clientHeight || 420;
      docTop = el.getBoundingClientRect().top + scrollY();
      wrapH = el.offsetHeight;
      if (pinned) {
        stickPx = parseFloat(getComputedStyle(pinned).top) || 8 * rem;
        stagePx = pinned.offsetHeight;
      }
      sized = "";
      requestTick();
    };

    const draw = () => {
      const phone = W < 768;
      const wide = W >= 900;
      // Compact cards so neighbours sit close — no large empty gaps between them.
      // a narrow stage is also what laptops and desktops have beside the copy: when it is tall, size the card from its height
      const cap = phone ? (H >= 440 ? Math.min(30 * rem, H * 0.64) : Math.min(24 * rem, Math.max(17 * rem, H * 0.55))) : Math.min(wide ? 34 * rem : 30 * rem, Math.max(20 * rem, H * 0.7)); // follows the stage height, so tall screens get bigger cards
      const cw = Math.min(phone ? W * 0.82 : wide ? W * 0.58 : W * 0.64, cap, Math.max(200, H - 24) / 1.15);
      const ch = Math.round(Math.min(Math.max(phone ? 240 : 250, H - (phone ? 32 : 48)), cw * (phone ? 1.25 : 1.18)));
      const size = `${cw}x${ch}`;
      const resize = size !== sized;
      sized = size;
      // Tight coverflow: small arc + short radius so side cards tuck against the centre card.
      const arc = phone ? 0.52 : 0.4;
      const radius = (cw * (phone ? 0.72 : 0.68)) / Math.sin(arc);
      const ringTilt = phone ? "rotateZ(-2deg) rotateX(5deg)" : "rotateZ(-3deg) rotateX(6deg)";
      cards.current.forEach((c, i) => {
        if (!c) return;
        const u = i - cur;
        const a = Math.abs(u);
        const near = Math.max(0, Math.min(1, 1 - a / 0.55));
        const focus = near * near * (3 - 2 * near);
        const th = Math.max(-1.2, Math.min(1.2, u * arc));
        const x = Math.sin(th) * radius;
        const z = (Math.cos(th) - 1) * radius + focus * (phone ? 14 : 22);
        const y = -focus * (phone ? 4 : 6);
        const rot = (th * 180) / Math.PI;
        const scale = 0.94 + focus * 0.08;
        const blur = unpinned || a < 0.22 ? 0 : Math.min(phone ? 0.5 : 0.7, (a - 0.22) * 0.6);
        const fade = a > 2.3 ? Math.max(0, 1 - (a - 2.3) * 1.6) : 1;
        if (resize) {
          c.style.width = `${cw}px`;
          c.style.height = `${ch}px`;
          c.style.left = "50%";
          c.style.top = "50%";
          c.style.marginLeft = `${-cw / 2}px`;
          c.style.marginTop = `${-ch / 2}px`;
          if (unpinned) c.style.transition = "transform 0.75s cubic-bezier(0.22,1,0.36,1), opacity 0.5s ease";
        }
        c.style.transform = `${ringTilt} translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateY(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        c.style.setProperty("--f", focus.toFixed(3));
        c.style.filter = blur < 0.35 ? "none" : `blur(${blur.toFixed(1)}px)`;
        c.style.boxShadow = focus < 0.04
          ? "0 18px 30px -22px rgba(10,36,23,0.4)"
          : `0 0 0 1.5px rgba(255,255,255,${(0.35 + focus * 0.6).toFixed(3)}), 0 0 0 ${(2 + focus * 5).toFixed(1)}px rgba(234,179,8,${(0.12 + focus * 0.5).toFixed(3)}), 0 ${18 + focus * 10}px ${36 + focus * 16}px -18px rgba(10,36,23,${(0.25 + focus * 0.35).toFixed(3)})`;
        c.style.opacity = (fade * (blur > 0 ? 0.78 + (1 - Math.min(a, 1)) * 0.15 : 1)).toFixed(3);
        c.style.visibility = fade < 0.02 ? "hidden" : "visible";
        c.style.pointerEvents = a < 0.45 ? "auto" : "none";
        c.style.zIndex = String(120 - Math.round(a * 20));
        c.dataset.on = a < 0.4 ? "1" : "0";
      });
      curRef.current = cur;
      ring.current?.setAttribute("stroke-dashoffset", String((100 - (cur / Math.max(1, n - 1)) * 100).toFixed(2)));
      if (orbit.current) orbit.current.style.transform = `translate(-50%, -50%) rotateX(74deg) rotateZ(${(-cur * 40).toFixed(2)}deg)`;
      if (beam.current) beam.current.style.transform = `translateX(-50%) rotate(${(Math.sin(cur * 1.3) * 9).toFixed(2)}deg)`;
      const k = Math.round(cur);
      if (k !== last) {
        last = k;
        setAct(k);
        onActRef.current?.(k);
        if (glow.current) glow.current.style.backgroundColor = HUES[k % HUES.length][0];
      }
    };
    // unpinned (Safari) only: move to the next card while the stage is on screen and not being pointed at
    let timer = 0;
    let seen = false;
    const play = () => {
      window.clearInterval(timer);
      if (!unpinned || !seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      timer = window.setInterval(() => {
        if (stage.current?.matches(":hover")) return;
        target = cur = (Math.round(cur) + 1) % n;
        draw();
      }, 3500);
    };
    // put a card in front without turning through the ones between
    jump.current = (i: number) => {
      target = cur = i;
      draw();
      play();
    };
    let ticking = false;
    const tick = (now: number) => {
      const dt = lastTime ? Math.min(0.048, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      const phone = W < 768;
      const lead = (phone ? LEAD_MOBILE : LEAD) * rem;
      const travel = Math.max(1, wrapH - stagePx - lead * 2);
      const top = docTop - scrollY();
      const p = Math.min(1, Math.max(0, (stickPx - top - lead) / travel));
      const raw = p * (n - 1);
      const base = Math.min(n - 1, Math.floor(raw + 1e-4));
      const f = Math.min(1, Math.max(0, raw - base));
      const hold = phone ? 0.28 : 0.34;
      let u = 0;
      if (base < n - 1 && f > hold) {
        const g = Math.min(1, (f - hold) / (1 - hold));
        u = g * g * (3 - 2 * g);
      }
      target = Math.min(n - 1, base + u);
      const alpha = 1 - Math.exp(-dt / (phone ? 0.09 : 0.14));
      cur += (target - cur) * alpha;
      if (Math.abs(target - cur) < 0.0005) cur = target;
      draw();
      if (Math.abs(target - cur) > 0.0005) {
        raf = requestAnimationFrame(tick);
      } else {
        ticking = false;
        lastTime = 0;
      }
    };
    const requestTick = () => {
      if (unpinned) return draw();
      if (ticking) return;
      ticking = true;
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        cancelAnimationFrame(raf);
        ticking = false;
        seen = e.isIntersecting;
        if (seen) measure();
        play();
      },
      { rootMargin: "120px 0px 120px 0px" },
    );
    io.observe(el);
    // body size changes cover pin spacers and late images above this section, which move it down the page
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    if (stage.current) ro.observe(stage.current);
    if (!unpinned) window.addEventListener("scroll", requestTick, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    return () => {
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", requestTick);
      window.removeEventListener("resize", measure);
      cancelAnimationFrame(raf);
      window.clearInterval(timer);
    };
  }, [n, wideScreen]);

  const turnTo = (i: number) => {
    const el = wrap.current;
    if (!el) return;
    if (safari) return jump.current(i);
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const pinned = stage.current?.parentElement;
    const stagePx = pinned?.offsetHeight || 30 * rem;
    const stick = (pinned && parseFloat(getComputedStyle(pinned).top)) || 8 * rem;
    const top = el.getBoundingClientRect().top + window.scrollY;
    // the same lead the scroll loop uses (it goes by the stage width, not the window width), or a click lands on a neighbour
    const lead = ((stage.current?.clientWidth || 600) < 768 ? LEAD_MOBILE : LEAD) * rem;
    const travel = el.offsetHeight - stagePx - lead * 2;
    const y = top - stick + lead + (travel * i) / Math.max(1, n - 1);
    const lenis = (window as unknown as { __nkLenis?: { scrollTo: (n: number, o?: object) => void } }).__nkLenis;
    // a click goes straight to its card: fade the stage, move there at once, fade back
    const s = stage.current;
    window.clearTimeout(jumpTimer.current);
    if (s) s.style.opacity = "0";
    jumpTimer.current = window.setTimeout(() => {
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo({ top: y, behavior: "instant" });
      jump.current(i);
      if (s) s.style.opacity = "1";
    }, 160);
  };

  useEffect(() => {
    if (goRef) goRef.current = turnTo;
  });

  return (
    <>
    <SwipeCards items={items} href={href} />
    <div ref={wrap} className="relative hidden lg:block" style={safari ? undefined : { height: `calc(${STAGE} + ${(n - 1) * STEP + LEAD * 2}rem)` }}>
      <div className={`${safari ? "relative" : "sticky top-[max(7rem,calc((100svh-44rem)/2+2rem))]"} flex h-[clamp(30rem,calc(100svh-12rem),44rem)] flex-col`}>
        <div className="flex shrink-0 items-center justify-between px-1 pb-3">
          <span className="shrink-0 whitespace-nowrap font-mono text-xs tracking-[0.15em] text-ink/50 md:tracking-[0.25em]">
            <b className="text-base text-ink">0{act + 1}</b> / 0{n}
          </span>
          <div className="flex items-center" role="tablist" aria-label="Capabilities">
            {items.map((it, i) => (
              <button key={it} type="button" role="tab" aria-selected={i === act} aria-label={it} onClick={() => turnTo(i)} className="group grid h-6 min-w-5 place-items-center md:min-w-6">
                <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === act ? "w-7 bg-[#16a34a]" : "w-1.5 bg-ink/20 group-hover:bg-ink/40"}`} />
              </button>
            ))}
          </div>
          <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0 -rotate-90" aria-hidden>
            <circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="3" />
            <circle ref={ring} cx="20" cy="20" r="16" fill="none" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" pathLength="100" strokeDasharray="100" strokeDashoffset="100" />
          </svg>
        </div>
        <div ref={stage} className="relative min-h-0 flex-1 overflow-hidden transition-opacity duration-150" style={{ perspective: "1100px", perspectiveOrigin: "50% 45%" }}>
          <div aria-hidden className="aix-bg pointer-events-none absolute inset-0">
            <span ref={glow} className="aix-glow" style={{ backgroundColor: HUES[0][0] }} />
            <span ref={beam} className="aix-beam" />
            <div ref={orbit} className="aix-orbit">
              <span className="aix-orbit-dot" />
            </div>
            <div className="aix-orbit aix-orbit-2" />
            {Array.from({ length: 12 }, (_, i) => (
              <span
                key={i}
                className="aix-mote"
                style={{
                  left: `${(i * 37 + 11) % 96}%`,
                  top: `${(i * 53 + 17) % 88}%`,
                  animationDelay: `${-(i * 1.7) % 9}s`,
                  animationDuration: `${8 + (i % 5) * 2}s`,
                  width: `${3 + (i % 3) * 2}px`,
                  height: `${3 + (i % 3) * 2}px`,
                }}
              />
            ))}
          </div>
          {items.map((it, i) => {
            const [a, b] = HUES[i % HUES.length];
            return (
              <div
                key={it}
                ref={(el) => {
                  cards.current[i] = el;
                }}
                className="absolute cursor-pointer overflow-hidden rounded-[1.35rem] p-5 text-white data-[on=1]:cursor-auto md:rounded-[1.6rem] md:p-7"
                data-on={i === 0 ? "1" : "0"}
                onClick={() => {
                  if (Math.abs(i - curRef.current) > 0.4) turnTo(i);
                }}
                style={{ background: `linear-gradient(150deg, ${a}, ${b})`, backfaceVisibility: "hidden", willChange: "transform", ["--f" as string]: i === 0 ? "1" : "0" }}
              >
                <span aria-hidden className="pointer-events-none absolute inset-2.5 rounded-[0.95rem] border border-white/80 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.28),inset_0_0_28px_rgba(255,255,255,0.2)] md:inset-3 md:rounded-[1.15rem]" style={{ opacity: "var(--f, 0)", transform: "scale(calc(0.94 + var(--f, 0) * 0.06))" }} />
                <span aria-hidden className="pointer-events-none absolute inset-x-6 top-0 h-16 bg-gradient-to-b from-white/25 to-transparent" style={{ opacity: "var(--f, 0)" }} />
                <span aria-hidden className="pointer-events-none absolute -right-2 -top-4 select-none font-display text-[4.5rem] leading-none text-white/10 md:text-[6rem]">0{i + 1}</span>
                <span aria-hidden className="pointer-events-none absolute -bottom-16 -left-12 h-48 w-48 rounded-full" style={{ background: "radial-gradient(closest-side, rgba(255,255,255,0.16), transparent)" }} />
                <div className="relative flex h-full flex-col [container-type:size]" style={{ opacity: "calc(0.7 + var(--f, 0) * 0.3)", transform: "translateY(calc((1 - var(--f, 0)) * 16px))" }}>
                  <p className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-white/70 md:text-[0.68rem] md:tracking-[0.22em]">Capability 0{i + 1}</p>
                  <div aria-hidden className="grid min-h-0 flex-1 place-items-center [container-type:size]">
                    <div className="relative grid aspect-square w-[min(88cqh,72cqw,17rem)] place-items-center rounded-full border border-white/15 [@container(max-height:64px)]:hidden">
                      <span className="absolute inset-[11%] rounded-full border border-dashed border-white/25" />
                      <span className="absolute inset-[23%] rounded-full bg-white/10 ring-1 ring-white/30" />
                      <span className="absolute left-[8%] top-[22%] h-[4%] w-[4%] rounded-full bg-white/70" />
                      <span className="absolute bottom-[13%] right-[16%] h-[6%] w-[6%] rounded-full bg-[#facc15]/90" />
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="relative h-[30%] w-[30%]">
                        <path d={ART[it]?.icon} />
                      </svg>
                    </div>
                  </div>
                  <h3 className="line-clamp-3 pt-3 font-display text-[1.15rem] leading-[1.12] md:line-clamp-none md:pt-5 md:text-[1.7rem]">{it}</h3>
                  <p className="mt-2 line-clamp-3 text-[0.8rem] leading-snug text-white/80 md:mt-3 md:line-clamp-4 md:text-[0.95rem]">{NOTES[it] ?? ""}</p>
                  <ul className="mt-4 hidden flex-wrap gap-2 [@container(min-height:360px)]:flex">
                    {ART[it]?.points.map((pt) => (
                      <li key={pt} className="rounded-full bg-white/15 px-3 py-1 text-[0.74rem] font-semibold text-white ring-1 ring-white/20">
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
    </>
  );
}

/**
 * Phones and tablets: the browser's own sideways scrolling with snap points, one card per swipe. Nothing is tied to the
 * page scroll and no script draws the movement, so it stays smooth on slow phones.
 */
function SwipeCards({ items, href }: { items: string[]; href: string }) {
  const rail = useRef<HTMLUListElement>(null);
  const [act, setAct] = useState(0);
  const n = items.length;

  // distance between two neighbouring cards
  const pitch = () => {
    const c = rail.current?.children;
    return c && c.length > 1 ? (c[1] as HTMLElement).offsetLeft - (c[0] as HTMLElement).offsetLeft : 1;
  };
  const onScroll = () => {
    const el = rail.current;
    if (!el) return;
    const i = Math.max(0, Math.min(n - 1, Math.round(el.scrollLeft / pitch())));
    if (i !== act) setAct(i);
  };
  const go = (i: number) => rail.current?.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * pitch(), behavior: "smooth" });

  const arrow = "grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#14532d]/15 bg-white text-lg text-[#14532d] disabled:opacity-35";

  return (
    <div className="min-w-0 lg:hidden">
      <div className="-mx-6">
        <ul ref={rail} onScroll={onScroll} aria-label="Capabilities" className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-[calc(50%-min(41vw,11rem))] py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {items.map((it, i) => {
            const [a, b] = HUES[i % HUES.length];
            return (
              <li key={it} className="relative flex min-h-[22rem] w-[min(82vw,22rem)] shrink-0 snap-center flex-col overflow-hidden rounded-[1.35rem] p-5 text-white [scroll-snap-stop:always]" style={{ background: `linear-gradient(150deg, ${a}, ${b})` }}>
                <span aria-hidden className="pointer-events-none absolute inset-2.5 rounded-[0.95rem] border border-white/35" />
                <span aria-hidden className="pointer-events-none absolute -right-2 -top-4 select-none font-display text-[4.5rem] leading-none text-white/10">0{i + 1}</span>
                <p className="relative font-mono text-[0.62rem] uppercase tracking-[0.18em] text-white/75">Capability 0{i + 1}</p>
                <span aria-hidden className="relative mx-auto my-auto grid h-24 w-24 shrink-0 place-items-center rounded-full border border-white/20">
                  <span className="absolute inset-[16%] rounded-full bg-white/10 ring-1 ring-white/30" />
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="relative h-9 w-9">
                    <path d={ART[it]?.icon} />
                  </svg>
                </span>
                <h3 className="relative pt-4 font-display text-[1.3rem] leading-[1.15]">{it}</h3>
                <p className="relative mt-2 text-[0.88rem] leading-snug text-white/85">{NOTES[it] ?? ""}</p>
                <ul className="relative mt-3 flex flex-wrap gap-1.5">
                  {ART[it]?.points.map((pt) => (
                    <li key={pt} className="rounded-full bg-white/15 px-2.5 py-1 text-[0.7rem] font-semibold ring-1 ring-white/20">
                      {pt}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mx-auto mt-2 flex max-w-[22rem] items-center gap-3">
        <button type="button" aria-label="Previous capability" disabled={act === 0} onClick={() => go(act - 1)} className={arrow}>
          <span aria-hidden>←</span>
        </button>
        <div className="min-w-0 flex-1 text-center">
          <p className="font-mono text-xs tracking-[0.2em] text-ink/55">
            <b className="text-base text-ink">0{act + 1}</b> / 0{n}
          </p>
          <span aria-hidden className="mt-1.5 block h-1 overflow-hidden rounded-full bg-ink/10">
            <span className="block h-full origin-left rounded-full bg-[#16a34a] transition-transform duration-300" style={{ transform: `scaleX(${(act + 1) / n})` }} />
          </span>
        </div>
        <button type="button" aria-label="Next capability" disabled={act === n - 1} onClick={() => go(act + 1)} className={arrow}>
          <span aria-hidden>→</span>
        </button>
      </div>

      <p className="mt-2 text-center text-xs text-ink/45">Swipe the cards sideways</p>
      {/* one button for all the cards (they share a destination). On wide screens it sits with the copy instead. */}
      <div className="mt-4 flex justify-center">
        <Link href={href} className="btn btn-solid">
          Explore AI services →
        </Link>
      </div>
    </div>
  );
}
