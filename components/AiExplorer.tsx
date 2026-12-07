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

const STEP = 14;
const STEP_MOBILE = 6;
const STAGE = 30;
const STAGE_MOBILE = 22;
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
 * One card follows the next along a shallow curve. The card in the centre is sharp and fully inside the frame.
 * The cards beside it stay blurred so only the centre card can be read.
 */
export default function AiExplorer({ items, href }: { items: string[]; href: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const curRef = useRef(0);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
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
    let lastTime = 0;

    const draw = () => {
      const W = stage.current?.clientWidth || 600;
      const H = stage.current?.clientHeight || 420;
      const phone = W < 768;
      // Narrower than the column so the whole centre card sits inside, with a blurred card peeking each side.
      const cw = Math.min(phone ? W * 0.7 : W * 0.62, phone ? 17.5 * rem : 21 * rem, Math.max(200, H - 20) / 1.18);
      const ch = Math.round(Math.min(Math.max(220, H - 44), cw * 1.15));
      const pitch = cw * (phone ? 0.86 : 0.96);
      const bow = pitch * (phone ? 0.08 : 0.11);
      cards.current.forEach((c, i) => {
        if (!c) return;
        const u = i - cur;
        const a = Math.abs(u);
        const near = Math.max(0, Math.min(1, 1 - a / 0.55));
        const focus = near * near * (3 - 2 * near);
        const x = u * pitch;
        const y = u * u * bow - focus * (phone ? 10 : 16);
        const rot = Math.atan2(2 * u * bow, pitch) * (180 / Math.PI) * (1 - focus * 0.85);
        const scale = 0.84 + focus * 0.18;
        const blur = a < 0.22 ? 0 : Math.min(phone ? 7 : 11, (a - 0.22) * 9);
        const fade = a > 2.6 ? Math.max(0, 1 - (a - 2.6) * 1.5) : 1;
        c.style.width = `${cw}px`;
        c.style.height = `${ch}px`;
        c.style.left = "50%";
        c.style.top = "50%";
        c.style.marginLeft = `${-cw / 2}px`;
        c.style.marginTop = `${-ch / 2}px`;
        c.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        c.style.setProperty("--f", focus.toFixed(3));
        c.style.filter = blur < 0.35 ? "none" : `blur(${blur.toFixed(1)}px)`;
        c.style.boxShadow = focus < 0.04
          ? "0 18px 30px -22px rgba(10,36,23,0.4)"
          : `0 0 0 1.5px rgba(255,255,255,${(0.35 + focus * 0.6).toFixed(3)}), 0 0 0 ${(2 + focus * 5).toFixed(1)}px rgba(234,179,8,${(0.12 + focus * 0.5).toFixed(3)}), 0 ${18 + focus * 10}px ${36 + focus * 16}px -18px rgba(10,36,23,${(0.25 + focus * 0.35).toFixed(3)})`;
        c.style.opacity = (fade * (blur > 0 ? 0.55 + (1 - Math.min(a, 1)) * 0.2 : 1)).toFixed(3);
        c.style.visibility = fade < 0.02 ? "hidden" : "visible";
        c.style.pointerEvents = a < 0.45 ? "auto" : "none";
        c.style.zIndex = String(120 - Math.round(a * 20));
        c.dataset.on = a < 0.4 ? "1" : "0";
      });
      curRef.current = cur;
      ring.current?.setAttribute("stroke-dashoffset", String((100 - (cur / Math.max(1, n - 1)) * 100).toFixed(2)));
      const k = Math.round(cur);
      if (k !== last) {
        last = k;
        setAct(k);
      }
    };
    let ticking = false;
    const tick = (now: number) => {
      const dt = lastTime ? Math.min(0.048, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      const r = el.getBoundingClientRect();
      const phone = (stage.current?.clientWidth || window.innerWidth) < 768;
      const stageRem = phone ? STAGE_MOBILE : STAGE;
      const remNow = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const pinned = stage.current?.parentElement;
      const stickPx = pinned ? parseFloat(getComputedStyle(pinned).top) || remNow * (phone ? 4.5 : 8) : remNow * (phone ? 4.5 : 8);
      const travel = Math.max(1, r.height - stageRem * remNow);
      const p = Math.min(1, Math.max(0, (stickPx - r.top) / travel));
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
    const stagePx = (phone ? STAGE_MOBILE : STAGE) * rem;
    const pinned = stage.current?.parentElement;
    const stick = pinned ? parseFloat(getComputedStyle(pinned).top) || (phone ? 4.5 : 8) * rem : (phone ? 4.5 : 8) * rem;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - stagePx;
    window.scrollTo({ top: top - stick + (travel * i) / (n - 1), behavior: "smooth" });
  };

  const stageRem = mobile ? STAGE_MOBILE : STAGE;

  return (
    <div ref={wrap} className="relative" style={{ height: `${stageRem + (n - 1) * step}rem` }}>
      <div className="sticky top-[max(4.5rem,calc(50svh-11rem))] flex h-[22rem] flex-col md:top-32 md:h-[30rem]">
        <div className="flex shrink-0 items-center justify-between px-1 pb-3">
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
        <div ref={stage} className="relative min-h-0 flex-1 overflow-hidden">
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
                <div className="relative flex h-full flex-col" style={{ opacity: "calc(0.45 + var(--f, 0) * 0.55)", transform: "translateY(calc((1 - var(--f, 0)) * 16px))" }}>
                  <p className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-white/70 md:text-[0.68rem] md:tracking-[0.22em]">Capability 0{i + 1}</p>
                  <h3 className="mt-4 font-display text-[1.25rem] leading-[1.12] md:mt-5 md:text-[1.7rem]">{it}</h3>
                  <p className="mt-2 line-clamp-4 text-[0.84rem] leading-snug text-white/80 md:mt-3 md:text-[0.95rem]">{NOTES[it] ?? ""}</p>
                  <Link href={href} tabIndex={-1} className="[[data-on='0']_&]:pointer-events-none mt-auto inline-flex w-fit items-center gap-2 whitespace-nowrap rounded-full bg-white/15 px-3.5 py-1.5 text-[0.75rem] font-semibold text-white ring-1 ring-white/25 transition hover:bg-white hover:text-[#0a2417] md:px-4 md:py-2 md:text-[0.82rem]">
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
