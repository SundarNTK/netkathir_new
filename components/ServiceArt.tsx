/**
 * Right-hand artwork for a service page header: a photo card for the service's discipline, with the service's own
 * deliverables floating around it and a slowly turning orbit. Transform + opacity only, server-rendered.
 */
const AREAS: { c: string; img: string; d: string }[] = [
  { c: "#16a34a", img: "/images/hero/ai%26genAI-800.webp", d: "M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4L12 3z" },
  { c: "#d97706", img: "/images/hero/EnterpriseSoftware-800.webp", d: "M8 7l-5 5 5 5m8-10 5 5-5 5M14 4l-4 16" },
  { c: "#0e7490", img: "/images/hero/Cloud%26DevOps-800.webp", d: "M7 18a4 4 0 0 1-.6-7.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9H7z" },
  { c: "#7c3aed", img: "/images/hero/DigitalTransformation-800.webp", d: "M4 18l6-6 4 4 6-8M14 8h6v6" },
  { c: "#e11d48", img: "/images/hero/Futuristic%20Digital%20Marketing%20Teamwork-800.webp", d: "M3 11v3l12 5V6L3 11zM15 8a4 4 0 0 1 0 8M7 14v5" },
];

const POS = [
  "xl:left-[-5%] xl:top-[8%]",
  "xl:right-[-4%] xl:top-[22%]",
  "xl:left-[-5%] xl:bottom-[8%]",
  "xl:right-[-4%] xl:bottom-[6%]",
];

export default function ServiceArt({ area, name, items, group }: { area: number; name: string; items: string[]; group: string }) {
  const a = AREAS[Math.max(0, Math.min(AREAS.length - 1, area))];
  return (
    <div aria-hidden className="pa-enter relative mx-auto w-full lg:mt-[4.5rem] xl:aspect-[5/3.9]">
      <span className="pa-sun absolute max-xl:hidden left-1/2 top-1/2 aspect-square w-[85%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(250,204,21,0.26),rgba(34,197,94,0.12)_65%,transparent)]" />
      <svg viewBox="0 0 200 200" className="sa-spin absolute max-xl:hidden left-1/2 top-1/2 w-[88%] -translate-x-1/2 -translate-y-1/2" fill="none">
        <circle cx="100" cy="100" r="96" stroke={a.c} strokeOpacity="0.28" strokeDasharray="2 7" strokeWidth="1.2" />
        <circle cx="100" cy="4" r="3.5" fill={a.c} />
        <circle cx="196" cy="100" r="2.5" fill="#facc15" />
      </svg>
      <div className="relative mx-auto w-[min(62%,15rem)] xl:absolute xl:left-1/2 xl:top-1/2 xl:w-[42%] xl:-translate-x-1/2 xl:-translate-y-1/2">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[1.6rem] border border-white bg-[#0a2417] shadow-[0_34px_60px_-26px_rgba(10,36,23,0.75)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={a.img} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-80" />
          <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,36,23,0.05)_15%,rgba(10,36,23,0.9))]" />
          <span className="absolute inset-x-0 top-0 h-1" style={{ background: a.c }} />
          <span className="absolute left-4 top-4 grid h-11 w-11 place-items-center rounded-xl text-white shadow-lg" style={{ background: a.c }}>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d={a.d} /></svg>
          </span>
          <span className="absolute inset-x-4 bottom-4 block">
            <span className="block font-mono text-[0.58rem] font-bold uppercase tracking-[0.2em] text-white/70">{group}</span>
            <span className="mt-1 block font-display text-[1.15rem] font-semibold leading-tight text-white">{name}</span>
          </span>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2.5 xl:contents">
      {items.slice(0, 4).map((t, i) => (
        <span
          key={t}
          className={`sa-chip relative xl:absolute ${POS[i]} flex min-w-0 items-center xl:w-[34%] gap-2 rounded-2xl border border-white bg-white/95 px-2.5 py-2.5 shadow-[0_18px_34px_-18px_rgba(10,36,23,0.55)]`}
          style={{ animationDelay: `${-i * 1.3}s` }}
        >
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg font-mono text-[0.6rem] font-bold text-white" style={{ background: a.c }}>0{i + 1}</span>
          <span className="text-[0.78rem] font-semibold leading-tight text-[#0a2417] xl:text-[0.72rem]">{t}</span>
        </span>
      ))}
      </div>
    </div>
  );
}
