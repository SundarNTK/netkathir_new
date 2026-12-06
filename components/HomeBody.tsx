import Link from "next/link";
import Capabilities from "@/components/Capabilities";
import Live from "@/components/Live";
import { FlightJourney } from "@/components/Flight";
import HomeProducts from "@/components/HomeProducts";
import ClientStories from "@/components/ClientStories";
import { CLIENTS, SERVICE_GROUPS, TESTIMONIALS } from "@/lib/data";


const SERVICE_IMG = [
  "/images/hero/ai%26genAI.webp",
  "/images/hero/EnterpriseSoftware.webp",
  "/images/hero/Cloud%26DevOps.webp",
  "/images/hero/DigitalTransformation.webp",
  "/images/hero/Futuristic%20Digital%20Marketing%20Teamwork.webp",
];

const JOURNEY = [
  { k: "Discover", image: "/images/hero/DigitalTransformation.webp", t: "We map your workflow", d: "Sit with your team, find the slow, manual steps worth automating.", tags: ["Workshops", "Process maps"] },
  { k: "Design", image: "/images/hero/EnterpriseSoftware.webp", t: "Architecture & UX", d: "Clear screens and a system that fits how you already work.", tags: ["Next.js", "Figma"] },
  { k: "Build AI", image: "/images/hero/ai%26genAI.webp", t: "Agents, RAG & LLMs", d: "Chatbots, soil analysis and crop analysis wired into your own data, with LangGraph and n8n workflows.", tags: ["LLMs", "RAG", "LangGraph", "n8n", "Soil analysis", "Crop analysis"] },
  { k: "Deploy", image: "/images/hero/Cloud%26DevOps.webp", t: "Cloud & DevOps", d: "Secure releases on AWS, Azure and GCP, with Kubernetes, OKD and AWS IoT.", tags: ["AWS", "AWS IoT", "GCP", "Kubernetes", "OKD"] },
  { k: "Support", image: "/images/hero/Futuristic%20Digital%20Marketing%20Teamwork.webp", t: "Run it, improve it", d: "Monitoring and a team that stays after launch. ISO 27001.", tags: ["24/7", "ISO 27001"] },
];

/** Everything on the Home page below the hero. Shared by `/` and the professional-hero preview, so both always show the same content. */
export default function HomeBody() {
  const logos = CLIENTS;
  const ai = SERVICE_GROUPS[0];
  return (
    <>
      {/* ───────────── CLIENT LOGOS ───────────── */}
      <section className="pb-10 pt-4 md:pb-12 md:pt-3 overflow-hidden">
        <p className="mb-8 text-center font-mono text-xs uppercase tracking-[0.3em] text-ink/40">Trusted by teams across 8 countries</p>
        {/* py gives the hover lift and the card shadows room inside the fading mask */}
        <Live className="marquee-mask py-4">
          <div className="marquee-track items-center" style={{ animationDuration: "52s" }}>
            {[0, 1].map((half) => (
              <div key={half} className="flex shrink-0 items-center" aria-hidden={half === 1 || undefined}>
                {logos.map((c, i) => (
                  <div
                    key={`${c.name}-${i}`}
                    className="group mx-3 flex h-28 min-w-[11rem] shrink-0 items-center justify-center rounded-2xl border border-ink/5 bg-white px-6 shadow-[0_16px_40px_-18px_rgba(22,101,52,0.5)] transition-[translate,box-shadow] duration-500 hover:-translate-y-1.5 hover:shadow-[0_24px_48px_-18px_rgba(22,101,52,0.6)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.logo}
                      alt={half === 1 ? "" : c.name}
                      decoding="async"
                      loading="lazy"
                      className="h-[4.5rem] w-auto max-w-[15rem] object-contain transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </Live>
      </section>

      {/* ───────────── AI CAPABILITIES ───────────── */}
      <section className="py-10 md:py-12">
        <div className="mx-auto max-w-7xl px-6 grid lg:grid-cols-[0.9fr_1.1fr] gap-16">
          <div className="lg:sticky lg:top-32 self-start">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-ice mb-4">Artificial Intelligence</p>
            <h2 data-split className="font-display text-[clamp(2.4rem,5.5vw,5rem)] leading-[0.95]">
              AI that connects to real workflows
            </h2>
            <p data-reveal className="mt-8 text-muted max-w-md text-lg">
              {ai.blurb} From first prototype to production — secure, measurable and built around how your team already works.
            </p>
            <Link href="/services" data-magnetic className="btn btn-solid mt-10">
              See all services →
            </Link>
          </div>
          <ol data-stagger className="divide-y divide-ink/10 border-y border-ink/10">
            {ai.items.map((it, i) => (
              <li key={it}>
                <Link
                  href="/services"
                  className="group flex items-center gap-6 py-7 transition-all duration-500 hover:pl-4"
                >
                  <span className="font-mono text-xs text-ink/30 group-hover:text-glow transition-colors">0{i + 1}</span>
                  <span className="flex-1 font-display text-[clamp(1.3rem,2.4vw,2rem)] leading-tight text-ink/80 group-hover:text-ink transition-colors">
                    {it}
                  </span>
                  <span className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 text-ink/50 transition-all duration-500 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-violet group-hover:to-cyan group-hover:text-white group-hover:rotate-[-45deg]">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <FlightJourney kicker="How we deliver" title="From idea to AI, in flight" stops={JOURNEY} />

      <HomeProducts />

      {/* ───────────── SERVICE GROUPS ───────────── */}
      <section className="py-10 md:py-12 overflow-hidden">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#14532d]/10 bg-white px-4 py-1.5 text-sm font-semibold text-[#15803d] shadow-sm"><span className="h-1.5 w-1.5 rounded-full bg-[#eab308]" />Capabilities</p>
              <h2 data-split className="font-display text-[clamp(2.2rem,5vw,4.5rem)] leading-[1.02]">Built for what&apos;s next</h2>
            </div>
            <Link href="/services" className="btn">All services →</Link>
          </div>
          <Capabilities
            groups={SERVICE_GROUPS.map((g, i) => ({ ...g, image: SERVICE_IMG[i % 5] }))}
          />
        </div>
      </section>

      {/* ───────────── TESTIMONIALS ───────────── */}
      <section className="py-10 md:py-12">
        <div className="mx-auto max-w-7xl px-6">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#14532d]/10 bg-white px-4 py-1.5 text-sm font-semibold text-[#15803d] shadow-sm"><span className="h-1.5 w-1.5 rounded-full bg-[#eab308]" />Client stories</p>
          <h2 data-split className="mb-8 font-display text-[clamp(1.9rem,4.4vw,3.8rem)] leading-[1.05]">Built for them, proven in production</h2>
          <ClientStories
            stories={TESTIMONIALS.map((t) => {
              const c = CLIENTS.find((x) => x.name === t.client);
              return { org: t.org, title: t.title, place: t.place, metric: t.metric, text: t.text, who: t.who, logo: c?.logo, sector: c?.sector };
            })}
          />
        </div>
      </section>
    </>
  );
}
