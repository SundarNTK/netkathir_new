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

/** the full teaser: a simple card with the name, what is happening, and a way to be told when it is out */
export default function ComingSoon({ name, line, text, id }: { name: string; line: string; text: string; id?: string }) {
  return (
    <section data-nolift id={id} className="relative scroll-mt-28 px-3 py-3 sm:px-6 md:py-6">
      <div className="mx-auto max-w-3xl rounded-3xl border border-[#14532d]/10 bg-white px-6 py-9 text-center shadow-[0_24px_50px_-34px_rgba(10,36,23,0.35)] sm:px-10 md:py-12">
        <p className="inline-flex items-center gap-2 rounded-full bg-[#fef3c7] px-3 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.2em] text-[#a16207]">
          <Rocket className="h-4 w-4" /> Coming soon
        </p>
        <h2 className="mt-4 font-display text-[clamp(2.4rem,7vw,4.2rem)] font-bold leading-none tracking-[-0.03em] text-[#0a2417]">{name}</h2>
        <p className="mt-3 font-display text-[clamp(1.05rem,2vw,1.45rem)] text-[#15803d]">{line}</p>
        <p className="mx-auto mt-2 max-w-md text-[0.98rem] leading-relaxed text-[#0a2417]/65">{text}</p>
        <Link href={contactHref({ service: "Other", message: `Please notify me when ${name} is available.` })} className="btn btn-solid mt-6">
          Notify me →
        </Link>
      </div>
    </section>
  );
}
