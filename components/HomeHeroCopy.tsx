import Link from "next/link";
import type { ReactNode } from "react";

/**
 * The Home hero's left column (badge, title, subtitle, copy, buttons, trust list). Shared by `/` and the preview page so the text can never
 * drift apart; `mobileSlot` is what stands under the title on phones (the 3D robot's slot on Home, the artwork on the preview).
 */
export default function HomeHeroCopy({ mobileSlot }: { mobileSlot: ReactNode }) {
  return (
    <div className="max-w-[34rem]">
          <div
            className="nk-up inline-flex items-center gap-4 rounded-2xl border border-white bg-white/80 p-2 pr-6 shadow-[0_18px_50px_-20px_rgba(22,101,52,0.55)] backdrop-blur-xl mb-[clamp(0.9rem,3vh,2.25rem)]"
            style={{ animationDelay: "0.05s" }}
          >
            <span className="relative grid h-16 w-16 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-[#166534] via-[#16a34a] to-[#eab308] font-display text-[2.4rem] font-bold leading-none tracking-tighter text-white shadow-inner">
              <span className="absolute inset-0 bg-[linear-gradient(110deg,transparent_30%,rgba(255,255,255,0.45)_50%,transparent_70%)] bg-[length:250%_100%] animate-[btn-flow_3.5s_linear_infinite]" />
              <span className="relative">11</span>
            </span>
            <span className="flex flex-col">
              <span className="font-display text-lg font-semibold leading-tight tracking-tight text-ink">Years of engineering excellence</span>
              <span className="mt-0.5 flex items-center gap-2 text-sm text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-glow" />
                Since 2015 · ISO 27001 Certified
              </span>
            </span>
          </div>
          <h1 className="nk-up font-display text-[clamp(2.3rem,min(6.2vw,11vh),6.6rem)] leading-[0.92] text-grad" style={{ animationDelay: "0.12s" }}>
            AI-First Software Company
          </h1>
          {/* mobile: the robot stands in this gap, under the title and above the subtitle */}
          {mobileSlot}
          <h2 className="nk-up font-display text-[clamp(1.1rem,min(2.3vw,3.6vh),2.1rem)] leading-tight mt-6 text-ink/90 lg:mt-[clamp(0.7rem,2.2vh,1.6rem)]" style={{ animationDelay: "0.28s" }}>
            Intelligence engineered into every line
          </h2>
          <p className="nk-up mt-[clamp(0.5rem,1.8vh,1.4rem)] max-w-xl text-muted text-[clamp(0.9rem,2.1vh,1.1rem)]" style={{ animationDelay: "0.4s" }}>
            AI agents, GenAI and enterprise software that plug into real workflows — for healthcare, education, eCommerce, manufacturing, HR and agriculture.
          </p>
          <div className="nk-up mt-[clamp(0.9rem,3.6vh,2.6rem)] flex flex-wrap gap-4" style={{ animationDelay: "0.5s" }}>
            <Link href="/services" data-magnetic className="btn btn-solid">
              Explore Our Services →
            </Link>
            <Link href="/contact" data-magnetic className="btn bg-white/70 backdrop-blur-xl">
              Contact Us
            </Link>
          </div>
          <ul className="nk-up mt-[clamp(0.9rem,3.2vh,2.6rem)] flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium text-ink/70" style={{ animationDelay: "0.62s" }}>
            {["ISO 27001 Certified", "Clients in 8 countries", "50+ engineers"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <svg viewBox="0 0 20 20" className="h-4 w-4 text-glow" fill="currentColor" aria-hidden>
                  <path d="M10 1.8l2.3 1.5 2.7-.2 1.1 2.5 2.3 1.5-.6 2.6.6 2.6-2.3 1.5-1.1 2.5-2.7-.2L10 18.2l-2.3-1.5-2.7.2-1.1-2.5L1.6 12.9l.6-2.6-.6-2.6 2.3-1.5L5 3.7l2.7.2L10 1.8zm-1 11.2l4.6-4.6-1.1-1.1L9 10.8 7.5 9.3 6.4 10.4 9 13z" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
          </div>
  );
}
