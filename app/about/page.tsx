import PageHero from "@/components/PageHero";
import AboutArt from "@/components/AboutArt";
import Story from "@/components/Story";
import StatCards from "@/components/StatCards";
import ValueRows from "@/components/ValueRows";
import Ticker from "@/components/Ticker";
import Founder from "@/components/Founder";
import WorldMap from "@/components/WorldMap";
import { IMAGES, VALUES } from "@/lib/data";

export const metadata = { title: "About Us — Netkathir Technologies" };

export default function About() {
  return (
    <div className="relative isolate">
      <PageHero
        kicker="About Us"
        accent
        title="The People and Purpose Behind Netkathir"
        sub="Founded 2015 · Trusted by clients worldwide."
        image={IMAGES.heroes.about}
        room
        art={<AboutArt />}
      />

      <section className="py-10 md:py-14">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#14532d]/10 bg-white px-4 py-1.5 text-sm font-semibold text-[#15803d] shadow-sm"><span className="h-1.5 w-1.5 rounded-full bg-[#eab308]" />Who we are</p>
            <h2 data-split className="font-display text-[clamp(2.4rem,5vw,4.4rem)] leading-[1.02]">Founded 2015. AI-first today</h2>
            <p data-reveal className="mt-7 max-w-xl text-[clamp(1.08rem,1.5vw,1.3rem)] leading-relaxed text-ink/80">
              Netkathir was founded in 2015 to build custom ERP and CRM systems, AI automation and enterprise applications — and today we also run our own products, GoByt, Garage Bill and HRMS.
            </p>
            <p data-reveal className="mt-7 max-w-xl font-display text-[clamp(1.4rem,2.2vw,2rem)] font-semibold leading-snug text-[#14532d]">
              We connect AI to <span className="hl">real business workflows</span>, not demos.
            </p>
            <div data-reveal className="mt-9 flex flex-wrap gap-3">
              {["Custom ERP & CRM", "AI automation", "Soil analysis", "Crop analysis", "Enterprise applications", "GoByt", "Garage Bill", "HRMS"].map((t) => (
                <span key={t} className="rounded-full border border-[#14532d]/10 bg-white px-4 py-2 text-sm font-semibold text-[#14532d] shadow-sm transition-transform duration-300 hover:-translate-y-1">{t}</span>
              ))}
            </div>
          </div>
          <div data-reveal>
            <Story
              photos={[
                { src: "/images/contact/puducherry.jpg", year: "2015", cap: "Founded in Puducherry, India" },
                { src: "/images/contact/dubai.jpg", year: "2019", cap: "Incorporated, reaching the Gulf" },
                { src: IMAGES.heroes.about, year: "TODAY", cap: "50+ people, eight countries", pos: "70% 50%" },
              ]}
            />
          </div>
        </div>
      </section>

      <section className="px-3 py-10 sm:px-6 md:py-12">
        <div className="mx-auto max-w-7xl">
          <StatCards items={[["11", "+", "Years of excellence", "years"], ["50", "+", "Team members", "people"], ["8", "", "Countries", "countries"]]} />
        </div>
      </section>

      <section className="py-10 md:py-12">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
            <div>
              <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#14532d]/10 bg-white px-4 py-1.5 text-sm font-semibold text-ice shadow-[0_10px_30px_-14px_rgba(22,101,52,0.5)]">
                <span className="h-1.5 w-1.5 rounded-full bg-violet" /> Leadership &amp; Global Presence
              </p>
              <h2 data-split className="font-display text-[clamp(2rem,4.2vw,3.6rem)] leading-[0.98]">
                Led by vision. Delivering worldwide
              </h2>
            </div>
            <p data-reveal className="basis-full text-[0.98rem] leading-[1.9] text-muted xl:whitespace-nowrap">
              Headquartered in{" "}
              <span className="hq-pill relative inline-flex items-center gap-1.5 overflow-hidden rounded-full bg-gradient-to-r from-[#14532d] via-[#16a34a] to-[#ca8a04] py-0.5 pl-1 pr-3 align-middle font-semibold text-white shadow-[0_8px_18px_-8px_rgba(20,83,45,0.75)]">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-white/20">
                  <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.2" /></svg>
                </span>
                Puducherry, India
              </span>{" "}
              — building for clients across four continents. Point at a country to see its route from our HQ.
            </p>
          </div>

          <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(16rem,20rem)_minmax(0,1fr)]">
            <Founder />
            <div data-reveal className="relative flex flex-col overflow-hidden rounded-[1.6rem] border border-[#14532d]/10 bg-[linear-gradient(140deg,#ffffff_0%,#f3fbf6_55%,#fefce8_100%)] px-2 pb-2 pt-4 shadow-[0_30px_70px_-46px_rgba(20,83,45,0.6)] sm:px-4 sm:pt-5">
              <span aria-hidden className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(rgba(22,163,74,0.12)_1px,transparent_1.2px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_60%_50%,#000,transparent_75%)]" />
              <div className="relative min-h-0 flex-1">
                <WorldMap />
              </div>
            </div>
          </div>
        </div>
      </section>
      <Ticker items={VALUES.map((v) => v[0])} />
      <section className="py-10 md:py-12">
        <div className="mx-auto max-w-7xl px-6">
          <h2 data-split className="font-display text-[clamp(2.2rem,5vw,4.5rem)] leading-none mb-8">What we stand for</h2>
          <ValueRows rows={VALUES.map(([t, d], i) => ({ t, d, kind: (["idea", "team", "tech", "growth"] as const)[i % 4] }))} />
        </div>
      </section>

      <section className="py-10 md:py-12">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <div className="relative mx-auto mb-6 grid h-36 w-36 place-items-center">
            <span aria-hidden className="absolute h-36 w-36 rounded-full bg-white shadow-[0_10px_28px_-16px_rgba(20,83,45,0.45)]" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={IMAGES.iso} alt="ISO 27001 Certified" className="relative z-10 h-36 w-36 object-contain" />
          </div>
          <p className="font-mono text-xs text-muted mb-3">Established December 2015 · Incorporated May 2019</p>
          <p className="font-display text-3xl text-grad">ISO 27001 Certified</p>
        </div>
      </section>
    </div>
  );
}
