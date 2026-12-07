"use client";

import { useEffect, useRef, useState } from "react";
import InView from "@/components/InView";
import type { Client } from "@/lib/data";

const TONES = [
  { card: "from-[#052e16] via-[#14532d] to-[#166534] text-white", glow: "#22c55e" },
  { card: "from-[#ecfccb] via-[#d9f99d] to-[#bef264] text-[#14532d]", glow: "#a3e635" },
  { card: "from-[#fef3c7] via-[#fde68a] to-[#facc15] text-[#3a2a05]", glow: "#facc15" },
];

/** Pinned scroll per card and before the first deal / after the last, in viewport heights */
const STEP = 0.7;
const STEP_MOBILE = 0.55;
const LEAD = 0.2;
/** Share of each step where the top card rests before it is dealt off */
const HOLD = 0.3;

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * Card deal: the projects sit in a fanned pile; each scroll step throws the top card off to the side and the next one
 * settles forward. Pinned with CSS sticky; each frame writes one transform/opacity per card, nothing that triggers layout.
 */
export default function ProjectDeck({ items, title }: { items: Client[]; title: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const [act, setAct] = useState(0);

  useEffect(() => {
    const w = wrap.current;
    if (!w) return;
    const els = cards.current.filter(Boolean) as HTMLElement[];
    const n = els.length;
    let length = 0, lead = 0, phone = false, raf = 0, last = -1;

    const measure = () => {
      const vh = window.innerHeight;
      phone = window.innerWidth < 768;
      length = (n - 1) * vh * (phone ? STEP_MOBILE : STEP);
      lead = vh * LEAD;
      w.style.height = `${vh + length + lead * 2}px`;
    };
    const paint = () => {
      raf = 0;
      const p = clamp((-w.getBoundingClientRect().top - lead) / length);
      const raw = p * (n - 1);
      const base = Math.min(n - 1, Math.floor(raw));
      const at = base + ease(clamp((raw - base - HOLD) / (1 - HOLD)));
      const fly = phone ? 0.95 : 0.75;
      els.forEach((c, i) => {
        const rel = i - at;
        let tf: string, op: number;
        if (rel < 0) {
          const t = clamp(-rel);
          const side = i % 2 ? 1 : -1;
          tf = `translate3d(${side * t * fly * 100}%, ${-t * 8}%, 0) rotate(${side * t * 18}deg) scale(${1 - t * 0.06})`;
          op = 1 - clamp((t - 0.35) / 0.65);
        } else {
          const r = Math.min(rel, 3);
          const tilt = (i % 2 ? 1 : -1) * Math.min(r, 1) * 3.2 + (r > 1 ? (i % 2 ? -1 : 1) * (r - 1) * 1.4 : 0);
          tf = `translate3d(0, ${r * (phone ? 0.85 : 1.1)}rem, 0) rotate(${tilt}deg) scale(${1 - r * 0.055})`;
          op = rel > 2.6 ? clamp(3.4 - rel) : 1;
        }
        c.style.transform = tf;
        c.style.opacity = op.toFixed(3);
        c.style.zIndex = String(100 - i);
        c.style.setProperty("--dim", clamp(rel * 0.18, 0, 0.45).toFixed(3));
        c.toggleAttribute("data-top", Math.abs(rel) < 0.5);
      });
      const k = Math.round(at);
      if (k !== last) setAct((last = k));
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const resize = () => {
      measure();
      paint();
    };
    resize();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const no = (i: number) => String(i + 1).padStart(2, "0");
  return (
    <div ref={wrap} className="relative h-[450svh]">
      <div className="dk-view sticky top-0 flex h-svh flex-col overflow-hidden pb-6 pt-20 md:pt-24" style={{ ["--glow" as string]: TONES[act % TONES.length].glow }}>
        <div className="mx-auto flex w-full max-w-7xl items-end justify-between gap-6 px-6">
          <h2 data-split className="font-display text-[clamp(2.2rem,5vw,4.5rem)] leading-[1.02]">{title}</h2>
          <div className="mb-2 flex shrink-0 items-center gap-1.5" aria-hidden>
            {items.map((c, i) => (
              <span key={c.name} className="dk-dot" data-on={i === act ? "" : undefined} data-done={i < act ? "" : undefined} />
            ))}
          </div>
        </div>

        <div className="relative flex flex-1 items-center justify-center px-6">
          <span aria-hidden className="dk-glow" />
          <span aria-hidden key={act} className="dk-num font-display">{no(act)}</span>

          <InView className="dk-stage relative h-[min(28rem,calc(100svh-12.5rem))] w-[min(86vw,22rem)] md:h-[17rem] md:w-[46rem]">
            {items.map((c, i) => {
              const tone = TONES[i % TONES.length];
              return (
                <article
                  key={c.name}
                  ref={(el) => {
                    cards.current[i] = el;
                  }}
                  style={{ ["--i" as string]: i, zIndex: 100 - i }}
                  className={`dk-card absolute inset-0 grid grid-rows-[7rem_minmax(0,1fr)] overflow-hidden rounded-[1.75rem] bg-gradient-to-br p-2.5 md:grid-cols-[15rem_minmax(0,1fr)] md:grid-rows-none md:rounded-[2rem] md:p-3 ${tone.card}`}
                >
                  <div className="dk-logo relative flex items-center justify-center overflow-hidden rounded-[1.25rem] bg-white md:rounded-[1.5rem]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.logo} alt={c.name} loading="lazy" decoding="async" className="dk-img max-h-[66%] max-w-[80%] object-contain md:max-h-[58%] md:max-w-[88%]" />
                  </div>
                  <div className="flex min-h-0 flex-col px-3 pb-2 pt-4 md:px-6 md:py-4">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-white/20 px-3 py-1 text-[0.64rem] font-semibold uppercase tracking-[0.16em] ring-1 ring-current/25">{c.sector}</span>
                      <span className="ml-auto font-mono text-[0.7rem] font-semibold opacity-55">
                        {no(i)} / {no(items.length - 1)}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-[1.55rem] leading-tight md:text-[1.9rem]">{c.name}</h3>
                    <p className="mt-2 text-[0.86rem] leading-relaxed opacity-85 md:text-[0.95rem]">{c.note}</p>
                  </div>
                  <span aria-hidden className="dk-shade" />
                </article>
              );
            })}
          </InView>
        </div>
      </div>
    </div>
  );
}
