import Image from "next/image";
import InView from "@/components/InView";

/**
 * Founder portrait in an executive frame: deep green panel, gold rim, a warm spotlight behind the cut-out photo and an
 * engraved-style name plate. The entrance plays once (InView), then only a slow gold sheen remains on hover.
 */
export default function Founder() {
  return (
    <InView className="fd relative h-full w-full">
      <div className="fd-rim relative h-full rounded-[1.85rem] p-px">
        <div className="relative h-full min-h-[32rem] overflow-hidden rounded-[calc(1.85rem-1px)] bg-[radial-gradient(120%_80%_at_50%_0%,#14532d_0%,#0a2e1b_48%,#04150c_100%)] text-white lg:min-h-[30rem]">
          <span aria-hidden className="fd-spot" />
          <span aria-hidden className="fd-arc" />
          <span aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.18] [background-image:radial-gradient(rgba(250,204,21,0.5)_0.8px,transparent_1px)] [background-size:16px_16px] [mask-image:linear-gradient(180deg,#000,transparent_60%)]" />

          <Image
            src="/images/team/founder.webp"
            alt="Maraimani Chakkaravarthy, Founder & CEO of Netkathir Technologies"
            width={1000}
            height={1499}
            sizes="(min-width: 1024px) 20rem, 90vw"
            className="fd-photo absolute bottom-[3.25rem] left-1/2 h-[90%] w-auto max-w-[min(100%,22rem)] object-cover object-top sm:max-w-[min(100%,28rem)]"
          />
          <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-[linear-gradient(to_top,#04150c_0%,#04150c_52%,rgba(4,21,12,0.82)_70%,transparent_100%)]" />

          <div className="absolute inset-x-0 top-0 flex items-center justify-between px-5 pt-5">
            <span className="fd-tag inline-flex items-center gap-2 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.28em] text-[#fde68a]/85">
              <span className="h-px w-5 bg-[#facc15]/70" /> Leadership
            </span>
            <span className="fd-tag font-mono text-[0.62rem] font-semibold tracking-[0.2em] text-white/45">EST. 2015</span>
          </div>

          <div className="fd-plate absolute inset-x-0 bottom-0 px-5 pb-5 [text-shadow:0_1px_10px_rgba(4,21,12,0.9)]">
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.24em] text-[#fde047] lg:tracking-[0.16em]">Founder &amp; Chief Executive Officer</p>
            <p className="mt-2 font-display text-[1.6rem] font-semibold leading-[1.08] tracking-tight text-white">Maraimani Chakkaravarthy</p>
            <span aria-hidden className="fd-line mt-3.5 block h-px bg-gradient-to-r from-[#facc15] via-[#facc15]/40 to-transparent" />
            <p className="mt-3 text-[0.86rem] leading-relaxed text-white/85">Leading Netkathir from Puducherry to clients across four continents.</p>
          </div>
        </div>
      </div>
    </InView>
  );
}
