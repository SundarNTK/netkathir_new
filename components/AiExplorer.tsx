"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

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

const STEP = 5; // rem of scrolling per capability
const STAGE = 32; // rem: height of the pinned stage
const HUES: [string, string][] = [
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
 * The AI capabilities as a deck of 3D cards. The deck sticks in view while you scroll past it: each next card swings up from below and
 * lands on top of the stack, and the cards it covers sink back into the depth, dimmed. A counter and a progress ring follow along.
 * Drawing is one requestAnimationFrame loop that eases towards the scroll position, so it stays smooth and quick.
 */
export default function AiExplorer({ items, href }: { items: string[]; href: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const dims = useRef<(HTMLSpanElement | null)[]>([]);
  const ring = useRef<SVGCircleElement>(null);
  const [act, setAct] = useState(0);
  const n = items.length;

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    let target = 0;
    let cur = 0;
    let raf = 0;
    let last = -1;

    const draw = () => {
      cards.current.forEach((c, i) => {
        if (!c) return;
        const d = cur - i; // >0: already covered by later cards, <=0: still to arrive
        let t: string;
        let o = 1;
        let dim = 0;
        if (d > 0) {
          const j = Math.min(d, 3);
          t = `translate3d(0, ${(-j * 16).toFixed(1)}px, ${(-j * 60).toFixed(0)}px) scale(${(1 - j * 0.05).toFixed(3)})`;
          dim = j * 0.16;
          o = d > 3 ? Math.max(0, 1 - (d - 3) * 1.5) : 1;
        } else {
          const e = Math.min(1, -d); // 1 = waiting below, 0 = in place
          t = `translate3d(0, ${(e * 118).toFixed(1)}%, 0) rotateX(${(-e * 16).toFixed(1)}deg)`;
          o = e >= 1 ? 0 : 1;
        }
        c.style.transform = t;
        c.style.opacity = o.toFixed(3);
        c.style.visibility = o <= 0.01 ? "hidden" : "visible"; // cards that are not in play cost nothing
        c.style.zIndex = String(i);
        c.style.pointerEvents = Math.abs(d) < 0.5 ? "auto" : "none";
        const dm = dims.current[i];
        if (dm) dm.style.opacity = dim.toFixed(3);
      });
      ring.current?.setAttribute("stroke-dashoffset", String((100 - (cur / (n - 1)) * 100).toFixed(2)));
      const k = Math.round(cur);
      if (k !== last) {
        last = k;
        setAct(k);
      }
    };
    const tick = () => {
      const r = el.getBoundingClientRect();
      const travel = Math.max(1, r.height - STAGE * rem);
      const p = Math.min(1, Math.max(0, (rem * 8 - r.top) / travel)); // the stage sticks 8rem from the top
      target = p * (n - 1);
      cur = target; // the page scroll is already smoothed (Lenis); smoothing it a second time only made the deck lag behind
      draw();
      raf = requestAnimationFrame(tick);
    };
    // only run the loop while the deck is on (or near) the screen
    const io = new IntersectionObserver(
      ([e]) => {
        cancelAnimationFrame(raf);
        if (e.isIntersecting) raf = requestAnimationFrame(tick);
      },
      { rootMargin: "200px 0px 200px 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [n]);

  const turnTo = (i: number) => {
    const el = wrap.current;
    if (!el) return;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - STAGE * rem;
    window.scrollTo({ top: top - rem * 8 + (travel * i) / (n - 1), behavior: "smooth" });
  };

  return (
    <div ref={wrap} className="relative" style={{ height: `${STAGE + (n - 1) * STEP}rem` }}>
      <div className="sticky top-32" style={{ height: `${STAGE}rem` }}>
        <div className="flex items-center justify-between px-1 pb-4">
          <span className="font-mono text-xs tracking-[0.25em] text-ink/50">
            <b className="text-base text-ink">0{act + 1}</b> / 0{n}
          </span>
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Capabilities">
            {items.map((it, i) => (
              <button key={it} type="button" role="tab" aria-selected={i === act} aria-label={it} onClick={() => turnTo(i)} className={`h-1.5 rounded-full transition-all duration-300 ${i === act ? "w-7 bg-[#16a34a]" : "w-1.5 bg-ink/20 hover:bg-ink/40"}`} />
            ))}
          </div>
          <svg viewBox="0 0 40 40" className="h-8 w-8 -rotate-90" aria-hidden>
            <circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="3" />
            <circle ref={ring} cx="20" cy="20" r="16" fill="none" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" pathLength="100" strokeDasharray="100" strokeDashoffset="100" />
          </svg>
        </div>

        <div className="relative -mx-4 h-[28rem] overflow-hidden px-4 pt-12" style={{ perspective: "1400px", perspectiveOrigin: "50% 0%" }}>
          {items.map((it, i) => {
            const [a, b] = HUES[i % HUES.length];
            return (
              <div
                key={it}
                ref={(el) => {
                  cards.current[i] = el;
                }}
                className="absolute inset-x-4 bottom-6 top-12 overflow-hidden rounded-[2rem] p-7 text-white shadow-[0_22px_34px_-24px_rgba(10,36,23,0.6)] will-change-transform md:p-10"
                style={{ background: `linear-gradient(150deg, ${a}, ${b})`, transformOrigin: "50% 0%", backfaceVisibility: "hidden" }}
              >
                <span aria-hidden className="pointer-events-none absolute -right-4 -top-10 select-none font-display text-[13rem] leading-none text-white/[0.09]">0{i + 1}</span>
                <span aria-hidden ref={(el) => { dims.current[i] = el; }} className="pointer-events-none absolute inset-0 z-20 bg-[#04180d] opacity-0" />
                <span aria-hidden className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full" style={{ background: "radial-gradient(closest-side, rgba(255,255,255,0.14), transparent)" }} />
                <div className="relative flex h-full flex-col justify-between">
                  <p className="font-mono text-xs uppercase tracking-[0.3em] text-white/70">Capability 0{i + 1}</p>
                  <div>
                    <h3 className="max-w-lg font-display text-[clamp(1.7rem,3.2vw,2.7rem)] leading-[1.05]">{it}</h3>
                    <p className="mt-4 max-w-md text-[1rem] leading-relaxed text-white/80">{NOTES[it] ?? ""}</p>
                  </div>
                  <Link href={href} className="inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white hover:text-[#0a2417]">
                    Explore this service <span aria-hidden>→</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
