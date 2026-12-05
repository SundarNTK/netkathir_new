import Image from "next/image";

/**
 * Founder portrait: a clean, still card. The cut-out photo stands on a quiet neutral-to-sage backdrop with a name plate
 * below. No motion, so it reads as a professional profile rather than a decoration.
 */
export default function Founder() {
  return (
    <div className="relative h-full w-full" data-reveal>
      <div className="relative flex h-full min-h-[30rem] flex-col overflow-hidden rounded-[1.75rem] border border-[#0a2417]/10 bg-white p-3 shadow-[0_24px_50px_-34px_rgba(10,36,23,0.45)] lg:min-h-0">
        <div className="relative min-h-[22rem] flex-1 overflow-hidden rounded-[1.25rem] bg-[linear-gradient(180deg,#f4f7f5_0%,#e6eee9_100%)]">
          <Image
            src="/images/team/founder.webp"
            alt="Maraimani Chakkaravarthy, Founder & CEO of Netkathir Technologies"
            width={1000}
            height={1499}
            sizes="(min-width: 1024px) 20rem, 90vw"
            className="absolute bottom-0 left-1/2 h-[112%] w-auto max-w-none -translate-x-1/2 object-cover object-top"
          />
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 px-2 pb-1 pt-2">
          <p className="font-display text-[1.1rem] font-semibold leading-tight text-[#0a2417]">Maraimani Chakkaravarthy</p>
          <span className="shrink-0 rounded-full bg-[#15803d]/10 px-3 py-1.5 text-[0.68rem] font-bold uppercase tracking-wider text-[#15803d]">Founder &amp; CEO</span>
        </div>
      </div>
    </div>
  );
}
