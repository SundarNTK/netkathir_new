"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Client } from "@/lib/data";
import { contactHref } from "@/lib/contactLink";
import { useScrub } from "./useScrub";

/** background tint and accent for each project, in order */
const TONES = [
  ["#e7f1fa", "#1d5b87"],
  ["#efeafc", "#3b1d96"],
  ["#e2f4fd", "#1666b0"],
  ["#eaeff5", "#334155"],
  ["#e3f7f0", "#0f766e"],
  ["#fdf0e2", "#b45309"],
];

const vars = (v: Record<string, string | number>) => v as CSSProperties;
const no = (i: number) => String(i + 1).padStart(2, "0");

function Logo({ c }: { c: Client }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={c.logo} alt={c.name} loading="lazy" decoding="async" className="max-h-[54%] max-w-[68%] object-contain" />
  );
}

/**
 * Selected work as a spotlight. On wide screens the whole panel holds still while the visitor scrolls: the large logo and
 * the words change one project at a time, and the page moves on only after the last has had its turn. Small, very short
 * and reduced-motion screens get a plain list in which each project carries its own logo (.sp-* in ui-extra.css).
 */
export default function ProjectDeck({ items, title }: { items: Client[]; title: string }) {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  // each project owns an equal share of the scroll, the last one included
  const panel = useScrub<HTMLDivElement>((p) => setActive(Math.min(items.length - 1, Math.floor(p * items.length))), "(max-width: 1023px), (max-height: 520px)", false);

  useEffect(() => {
    const ol = list.current;
    if (!ol) return;
    const rows = Array.from(ol.children) as HTMLElement[];
    ol.classList.add("sp-js");
    // each project rises in once
    const seen = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("is-in");
          seen.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    rows.forEach((r) => seen.observe(r));
    return () => {
      seen.disconnect();
      ol.classList.remove("sp-js");
    };
  }, []);

  const [tint, accent] = TONES[active % TONES.length];

  return (
    <section data-nolift data-ps-scene className="ps-scene sp-scene mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-16">
      <div ref={panel} className="sp-pin">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 md:mb-7">
        <h2 data-split className="min-w-0 font-display text-[clamp(2.2rem,4.4vw,3.75rem)] leading-[1.02]">{title}</h2>
        <span className="mb-2 shrink-0 font-mono text-xs uppercase tracking-[0.25em] text-ink/50">
          <b className="text-base text-ink">{no(items.length - 1)}</b> projects
        </span>
      </div>

      <div className="sp-cols">
        {/* the frame that stays in view */}
        <div aria-hidden className="sp-frame">
            <div className="sp-stage relative h-full overflow-hidden rounded-[2rem]" style={{ backgroundColor: tint, color: accent }}>
              <span className="sp-rings absolute left-1/2 top-1/2" />
              <span className="absolute bottom-4 right-6 font-display text-[7rem] font-bold leading-none opacity-[0.12]">{no(active)}</span>
              {items.map((c, i) => (
                <div key={c.name} className="sp-shot absolute inset-0 grid place-items-center" data-on={i === active ? "" : undefined} data-past={i < active ? "" : undefined}>
                  <div className="flex aspect-[16/10] w-[78%] items-center justify-center rounded-3xl bg-white shadow-[0_40px_60px_-34px_rgba(10,36,23,0.45)]">
                    <Logo c={c} />
                  </div>
                </div>
              ))}
              <div className="absolute left-6 top-6 flex gap-1.5">
                {items.map((c, i) => (
                  <i key={c.name} className="h-1.5 rounded-full transition-all duration-500" style={{ width: i === active ? "1.75rem" : "0.375rem", background: accent, opacity: i === active ? 1 : 0.3 }} />
                ))}
              </div>
            </div>
        </div>

        {/* the projects */}
        <ol ref={list} className="sp-list">
          {items.map((c, i) => {
            const [bg, ink] = TONES[i % TONES.length];
            return (
              <li key={c.name} className="sp-row" data-on={i === active ? "" : undefined} data-past={i < active ? "" : undefined} style={vars({ "--bg": bg, "--ink": ink })}>
                <article className="sp-card h-full w-full overflow-hidden rounded-[1.75rem] bg-white ring-1 ring-[#0a2417]/[0.07]">
                  <div className="sp-own grid aspect-[16/9] place-items-center bg-[color:var(--bg)] p-5">
                    <div className="sp-logo flex h-full w-full max-w-[22rem] items-center justify-center rounded-2xl bg-white">
                      <Logo c={c} />
                    </div>
                  </div>
                  <div className="sp-text p-5">
                    <p className="flex items-center gap-3">
                      <span className="rounded-full bg-[color:var(--bg)] px-3 py-1 text-[0.64rem] font-bold uppercase tracking-[0.16em] text-[color:var(--ink)]">{c.sector}</span>
                      <span className="font-mono text-[0.7rem] font-semibold text-ink/40">
                        {no(i)} / {no(items.length - 1)}
                      </span>
                    </p>
                    <h3 className="mt-3 font-display text-[clamp(1.6rem,3vw,2.5rem)] font-semibold leading-tight text-[#0a2417]">{c.name}</h3>
                    <p className="sp-note mt-2 max-w-md text-[0.95rem] leading-relaxed text-[#0a2417]/65">{c.note}</p>
                    <Link href={contactHref({ message: `I'd like to discuss a project similar to ${c.name}.` })} className="group mt-4 inline-flex items-center gap-2 text-sm font-bold text-[color:var(--ink)]">
                      Discuss a similar project
                      <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
                    </Link>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      </div>
      </div>
      {/* the scroll distance over which the six projects take their turns */}
      <div aria-hidden className="ps-track sp-track h-[270vh]" />
    </section>
  );
}
