import { VALUES } from "@/lib/data";

/**
 * About hero art (landscape): the four values as glass cards in the corners around a centre emblem, with two facts on
 * the sides (ISO 27001, Puducherry HQ). Light pulses travel the links into the emblem, satellites orbit the ring, and
 * each card shines in turn. Pure CSS / SMIL (transform + opacity), server-rendered: nothing to load, nothing on the GPU canvas.
 */
const META = [
  // Innovation, Collaboration, Technology, Growth (the order of VALUES in lib/data.ts); `from` is where its link leaves the card (viewBox 100×80)
  { c: "#f59e0b", d: "M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z", pos: "left-0 top-0", from: [38, 10] },
  { c: "#0d9488", d: "M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20a6 6 0 0 1 12 0M14 20a6 6 0 0 1 8 0", pos: "right-0 top-[8%]", from: [62, 16] },
  { c: "#0284c7", d: "M8 7l-5 5 5 5m8-10 5 5-5 5M14 4l-4 16", pos: "bottom-[8%] left-0", from: [38, 66] },
  { c: "#16a34a", d: "M4 18l6-6 4 4 6-8M14 8h6v6", pos: "bottom-0 right-0", from: [62, 72] },
];

export default function AboutArt() {
  return (
    <div aria-hidden className="ab-art relative mx-auto aspect-square w-full max-w-[34rem] sm:aspect-[5/4]">
      <span className="ab-glow absolute inset-x-[8%] inset-y-[4%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(34,197,94,0.2),rgba(250,204,21,0.13)_55%,transparent)]" />

      {/* the orbit (a circle sized from the height), with a satellite in each value's colour */}
      <span className="absolute left-1/2 top-1/2 aspect-square h-[88%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#16a34a]/12" />
      <span className="ab-orbit absolute left-1/2 top-1/2 aspect-square h-[74%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#16a34a]/30">
        {[
          ["left-1/2 top-0", 0],
          ["right-0 top-1/2", 1],
          ["bottom-0 left-1/2", 2],
          ["left-0 top-1/2", 3],
        ].map(([pos, i]) => (
          <span key={String(i)} className={`absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ${pos}`} style={{ background: META[i as number].c, boxShadow: `0 0 0 4px ${META[i as number].c}2e, 0 0 14px ${META[i as number].c}` }} />
        ))}
      </span>

      {/* links: dashed lines that flow, with a light pulse travelling each one into the emblem */}
      <svg viewBox="0 0 100 80" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
        {META.map((m, i) => (
          <g key={i}>
            <line x1={m.from[0]} y1={m.from[1]} x2="50" y2="40" stroke={m.c} strokeOpacity="0.5" strokeWidth="0.4" strokeLinecap="round" className="ab-flow" style={{ animationDelay: `${i * -0.35}s` }} />
            <circle r="1.1" fill={m.c} opacity="0">
              <animateMotion dur="2.8s" begin={`${i * 0.7}s`} repeatCount="indefinite" path={`M${m.from[0]} ${m.from[1]} L50 40`} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.4 0 0.6 1" />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.8;1" dur="2.8s" begin={`${i * 0.7}s`} repeatCount="indefinite" />
            </circle>
          </g>
        ))}
      </svg>

      {/* centre: the emblem on a slowly turning gradient ring */}
      <div className="absolute left-1/2 top-1/2 grid aspect-square w-[26%] -translate-x-1/2 -translate-y-1/2 place-items-center">
        <span className="ab-ping absolute inset-0 rounded-full border border-[#22c55e]/50" />
        <span className="ab-ping absolute inset-0 rounded-full border border-[#eab308]/50" style={{ animationDelay: "1.4s" }} />
        <span className="ab-ring absolute -inset-[8%] rounded-full" />
        <span className="relative grid h-full w-full place-items-center rounded-full bg-white shadow-[0_24px_50px_-22px_rgba(20,83,45,0.7)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/brand/netkathir-emblem.webp" alt="" className="h-[68%] w-[68%] object-contain" />
        </span>
        <span className="absolute -bottom-[13%] left-1/2 -translate-x-1/2 overflow-hidden whitespace-nowrap rounded-full bg-gradient-to-r from-[#14532d] to-[#16a34a] px-3 py-1 font-mono text-[0.58rem] font-bold uppercase tracking-[0.22em] text-[#fde68a] shadow-[0_10px_20px_-10px_rgba(20,83,45,0.8)]">
          <span className="ab-shine pointer-events-none absolute inset-y-0 left-0 w-1/3" />
          <span className="relative">Est. 2015</span>
        </span>
      </div>

      {/* two facts on the sides, filling the space either side of the emblem */}
      <div className="lg-rise absolute left-[-3%] top-1/2 -translate-y-1/2 max-sm:hidden" style={{ ["--d" as string]: "0.9s" }}>
        <div className="ab-card flex items-center gap-2 rounded-full border border-white bg-white/95 py-1.5 pl-1.5 pr-3.5 shadow-[0_16px_32px_-18px_rgba(20,83,45,0.6)]" style={{ animationDelay: "-2.2s" }}>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white ring-1 ring-[#14532d]/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/brand/iso-27001-badge.webp" alt="" className="h-[85%] w-[85%] object-contain" />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-[0.8rem] font-semibold text-[#0a2417]">ISO 27001</span>
            <span className="block font-mono text-[0.5rem] font-bold uppercase tracking-[0.2em] text-[#16a34a]">Certified</span>
          </span>
        </div>
      </div>
      <div className="lg-rise absolute right-[-3%] top-1/2 -translate-y-1/2 max-sm:hidden" style={{ ["--d" as string]: "1.05s" }}>
        <div className="ab-card flex items-center gap-2 rounded-full border border-white bg-white/95 py-1.5 pl-1.5 pr-3.5 shadow-[0_16px_32px_-18px_rgba(20,83,45,0.6)]" style={{ animationDelay: "-4.1s" }}>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-[#14532d] to-[#22a559] text-white">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.4" /></svg>
          </span>
          <span className="leading-tight">
            <span className="block font-display text-[0.8rem] font-semibold text-[#0a2417]">Puducherry</span>
            <span className="block font-mono text-[0.5rem] font-bold uppercase tracking-[0.2em] text-[#ca8a04]">India · HQ</span>
          </span>
        </div>
      </div>

      {/* the four values */}
      {VALUES.map(([t, d], i) => (
        <div key={t} className={`lg-rise absolute w-[47%] sm:w-[38%] ${META[i].pos}`} style={{ ["--d" as string]: `${0.3 + i * 0.14}s` }}>
          <div className="ab-card group relative flex items-start gap-2 overflow-hidden rounded-2xl border border-white bg-white/95 p-2 sm:gap-2.5 sm:p-3 shadow-[0_20px_40px_-24px_rgba(20,83,45,0.6)]" style={{ animationDelay: `${i * -1.3}s`, ["--c" as string]: META[i].c }}>
            <span className="ab-accent absolute inset-x-0 top-0 h-[3px]" />
            <span className="ab-shine pointer-events-none absolute inset-y-0 left-0 w-1/3" style={{ animationDelay: `${1 + i * 1.5}s` }} />
            <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-xl text-white transition-transform duration-500 group-hover:-rotate-6 sm:h-9 sm:w-9" style={{ background: META[i].c }}>
              <svg viewBox="0 0 24 24" className="h-[1.1rem] w-[1.1rem]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={META[i].d} /></svg>
            </span>
            <span className="relative min-w-0">
              <span className="block font-display text-[0.84rem] font-semibold leading-tight text-[#0a2417] sm:text-[0.95rem]">{t}</span>
              <span className="mt-0.5 block text-[0.66rem] leading-snug text-[#0a2417]/55 max-sm:hidden">{d}</span>
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
