import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import IntroLauncher from "../IntroLauncher";

/**
 * The Home hero's left column, kept simple: badge-free title, subtitle, copy, buttons and trust list. The only motion is one gentle
 * fade-up on arrival (`.pc-r`, held until the artwork's opening); nothing loops, glows or shimmers.
 */
const d = (s: number) => ({ ["--d" as string]: `${s}s` }) as CSSProperties;
const SUB = "Intelligence engineered into every line";
const TITLE = ["Experience", "Next-Generation", "Management Software", "& AI Solutions"];
const TRUST = ["ISO 27001 Certified", "Clients in 8 countries", "50+ engineers"];
const DOMAINS = ["healthcare", "education", "eCommerce", "manufacturing", "HR", "agriculture"];

export default function ProHeroCopy({ mobileSlot }: { mobileSlot: ReactNode }) {
  return (
    <div className="pc pc-simple relative max-w-[35rem]">
      <h1 className="pc-r mt-4 font-display text-[clamp(1.85rem,min(3.55vw,6.6vh),3.4rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-[#0a2417] lg:mt-0" aria-label={TITLE.join(" ")} style={d(0.1)}>
        {TITLE.map((l, i) => (
          <span key={l} aria-hidden className={`block ${i === TITLE.length - 1 ? "text-[#15803d]" : ""}`}>
            {l}
          </span>
        ))}
      </h1>

      {mobileSlot}

      <h2 className="pc-r font-display text-[clamp(1.1rem,min(2.3vw,3.6vh),2.1rem)] leading-tight mt-5 text-ink/90 lg:mt-[clamp(0.9rem,2.4vh,1.6rem)]" style={d(0.2)}>
        {SUB}
      </h2>

      <p className="pc-r mt-[clamp(0.5rem,1.8vh,1.4rem)] max-w-xl text-muted text-[clamp(0.9rem,2.1vh,1.1rem)]" style={d(0.3)}>
        AI agents, GenAI and enterprise software that plug into real workflows — for{" "}
        {DOMAINS.map((m, i) => (
          <span key={m}>
            <strong className="font-semibold text-ink/85">{m}</strong>
            {i < DOMAINS.length - 2 ? ", " : i === DOMAINS.length - 2 ? " and " : "."}
          </span>
        ))}
      </p>

      <div className="pc-r mt-[clamp(0.9rem,3.6vh,2.6rem)] flex flex-wrap gap-4" style={d(0.4)}>
        <Link href="/services" className="btn btn-solid pc-cta">
          <span className="relative">Explore Our Services</span>
          <span aria-hidden className="relative">→</span>
        </Link>
        <Link href="/contact" className="btn pc-ghost">
          Contact Us
        </Link>
      </div>

      <ul className="mt-[clamp(0.9rem,3.2vh,2.4rem)] flex flex-wrap gap-2.5 text-sm font-medium text-ink/75">
        {TRUST.map((t, i) => (
          <li key={t} className="pc-r pc-trust" style={d(0.5 + i * 0.08)}>
            <svg viewBox="0 0 20 20" className="h-4 w-4 text-glow" fill="currentColor" aria-hidden>
              <path d="M10 1.8l2.3 1.5 2.7-.2 1.1 2.5 2.3 1.5-.6 2.6.6 2.6-2.3 1.5-1.1 2.5-2.7-.2L10 18.2l-2.3-1.5-2.7.2-1.1-2.5L1.6 12.9l.6-2.6-.6-2.6 2.3-1.5L5 3.7l2.7.2L10 1.8zm-1 11.2l4.6-4.6-1.1-1.1L9 10.8 7.5 9.3 6.4 10.4 9 13z" />
            </svg>
            {t}
          </li>
        ))}
      </ul>

      <IntroLauncher className="mt-3" />
    </div>
  );
}
