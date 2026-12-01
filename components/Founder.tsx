import Image from "next/image";

/**
 * Founder portrait: the photo stands in an arched window with a deep green → teal backdrop, a spotlight behind the head,
 * a turning dashed halo and twinkling sparkles. A second arch outline pulses behind the first, a light sweep crosses the
 * glass now and then, and a small chip floats over the photo. The name plate sits below. Everything that moves is a
 * transform / opacity animation, so it stays cheap on every browser.
 */
export default function Founder() {
  return (
    <div className="founder group relative h-full w-full" data-reveal>
      {/* soft static glow + the travelling ring */}
      <div className="pointer-events-none absolute -inset-3 rounded-[2rem] bg-[radial-gradient(ellipse_at_50%_55%,rgba(34,197,94,0.26),rgba(234,179,8,0.14)_45%,transparent_72%)]" aria-hidden />
      <div className="founder-ring pointer-events-none absolute -inset-[3px] z-20 rounded-[1.85rem]" aria-hidden />

      <div className="relative flex h-full min-h-[30rem] flex-col overflow-hidden rounded-[1.75rem] border border-white bg-[linear-gradient(170deg,#ffffff_0%,#f0fbf4_55%,#fef9e7_100%)] p-3 shadow-[0_30px_70px_-36px_rgba(22,101,52,0.6)] lg:min-h-0">
        <div className="relative min-h-[22rem] flex-1">
          {/* second arch outline, pulsing behind the window */}
          <span aria-hidden className="founder-arch2 pointer-events-none absolute -inset-[7px] rounded-b-[1.4rem] rounded-t-[999px] border-2 border-[#16a34a]/25" />

          {/* arched window */}
          <div className="absolute inset-0 overflow-hidden rounded-b-[1.2rem] rounded-t-[999px] bg-[linear-gradient(172deg,#f0fdf6_0%,#c8f1d9_48%,#a7e5c3_78%,#fde9a6_130%)]">
            <span aria-hidden className="absolute inset-0 opacity-50 [background-image:radial-gradient(rgba(22,163,74,0.28)_1px,transparent_1.3px)] [background-size:16px_16px]" />
            {/* spotlight behind the head, and a warm glow low down */}
            <span aria-hidden className="absolute left-1/2 top-[2%] aspect-square w-[88%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.95),rgba(255,255,255,0.5)_40%,transparent_70%)]" />
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(to_top,rgba(250,204,21,0.3),transparent)]" />
            {/* turning dashed halo */}
            <span aria-hidden className="founder-halo absolute left-1/2 top-[8%] aspect-square w-[82%] rounded-full border-2 border-dashed border-[#16a34a]/35" />
            {/* sparkles */}
            {[
              ["12%", "30%", 0],
              ["84%", "22%", 1],
              ["88%", "58%", 2],
              ["8%", "62%", 3],
            ].map(([l, t, k]) => (
              <span key={String(k)} aria-hidden className="founder-spark absolute h-2 w-2 rounded-full bg-[#fde68a] shadow-[0_0_10px_#facc15]" style={{ left: l as string, top: t as string, animationDelay: `${(k as number) * 0.7}s` }} />
            ))}
            <Image
              src="/images/team/founder.webp"
              alt="Maraimani Chakkaravarthy, Founder & CEO of Netkathir Technologies"
              width={1000}
              height={1499}
              sizes="(min-width: 1024px) 20rem, 90vw"
              className="founder-photo absolute bottom-0 left-1/2 h-[118%] w-auto max-w-none -translate-x-1/2 object-cover object-top drop-shadow-[0_16px_24px_rgba(20,83,45,0.35)]"
            />
            {/* the photo melts into the plate below */}
            <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[12%] bg-gradient-to-t from-[#bdebd1]/45 to-transparent" />
            {/* light sweep across the glass */}
            <span aria-hidden className="founder-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/55 to-transparent" />
          </div>
        </div>

        {/* name plate */}
        <div className="relative mt-4 flex items-center justify-between gap-3 rounded-[1.1rem] bg-white px-4 py-3.5 shadow-[0_12px_28px_-18px_rgba(22,101,52,0.6)] ring-1 ring-[#14532d]/[0.07]">
          <span aria-hidden className="absolute inset-x-6 -top-px h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#eab308] to-transparent" />
          <div className="min-w-0">
            <p className="font-display text-[1.05rem] font-bold leading-tight text-[#0a2417]">Maraimani Chakkaravarthy</p>
          </div>
          <span className="relative shrink-0 overflow-hidden rounded-full bg-gradient-to-r from-[#14532d] to-[#16a34a] px-3 py-1.5 font-display text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#fde68a] shadow-[0_8px_16px_-8px_rgba(20,83,45,0.8)]">
            <span className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent [animation:tag-shine_4.5s_ease-in-out_infinite]" />
            <span className="relative">Founder &amp; CEO</span>
          </span>
        </div>
      </div>
    </div>
  );
}
