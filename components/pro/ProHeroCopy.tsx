import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

/**
 * The preview hero's left column: the same words as the Home page (badge, title, subtitle, copy, buttons, trust list), set with more
 * life: a badge with a light running round its border, a headline whose lines rise out of a mask while the first one shimmers,
 * a subtitle that arrives word by word, a description that underlines each industry in turn, a button that pulses, and trust pills.
 * Everything is CSS (transform, opacity and a few small gradients); the entrance waits for the artwork's opening, see `.pc-*` in ui-extra.css.
 */
const d = (s: number) => ({ ["--d" as string]: `${s}s` }) as CSSProperties;
const SUB = "Intelligence engineered into every line".split(" ");
const TRUST = ["ISO 27001 Certified", "Clients in 8 countries", "50+ engineers"];
const DOMAINS = ["healthcare", "education", "eCommerce", "manufacturing", "HR", "agriculture"];

export default function ProHeroCopy({ mobileSlot }: { mobileSlot: ReactNode }) {
  return (
    <div className="pc relative max-w-[35rem]">
      <span aria-hidden className="pc-spine">
        <span className="pc-track">
          <i className="pc-run" />
        </span>
        {[4, 30, 63, 84].map((t, i) => (
          <i key={t} className="pc-n" style={{ top: `${t}%`, ["--i" as string]: i } as CSSProperties} />
        ))}
      </span>
      <div className="pc-r pc-pad mb-[clamp(0.9rem,3vh,2rem)]" style={d(0.05)}>
        <span aria-hidden className="pc-pad-edge" />
        <span className="pc-tile">
          <span aria-hidden className="pc-orbit">
            <i />
            <i />
          </span>
          <span aria-hidden className="pc-tile-gloss" />
          <span className="pc-tile-num">11</span>
        </span>
        <span className="flex flex-col">
          <span className="pc-pad-title font-display text-lg font-semibold leading-tight tracking-tight">Years of engineering excellence</span>
          <span className="mt-0.5 flex items-center gap-2 text-sm text-[#2f5d52]">
            <span className="pc-dot relative h-1.5 w-1.5 rounded-full bg-[#10b981]" />
            Since 2015 · ISO 27001 Certified
          </span>
        </span>
      </div>

      <div className="relative">
        <h1 className="pc-h font-display text-[clamp(2.3rem,min(6.2vw,11vh),6.6rem)] leading-[0.92]" aria-label="AI-First Software Company">
          <span aria-hidden className="pc-line block">
            <span className="pc-li pc-l1 block" style={d(0.18)}>
              AI-First
            </span>
          </span>
          {["Software", "Company"].map((l, i) => (
            <span key={l} aria-hidden className={`pc-line block pc-l${i + 2}`}>
              {l.split("").map((ch, k) => (
                <span key={k} className="pc-ch inline-block" style={{ ["--d" as string]: `${0.45 + i * 0.3}s`, ["--k" as string]: k } as CSSProperties}>
                  {ch}
                </span>
              ))}
            </span>
          ))}
        </h1>
        {[
          ["pc-spark-a", 0.9],
          ["pc-spark-b", 1.1],
          ["pc-spark-c", 1.3],
        ].map(([c, t]) => (
          <svg key={c as string} aria-hidden viewBox="0 0 24 24" className={`pc-spark ${c}`} style={{ ["--t" as string]: `${t}s` } as CSSProperties}>
            <path d="M12 1l2.2 8.8L23 12l-8.8 2.2L12 23l-2.2-8.8L1 12l8.8-2.2z" fill="currentColor" />
          </svg>
        ))}
      </div>
      <span aria-hidden className="pc-net" style={d(0.7)}>
        <i className="pc-nd" />
        <b className="pc-ln" />
        <i className="pc-nd" />
        <b className="pc-ln" />
        <i className="pc-nd" />
      </span>

      {mobileSlot}

      <h2 className="font-display text-[clamp(1.1rem,min(2.3vw,3.6vh),2.1rem)] leading-tight mt-5 text-ink/90 lg:mt-[clamp(0.6rem,1.8vh,1.3rem)]">
        <span aria-hidden className="pc-star">✦</span>{" "}
        {SUB.map((w, i) => (
          <span key={w + i} className="pc-r pc-w inline-block" style={{ ...d(0.55 + i * 0.07), ["--k" as string]: i } as CSSProperties}>
            {w}
            {i < SUB.length - 1 ? " " : ""}
          </span>
        ))}
      </h2>

      <p className="pc-r mt-[clamp(0.5rem,1.8vh,1.4rem)] max-w-xl text-muted text-[clamp(0.9rem,2.1vh,1.1rem)]" style={d(0.95)}>
        AI agents, GenAI and enterprise software that plug into real workflows — for{" "}
        {DOMAINS.map((m, i) => (
          <span key={m}>
            <mark className="pc-dom" style={{ ["--i" as string]: i } as CSSProperties}>
              {m}
            </mark>
            {i < DOMAINS.length - 2 ? ", " : i === DOMAINS.length - 2 ? " and " : "."}
          </span>
        ))}
      </p>

      <div className="pc-r mt-[clamp(0.9rem,3.6vh,2.6rem)] flex flex-wrap gap-4" style={d(1.1)}>
        <Link href="/services" data-magnetic className="btn btn-solid pc-cta">
          <span aria-hidden className="pc-pulse" />
          <span className="relative">Explore Our Services</span>
          <span aria-hidden className="pc-arrow relative">→</span>
        </Link>
        <Link href="/contact" data-magnetic className="btn pc-ghost">
          Contact Us
        </Link>
      </div>

      <ul className="mt-[clamp(0.9rem,3.2vh,2.4rem)] flex flex-wrap gap-2.5 text-sm font-medium text-ink/75">
        {TRUST.map((t, i) => (
          <li key={t} className="pc-r pc-trust" style={d(1.25 + i * 0.12)}>
            <svg viewBox="0 0 20 20" className="pc-check h-4 w-4 text-glow" fill="currentColor" aria-hidden style={{ ["--i" as string]: i } as CSSProperties}>
              <path d="M10 1.8l2.3 1.5 2.7-.2 1.1 2.5 2.3 1.5-.6 2.6.6 2.6-2.3 1.5-1.1 2.5-2.7-.2L10 18.2l-2.3-1.5-2.7.2-1.1-2.5L1.6 12.9l.6-2.6-.6-2.6 2.3-1.5L5 3.7l2.7.2L10 1.8zm-1 11.2l4.6-4.6-1.1-1.1L9 10.8 7.5 9.3 6.4 10.4 9 13z" />
            </svg>
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}
