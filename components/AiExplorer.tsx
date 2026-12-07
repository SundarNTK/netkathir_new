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

const STEP = 7.5; // rem of scrolling per capability
const STEP_MOBILE = 3.25; // phones pass the deck quickly instead of holding a long pin
const STAGE = 30; // rem: height of the pinned stage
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
 * The AI capabilities as a 3D cover-flow. The strip sticks in view while you scroll past it: the cards glide sideways, the one in the middle
 * faces you and the others turn away into the depth, dimmed. Any card can be clicked to bring it forward. A counter and a progress ring follow along.
 * Drawing is one requestAnimationFrame loop that eases towards the scroll position, so it stays smooth and quick.
 */
export default function AiExplorer({ items, href }: { items: string[]; href: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const curRef = useRef(0);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const dims = useRef<(HTMLSpanElement | null)[]>([]);
  const ring = useRef<SVGCircleElement>(null);
  const [act, setAct] = useState(0);
  const [mobile, setMobile] = useState(false);
  const n = items.length;
  const step = mobile ? STEP_MOBILE : STEP;

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const apply = () => setMobile(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    let target = 0;
    let cur = 0;
    let raf = 0;
    let last = -1;

    const draw = () => {
      const W = stage.current?.clientWidth || 600;
      const phone = W < 768;
      const cw = phone ? Math.min(W - 4, W * 0.9) : Math.min(26 * rem, W * 0.78);
      const depth = phone ? 56 : 140;
      const tilt = phone ? 16 : 32;
      cards.current.forEach((c, i) => {
        if (!c) return;
        const off = i - cur; // <0: already passed on the left, >0: still to come on the right
        const a = Math.abs(off);
        const side = off < 0 ? -1 : 1;
        const q = Math.min(a, 2);
        const x = side * (Math.min(a, 1) * cw * (phone ? 0.5 : 0.62) + Math.max(0, Math.min(a, 2) - 1) * cw * 0.22);
        c.style.width = `${cw}px`;
        c.style.marginLeft = `${-cw / 2}px`;
        c.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${(-q * depth).toFixed(0)}px) rotateY(${(-side * q * tilt).toFixed(1)}deg) scale(${(1 - q * (phone ? 0.05 : 0.08)).toFixed(3)})`;
        const o = a > 2 ? Math.max(0, 1 - (a - 2) * 1.6) : 1;
        c.style.opacity = o.toFixed(3);
        c.style.visibility = o <= 0.01 ? "hidden" : "visible";
        c.style.zIndex = String(100 - Math.round(a * 10));
        c.dataset.on = a < 0.4 ? "1" : "0";
        const dm = dims.current[i];
        if (dm) dm.style.opacity = (Math.min(a, 1.6) * 0.26).toFixed(3);
      });
      curRef.current = cur;
      ring.current?.setAttribute("stroke-dashoffset", String((100 - (cur / (n - 1)) * 100).toFixed(2)));
      const k = Math.round(cur);
      if (k !== last) {
        last = k;
        setAct(k);
      }
    };
    let ticking = false;
    const tick = () => {
      ticking = false;
      const r = el.getBoundingClientRect();
      const phone = (stage.current?.clientWidth || window.innerWidth) < 768;
      const stageRem = phone ? 25 : STAGE;
      const stick = phone ? 4.5 : 8;
      const remNow = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const travel = Math.max(1, r.height - stageRem * remNow);
      const p = Math.min(1, Math.max(0, (remNow * stick - r.top) / travel));
      target = Math.min(n - 1, p * (n - 1));
      cur += (target - cur) * (phone ? 0.72 : 0.46);
      if (Math.abs(target - cur) < 0.001) cur = target;
      draw();
      if (Math.abs(target - cur) > 0.001) {
        ticking = true;
        raf = requestAnimationFrame(tick);
      }
    };
    const requestTick = () => {
      if (ticking) return;
      ticking = true;
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        cancelAnimationFrame(raf);
        ticking = false;
        if (e.isIntersecting) requestTick();
      },
      { rootMargin: "120px 0px 120px 0px" },
    );
    io.observe(el);
    window.addEventListener("scroll", requestTick, { passive: true });
    window.addEventListener("resize", requestTick);
    requestTick();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", requestTick);
      window.removeEventListener("resize", requestTick);
      cancelAnimationFrame(raf);
    };
  }, [n]);

  const turnTo = (i: number) => {
    const el = wrap.current;
    if (!el) return;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const phone = window.matchMedia("(max-width: 767px)").matches;
    const stagePx = (phone ? 25 : STAGE) * rem;
    const stick = (phone ? 4.5 : 8) * rem;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - stagePx;
    window.scrollTo({ top: top - stick + (travel * i) / (n - 1), behavior: "smooth" });
  };

  const stageRem = mobile ? 25 : STAGE;

  return (
    <div ref={wrap} className="relative" style={{ height: `${stageRem + (n - 1) * step}rem` }}>
      <div className="sticky top-[4.5rem] md:top-32" style={{ height: `${stageRem}rem` }}>
        <div className="flex items-center justify-between px-1 pb-3 md:pb-4">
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

        <div ref={stage} className="relative h-[21.5rem] overflow-hidden md:h-[26rem]" style={{ perspective: "1400px" }}>
          {items.map((it, i) => {
            const [a, b] = HUES[i % HUES.length];
            return (
              <div
                key={it}
                ref={(el) => {
                  cards.current[i] = el;
                }}
                className="absolute bottom-2 left-1/2 top-0 cursor-pointer overflow-hidden rounded-[1.35rem] p-5 text-white shadow-[0_22px_34px_-24px_rgba(10,36,23,0.6)] data-[on=1]:cursor-auto md:bottom-6 md:rounded-[2rem] md:p-9"
                data-on={i === 0 ? "1" : "0"}
                onClick={() => {
                  if (Math.abs(i - curRef.current) > 0.4) turnTo(i);
                }}
                style={{ background: `linear-gradient(150deg, ${a}, ${b})`, backfaceVisibility: "hidden" }}
              >
                <span aria-hidden className="pointer-events-none absolute -right-2 -top-6 hidden select-none font-display text-[13rem] leading-none text-white/[0.09] md:block">0{i + 1}</span>
                <span aria-hidden ref={(el) => { dims.current[i] = el; }} className="pointer-events-none absolute inset-0 z-20 bg-[#04180d] opacity-0" />
                <span aria-hidden className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full" style={{ background: "radial-gradient(closest-side, rgba(255,255,255,0.14), transparent)" }} />
                <div className="relative flex h-full flex-col justify-between">
                  <p className="font-mono text-[0.65rem] uppercase tracking-[0.22em] text-white/70 md:text-xs md:tracking-[0.3em]">Capability 0{i + 1}</p>
                  <div>
                    <h3 className="font-display text-[1.28rem] leading-[1.12] md:text-[clamp(1.5rem,2.6vw,2.2rem)] md:leading-[1.08]">{it}</h3>
                    <p className="mt-2 line-clamp-4 text-[0.86rem] leading-snug text-white/80 md:mt-3 md:text-[0.95rem] md:leading-relaxed">{NOTES[it] ?? ""}</p>
                  </div>
                  <Link href={href} tabIndex={-1} className="[[data-on='0']_&]:pointer-events-none inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-[0.82rem] font-semibold text-white ring-1 ring-white/25 transition hover:bg-white hover:text-[#0a2417] md:px-5 md:py-2.5 md:text-sm">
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
