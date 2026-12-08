import Link from "next/link";
import type { CSSProperties } from "react";
import { contactHref } from "@/lib/contactLink";

const vars = (v: Record<string, string | number>) => v as CSSProperties;

const Rocket = ({ className }: { className: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <g transform="rotate(45 12 12)">
      <path className="cs-flame" d="M9.7 17.4h4.6c0 2.2-1 3.9-2.3 5.1-1.3-1.2-2.3-2.9-2.3-5.1z" fill="#fbbf24" />
      <path d="M8 10.6 4.9 13.7c-.3.3-.4.7-.4 1.1l.3 3.4 3.9-2.2zM16 10.6l3.100 3.100c.3.3.4.7.4 1.1l-.3 3.4-3.9-2.2z" opacity="0.85" />
      <path d="M12 1.5c3.100 2.2 4.700 5.4 4.700 9.300 0 2-.4 3.8-1 5.200H8.3c-.6-1.400-1-3.200-1-5.200C7.3 6.9 8.9 3.700 12 1.5z" />
      <circle cx="12" cy="9.3" r="2.1" fill="var(--win, #fff)" />
    </g>
  </svg>
);

/** the name, with its letters lifting one after another */
const Wave = ({ text }: { text: string }) => (
  <span aria-label={text}>
    {text.split("").map((ch, i) => (
      <span key={i} aria-hidden className="cs-letter inline-block" style={vars({ "--i": i })}>
        {ch === " " ? " " : ch}
      </span>
    ))}
  </span>
);

const Dots = () => (
  <span aria-hidden className="inline-flex gap-0.5">
    {[0, 1, 2].map((i) => (
      <i key={i} className="cs-dot h-1 w-1 rounded-full bg-current" style={vars({ "--i": i })} />
    ))}
  </span>
);

/** a small animated pill for a product that is not out yet (Home and the products overview) */
export function ComingSoonChip({ name, href }: { name: string; href: string }) {
  return (
    <Link href={href} className="cs-chip relative inline-flex max-w-full overflow-hidden rounded-full p-[2px]">
      <span aria-hidden className="cs-spin absolute left-1/2 top-1/2" />
      <span className="relative inline-flex items-center gap-2.5 rounded-full bg-white py-1.5 pl-1.5 pr-4">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_30%_25%,#2f9e57,#0a3d24_75%)] text-white shadow-[0_0_0_3px_rgba(245,158,11,0.18)] [--win:#14532d]">
          <Rocket className="cs-rocket h-[1.15rem] w-[1.15rem]" />
        </span>
        <b className="font-display text-sm text-[#0a2417]">{name}</b>
        <span className="flex items-center gap-1.5 text-[0.62rem] font-bold uppercase tracking-widest text-[#a16207]">
          Coming soon <Dots />
        </span>
      </span>
    </Link>
  );
}

/** the full teaser: the name, what is happening, and a screen that is still being put together */
export default function ComingSoon({ name, line, text, id }: { name: string; line: string; text: string; id?: string }) {
  return (
    <section data-nolift id={id} className="relative scroll-mt-28 px-3 py-8 sm:px-6 md:py-12">
      <div className="cs relative mx-auto grid max-w-6xl items-center gap-6 overflow-hidden rounded-[2rem] px-5 py-8 sm:px-10 md:grid-cols-[1.1fr_0.9fr] md:py-10">
        <div className="relative min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.2em] text-[#a16207] shadow-sm">
            <Rocket className="cs-rocket h-4 w-4" /> Coming soon <Dots />
          </p>
          <h2 className="mt-4 font-display text-[clamp(3rem,9vw,6rem)] font-bold leading-none tracking-[-0.03em] text-[#0a2417]">
            <Wave text={name} />
          </h2>
          <p className="mt-2 font-display text-[clamp(1.1rem,2vw,1.6rem)] text-[#15803d]">{line}</p>
          <p className="mt-2 max-w-md text-[0.98rem] leading-relaxed text-[#0a2417]/65">{text}</p>
          <div className="mt-5 max-w-sm" aria-hidden>
            <span className="flex justify-between font-mono text-[0.62rem] font-bold uppercase tracking-[0.24em] text-[#14532d]/60">
              In the works <Dots />
            </span>
            <span className="relative mt-2 block h-2 overflow-hidden rounded-full bg-[#14532d]/10">
              <span className="cs-load absolute inset-y-0 left-0 w-2/5 rounded-full bg-[linear-gradient(90deg,transparent,#16a34a,#f59e0b)]" />
            </span>
          </div>
          <Link href={contactHref({ service: "Other", message: `Please notify me when ${name} is available.` })} className="btn btn-solid mt-6">
            Notify me →
          </Link>
        </div>

        {/* the app being put together */}
        <div aria-hidden className="relative mx-auto aspect-square w-full max-w-[19rem]">
          <span className="absolute inset-[4%] rounded-full border border-dashed border-[#16a34a]/30" />
          <span className="cs-orbit absolute inset-[4%]">
            <i className="absolute left-1/2 top-0 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-md bg-[#f59e0b]" />
            <i className="absolute bottom-0 left-1/2 h-3 w-3 -translate-x-1/2 translate-y-1/2 rounded-full bg-[#16a34a]" />
            <i className="absolute left-0 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#0ea5e9]" />
          </span>
          <div className="cs-phone absolute left-1/2 top-[11%] h-[78%] w-[47%] rounded-[1.6rem] bg-[#0a2417] p-1.5 shadow-[0_34px_50px_-26px_rgba(10,36,23,0.8)]">
            <div className="relative flex h-full flex-col gap-[6%] overflow-hidden rounded-[1.25rem] bg-white p-[10%]">
              <i className="cs-block h-[9%] w-3/5" style={vars({ "--i": 0 })} />
              <i className="cs-block h-[28%] w-full" style={vars({ "--i": 1 })} />
              <i className="cs-block h-[8%] w-full" style={vars({ "--i": 2 })} />
              <i className="cs-block h-[8%] w-4/5" style={vars({ "--i": 3 })} />
              <span className="mt-auto grid grid-cols-3 gap-[8%]">
                {[4, 5, 6].map((i) => (
                  <i key={i} className="cs-block aspect-square" style={vars({ "--i": i })} />
                ))}
              </span>
              <span className="cs-scan absolute inset-x-0 top-0 h-1/4" />
            </div>
          </div>
          <span className="cs-ask absolute right-[6%] top-[16%] grid h-14 w-14 place-items-center rounded-2xl bg-white font-display text-2xl font-bold text-[#f59e0b] shadow-[0_18px_30px_-14px_rgba(10,36,23,0.5)]">?</span>
          <span className="cs-ask cs-ask-b absolute bottom-[14%] left-[5%] grid h-12 w-12 place-items-center rounded-2xl bg-white text-[#16a34a] shadow-[0_18px_30px_-14px_rgba(10,36,23,0.5)]">
            <Rocket className="h-6 w-6" />
          </span>
        </div>
      </div>
    </section>
  );
}
