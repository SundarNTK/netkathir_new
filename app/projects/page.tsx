import PageHero from "@/components/PageHero";
import { ProjectsArt } from "@/components/PageArts";
import { CommitStrip } from "@/components/PageStrips";
import { ClientReel, LetterWall } from "@/components/Showcase";
import Ticker from "@/components/Ticker";
import { CLIENTS } from "@/lib/data";

export const metadata = { title: "Projects — Netkathir Technologies" };

const TONES = [
  "from-[#052e16] via-[#14532d] to-[#166534] text-white",
  "from-[#ecfccb] via-[#d9f99d] to-[#bef264] text-[#14532d]",
  "from-[#fef3c7] via-[#fde68a] to-[#facc15] text-[#3a2a05]",
];


export default function Projects() {
  const spotlight = CLIENTS.slice(0, 6);
  return (
    <div className="relative isolate">
      <PageHero
        kicker="Projects"
        accent={2}
        title="Transforming Ideas into Intelligent Solutions"
        art={<ProjectsArt />}
      />
      <Ticker items={["Healthcare", "Education", "eCommerce", "Manufacturing", "HR", "Cybersecurity", "AWS IoT"]} />
      <CommitStrip from="Idea" to="Delivery" note="Selected client work, merged and delivered" />

      <section className="py-10">
        <div className="mx-auto max-w-7xl px-6">
          <h2 data-split className="mb-12 font-display text-[clamp(2.2rem,5vw,4.5rem)] leading-[1.02]">Selected work</h2>
          <div data-stagger className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {spotlight.map((c, i) => (
              <article key={c.name} data-tilt className={`glare relative flex flex-col overflow-hidden rounded-[2rem] bg-gradient-to-br p-3 shadow-[0_34px_70px_-36px_rgba(20,83,45,0.6)] ${TONES[i % TONES.length]}`}>
                <div className="relative flex h-44 items-center justify-center rounded-[1.5rem] bg-white px-8 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.45)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.logo} alt={c.name} loading="lazy" decoding="async" className="max-h-24 w-full object-contain" />
                  <span className="absolute right-4 top-3 font-mono text-xs font-semibold text-[#14532d]/45">0{i + 1}</span>
                </div>
                <div className="flex flex-1 flex-col px-4 pb-5 pt-6">
                  <h3 className="font-display text-[1.7rem] leading-tight">{c.name}</h3>
                  <p className="mb-5 mt-2 text-[0.93rem] leading-relaxed opacity-85">{c.note}</p>
                  <span className="mt-auto inline-flex w-fit rounded-full bg-white/20 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] ring-1 ring-current/25">{c.sector}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <LetterWall rows={["PLAN", "DESIGN", "BUILD", "CONNECT", "AUTOMATE", "INTEGRATE", "DELIVER", "SUPPORT", "SCALE", "SECURE", "MAINTAIN"]} title="50+ projects. One team" sub="From hospitals to marine to e-commerce — software that keeps running." />
      <ClientReel clients={CLIENTS} />
    </div>
  );
}
