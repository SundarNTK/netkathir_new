import InView from "@/components/InView";
import type { Client } from "@/lib/data";

const TONES = [
  { card: "from-[#052e16] via-[#14532d] to-[#166534] text-white", glow: "#22c55e" },
  { card: "from-[#ecfccb] via-[#d9f99d] to-[#bef264] text-[#14532d]", glow: "#a3e635" },
  { card: "from-[#fef3c7] via-[#fde68a] to-[#facc15] text-[#3a2a05]", glow: "#facc15" },
];

/** Every selected project at once: a grid of cards that rise in one by one, then lift with a gold ring on hover. */
export default function ProjectDeck({ items, title }: { items: Client[]; title: string }) {
  const no = (i: number) => String(i + 1).padStart(2, "0");
  return (
    <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-3 md:mb-14 md:gap-6">
        <h2 data-split className="min-w-0 font-display text-[clamp(2.2rem,5vw,4.5rem)] leading-[1.02]">{title}</h2>
        <span className="mb-2 shrink-0 font-mono text-xs uppercase tracking-[0.25em] text-ink/50">
          <b className="text-base text-ink">{no(items.length - 1)}</b> projects
        </span>
      </div>

      <InView each className="grid gap-5 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
        {items.map((c, i) => {
          const tone = TONES[i % TONES.length];
          return (
            <article
              key={c.name}
              style={{ ["--i" as string]: i % 3, ["--glow" as string]: tone.glow }}
              className={`dk-card group relative flex flex-col overflow-hidden rounded-[1.75rem] bg-gradient-to-br p-2.5 md:rounded-[2rem] md:p-3 ${tone.card}`}
            >
              <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden rounded-[1.25rem] bg-white md:rounded-[1.5rem]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.logo} alt={c.name} loading="lazy" decoding="async" className="dk-img max-h-[62%] max-w-[78%] object-contain" />
              </div>
              <div className="flex flex-1 flex-col px-3 pb-3 pt-5 md:px-4">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-white/20 px-3 py-1 text-[0.64rem] font-semibold uppercase tracking-[0.16em] ring-1 ring-current/25">{c.sector}</span>
                  <span className="ml-auto font-mono text-[0.7rem] font-semibold opacity-55">
                    {no(i)} / {no(items.length - 1)}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-[1.55rem] leading-tight md:text-[1.75rem]">{c.name}</h3>
                <p className="mt-2 text-[0.88rem] leading-relaxed opacity-85 md:text-[0.95rem]">{c.note}</p>
              </div>
            </article>
          );
        })}
      </InView>
    </div>
  );
}
