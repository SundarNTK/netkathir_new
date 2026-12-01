import Image from "next/image";

/**
 * Founder portrait: the photo stands in an arched window over a green → gold backdrop, with a slowly turning dashed
 * halo behind the head; the name plate sits below the photo instead of over it. A thin gradient ring travels round
 * the frame. Everything that moves is a transform / opacity animation, so it stays cheap on every browser.
 */
export default function Founder() {
  return (
    <div className="founder group relative h-full w-full" data-reveal>
      {/* soft static glow + the travelling ring */}
      <div className="pointer-events-none absolute -inset-3 rounded-[2rem] bg-[radial-gradient(ellipse_at_50%_55%,rgba(34,197,94,0.26),rgba(234,179,8,0.16)_45%,transparent_72%)]" aria-hidden />
      <div className="founder-ring pointer-events-none absolute -inset-[3px] z-20 rounded-[1.85rem]" aria-hidden />

      <div className="relative flex h-full min-h-[30rem] flex-col overflow-hidden rounded-[1.75rem] border border-white bg-[linear-gradient(170deg,#ffffff_0%,#f0fbf4_55%,#fef9e7_100%)] p-3 shadow-[0_30px_70px_-36px_rgba(22,101,52,0.6)] lg:min-h-0">
        {/* arched window */}
        <div className="relative min-h-[22rem] flex-1 overflow-hidden rounded-b-[1.2rem] rounded-t-[999px] bg-[linear-gradient(165deg,#14532d_0%,#16a34a_45%,#eab308_100%)]">
          <span aria-hidden className="absolute inset-0 opacity-30 [background-image:radial-gradient(rgba(255,255,255,0.55)_1px,transparent_1.3px)] [background-size:16px_16px]" />
          {/* halo behind the head */}
          <span aria-hidden className="founder-halo absolute left-1/2 top-[8%] aspect-square w-[82%] rounded-full border-2 border-dashed border-white/35" />
          <span aria-hidden className="absolute left-1/2 top-[14%] aspect-square w-[64%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.45),transparent_70%)]" />
          {/* sparkles */}
          {[
            ["12%", "30%", 0],
            ["84%", "22%", 1],
            ["88%", "58%", 2],
          ].map(([l, t, k]) => (
            <span key={String(k)} aria-hidden className="founder-spark absolute h-2 w-2 rounded-full bg-[#fde68a] shadow-[0_0_10px_#facc15]" style={{ left: l as string, top: t as string, animationDelay: `${(k as number) * 0.8}s` }} />
          ))}
          <Image
            src="/images/team/founder.webp"
            alt="Maraimani Chakkaravarthy, Founder & CEO of Netkathir Technologies"
            width={1000}
            height={1499}
            sizes="(min-width: 1024px) 20rem, 90vw"
            className="founder-photo absolute bottom-0 left-1/2 h-[118%] w-auto max-w-none -translate-x-1/2 object-cover object-top drop-shadow-[0_18px_28px_rgba(10,40,20,0.35)]"
          />
          <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-[#0a2417]/35 to-transparent" />
        </div>

        {/* name plate */}
        <div className="relative mt-3 flex items-center justify-between gap-3 rounded-[1.1rem] bg-white px-4 py-3 shadow-[0_12px_28px_-18px_rgba(22,101,52,0.6)] ring-1 ring-[#14532d]/[0.07]">
          <div className="min-w-0">
            <p className="font-display text-[1.02rem] font-bold leading-tight text-[#0a2417]">Maraimani Chakkaravarthy</p>
          </div>
          <span className="relative shrink-0 overflow-hidden rounded-full bg-gradient-to-r from-[#14532d] to-[#16a34a] px-3 py-1.5 font-display text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#fde68a]">
            <span className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent [animation:tag-shine_4.5s_ease-in-out_infinite]" />
            <span className="relative">Founder &amp; CEO</span>
          </span>
        </div>
      </div>
    </div>
  );
}
