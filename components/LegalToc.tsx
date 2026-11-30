"use client";

import { useEffect, useRef, useState } from "react";

type Item = { id: string; title: string };

/**
 * "On this page" navigation for the legal pages.
 *  - desktop: a sticky list with a moving highlight
 *  - phones: a swipeable row of chips with a reading-progress bar
 * The active item follows the section that is currently under the reading line.
 */
export default function LegalToc({ items }: { items: Item[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const bar = useRef<HTMLSpanElement>(null);
  const chips = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    let raf = 0;
    const update = () => {
      raf = 0;
      // the last section whose top has passed the reading line (a third of the way down the screen)
      const line = window.innerHeight * 0.35;
      let cur = els[0]?.id ?? "";
      for (const el of els) if (el.getBoundingClientRect().top <= line) cur = el.id;
      setActive(cur);
      const first = els[0];
      const last = els[els.length - 1];
      if (first && last && bar.current) {
        const top = first.getBoundingClientRect().top + window.scrollY - line;
        const end = last.getBoundingClientRect().bottom + window.scrollY - window.innerHeight * 0.6;
        const p = Math.min(1, Math.max(0, (window.scrollY - top) / Math.max(1, end - top)));
        bar.current.style.transform = `scaleX(${p.toFixed(3)})`;
      }
      // timeline rail beside the cards (desktop): fills down to the section being read
      const rail = document.getElementById("lg-rail");
      if (rail && first && last) {
        const a = first.getBoundingClientRect().top + window.scrollY;
        const b = last.getBoundingClientRect().top + window.scrollY;
        const q = Math.min(1, Math.max(0, (window.scrollY + line - a) / Math.max(1, b - a + 80)));
        rail.style.setProperty("--lg-p", q.toFixed(3));
      }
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
  }, [items]);

  // keep the active chip in view on phones
  useEffect(() => {
    const row = chips.current;
    const chip = row?.querySelector<HTMLElement>(`[data-chip="${active}"]`);
    if (row && chip) row.scrollTo({ left: chip.offsetLeft - row.clientWidth / 2 + chip.clientWidth / 2, behavior: "smooth" });
  }, [active]);

  return (
    <>
      {/* phones / tablets */}
      <nav aria-label="On this page" className="lg:hidden">
        <div ref={chips} className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden">
          {items.map((it, i) => (
            <a
              key={it.id}
              href={`#${it.id}`}
              data-chip={it.id}
              aria-current={active === it.id ? "true" : undefined}
              className={`shrink-0 rounded-full border px-4 py-2 text-[0.8rem] font-semibold transition-all duration-300 ${
                active === it.id
                  ? "border-transparent bg-gradient-to-r from-[#14532d] to-[#22a559] text-white shadow-[0_10px_24px_-10px_rgba(20,83,45,0.7)]"
                  : "border-[#14532d]/10 bg-white text-[#14532d] active:scale-95"
              }`}
            >
              <span className="mr-1.5 font-mono text-[0.68rem] opacity-70">{String(i + 1).padStart(2, "0")}</span>
              {it.title}
            </a>
          ))}
        </div>
        <span className="relative mt-1 block h-[3px] overflow-hidden rounded bg-[#14532d]/10">
          <span className="absolute inset-0 origin-left bg-gradient-to-r from-[#22c55e] to-[#eab308]" style={{ transform: "scaleX(0)" }} ref={bar} />
        </span>
      </nav>

      {/* desktop */}
      <nav aria-label="On this page" className="hidden rounded-[1.5rem] border border-[#14532d]/10 bg-white/80 p-5 shadow-[0_24px_60px_-34px_rgba(20,83,45,0.45)] backdrop-blur-xl lg:block">
        <p className="mb-3 font-mono text-[0.7rem] uppercase tracking-[0.28em] text-[#15803d]">On this page</p>
        <ol className="relative space-y-0.5">
          {items.map((it, i) => (
            <li key={it.id}>
              <a
                href={`#${it.id}`}
                aria-current={active === it.id ? "true" : undefined}
                className={`group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all duration-300 ${
                  active === it.id ? "bg-[#ecfaf1] font-semibold text-[#14532d]" : "text-ink/65 hover:bg-[#f3faf5] hover:text-[#14532d]"
                }`}
              >
                <span
                  className={`font-mono text-[0.68rem] transition-colors ${active === it.id ? "text-[#16a34a]" : "text-ink/30 group-hover:text-[#16a34a]"}`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex-1">{it.title}</span>
                <span
                  aria-hidden
                  className={`h-1.5 rounded-full bg-gradient-to-r from-[#22c55e] to-[#eab308] transition-all duration-300 ${active === it.id ? "w-5 opacity-100" : "w-0 opacity-0"}`}
                />
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
