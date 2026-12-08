"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type Story = {
  org: string;
  title: string;
  place: string;
  metric: { value: string; label: string };
  text: string;
  who: string;
  logo?: string;
  sector?: string;
};

/** The result: it rises out of a mask when its row arrives, then a short bar draws underneath (no counting, the figure is always exact). */
function Metric({ value }: { value: string }) {
  return (
    <span className="cs-fig block overflow-hidden pb-1">
      <span className="cs-fig-in block">{value}</span>
    </span>
  );
}

function Row({ s, i }: { s: Story; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const left = i % 2 === 0; // metric on the left, story on the right (alternating down the page)

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} data-seen={seen ? "1" : "0"} className="cs-row grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-x-4 md:grid-cols-[minmax(0,1fr)_9rem_minmax(0,1fr)] md:gap-x-6">
      {/* the result, shown large on the open side of the spine (inside the card on phones) */}
      <div className={`cs-metric hidden md:block ${left ? "cs-from-l text-right md:order-1" : "cs-from-r text-left md:order-3"}`}>
        <p className="font-display text-[clamp(1.8rem,3vw,2.4rem)] leading-[0.95] tracking-tight text-[#15803d]">
          <Metric value={s.metric.value} />
        </p>
        <span aria-hidden className={`cs-bar mt-3 block h-[3px] w-16 rounded bg-gradient-to-r from-[#22c55e] to-[#fde047] ${left ? "ml-auto origin-right" : "origin-left"}`} />
        <p className={`mt-3 max-w-[18rem] text-[0.95rem] leading-snug text-[#0a2417]/60 ${left ? "ml-auto" : ""}`}>{s.metric.label}</p>
      </div>

      {/* the node on the spine: the client's logo */}
      <div className="relative z-10 flex justify-center md:order-2">
        <span className="cs-node relative block h-[5rem] w-[5rem] overflow-hidden rounded-full bg-white shadow-[0_10px_26px_-10px_rgba(10,36,23,0.55)] ring-4 ring-[#e7f5ec] md:h-[8rem] md:w-[8rem]">
          {s.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.logo} alt={s.org} loading="lazy" className="absolute inset-0 m-auto max-h-full max-w-full object-contain p-3.5" />
          ) : (
            <span className="absolute inset-0 grid place-items-center font-display text-lg font-bold text-[#14532d]">{s.org[0]}</span>
          )}
        </span>
      </div>

      {/* the story */}
      <article className={`cs-card group relative min-w-0 rounded-[1.5rem] border border-[#14532d]/10 bg-white p-6 shadow-[0_24px_50px_-34px_rgba(10,36,23,0.45)] transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_34px_60px_-30px_rgba(20,83,45,0.6)] md:p-7 ${left ? "cs-from-r md:order-3" : "cs-from-l md:order-1"}`}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e7f5ec] px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#14532d]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#16a34a]" />
            {s.place}
          </span>
          <span className="text-xs text-[#0a2417]/50">{s.sector ?? s.org}</span>
        </div>

        {/* phones: the result sits inside the card */}
        <p className="mt-4 font-display text-4xl leading-none text-[#15803d] md:hidden">
          <Metric value={s.metric.value} />
        </p>
        <p className="mt-1.5 text-[0.82rem] leading-snug text-[#0a2417]/60 md:hidden">{s.metric.label}</p>

        <h3 className="mt-4 font-display text-[1.35rem] leading-tight text-[#0a2417]">{s.title}</h3>
        <p className="mt-2.5 text-[0.95rem] leading-relaxed text-[#0a2417]/75">{s.text}</p>
        <div className="mt-5 flex items-center gap-3 border-t border-[#14532d]/10 pt-4">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e7f5ec] font-display text-sm font-bold text-[#14532d]">{s.who.trim().charAt(0)}</span>
          <span className="text-sm font-medium text-[#0a2417]/70">{s.who}</span>
        </div>
      </article>
    </div>
  );
}

/**
 * Client stories as a timeline: a spine runs down the page and draws itself as you scroll, each story hangs off it with the
 * client's logo as the node, the result is the big number on the opposite side, and everything slides in from its own side.
 * All three stay on show; nothing rotates or hides.
 */
export default function ClientStories({ stories }: { stories: Story[] }) {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.62 - r.top) / r.height));
      el.style.setProperty("--p", String(p));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="overflow-x-clip">
      <div ref={wrap} className="relative overflow-x-clip">
        {/* the spine: a faint track with a green fill that follows the scroll */}
        <span aria-hidden className="absolute bottom-6 top-6 left-10 w-[3px] -translate-x-1/2 rounded bg-[#14532d]/10 md:left-1/2">
          <span className="cs-spine absolute inset-x-0 top-0 block origin-top rounded bg-gradient-to-b from-[#22c55e] to-[#15803d]" />
        </span>
        <div className="relative flex flex-col gap-10 md:gap-14">
          {stories.map((s, i) => (
            <Row key={s.org} s={s} i={i} />
          ))}
        </div>
      </div>
      <div className="mt-8 text-right">
        <Link href="/projects" className="text-sm font-semibold text-[#15803d] hover:underline">
          See all projects →
        </Link>
      </div>
    </div>
  );
}
