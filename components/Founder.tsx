import Image from "next/image";

/** Founder portrait. On desktop the frame fills the map's height; on mobile it keeps its own shape. */
export default function Founder() {
  return (
    <div className="relative h-full w-full" data-reveal>
      <div className="absolute left-1/2 top-1/2 h-[88%] w-[88%] -translate-x-1/2 -translate-y-1/2" aria-hidden>
        <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#166534,#22c55e,#eab308,#bef264,#166534)] opacity-50 blur-2xl animate-[spin_14s_linear_infinite]" />
        <div className="absolute inset-[8%] rounded-full bg-gradient-to-b from-white/80 to-white/10 backdrop-blur-sm" />
      </div>

      <div className="relative aspect-[4/5] h-full overflow-hidden rounded-[1.6rem] border border-white/80 bg-gradient-to-b from-white/60 via-white/30 to-[#ecfdf3] shadow-[0_24px_60px_-28px_rgba(22,101,52,0.55)] lg:absolute lg:inset-0 lg:aspect-auto">
        <div
          className="absolute inset-0 opacity-50"
          style={{ backgroundImage: "linear-gradient(rgba(22,101,52,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(22,101,52,0.07) 1px, transparent 1px)", backgroundSize: "34px 34px" }}
        />
        <Image
          src="/images/team/founder.webp"
          alt="Maraimani Chakkaravarthy, Founder & CEO of Netkathir Technologies"
          width={1000}
          height={1499}
          sizes="(min-width: 1024px) 20rem, 90vw"
          className="absolute left-1/2 top-[-46%] z-10 h-[188%] w-[188%] max-w-none -translate-x-1/2 object-cover object-[center_16%] drop-shadow-[0_18px_28px_rgba(30,20,100,0.28)]"
        />
        <div className="absolute inset-x-2.5 bottom-2.5 z-30 overflow-hidden rounded-xl border border-[#f3d98a] bg-gradient-to-br from-[#fff3c4] via-[#f5cf6b] to-[#c9922b] px-3 py-2 shadow-[0_14px_28px_-14px_rgba(160,110,20,0.75),inset_0_1px_0_rgba(255,255,255,0.7)] sm:inset-x-3 sm:bottom-3 sm:px-3.5">
          <span className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/60 to-transparent [animation:tag-shine_4.5s_ease-in-out_infinite]" />
          <div className="relative flex items-center justify-between gap-2">
            <p className="font-display text-[0.95rem] font-bold leading-tight text-[#3a2a05] sm:text-base">Maraimani Chakkaravarthy</p>
            <span className="shrink-0 rounded-full bg-[#14532d] px-2.5 py-1 font-display text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#fde68a] sm:text-[0.68rem]">Founder &amp; CEO</span>
          </div>
        </div>
      </div>
    </div>
  );
}
