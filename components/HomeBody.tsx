import Link from "next/link";
import Capabilities from "@/components/Capabilities";
import Live from "@/components/Live";
import { FlightJourney, FlyAnywhere } from "@/components/Flight";
import { Collage } from "@/components/Showcase";
import CtaBand from "@/components/CtaBand";
import { CLIENTS, IMAGES, SERVICE_GROUPS, TESTIMONIALS, cardImg } from "@/lib/data";
import { contactHref } from "@/lib/contactLink";

const SHOWCASE = [
  { href: "/services", label: "Services", image: cardImg(IMAGES.heroes.services), desc: "AI agents, ERP, cloud and automation built around your workflow." },
  { href: "/products", label: "Products", image: cardImg(IMAGES.heroes.products), desc: "GoByt, Garage Bill and HRMS — our own software, live with real teams." },
  { href: "/projects", label: "Projects", image: cardImg(IMAGES.heroes.projects), desc: "Selected client work across retail, health, education and more." },
  { href: "/about", label: "About", image: cardImg(IMAGES.heroes.about), desc: "Eleven years, 50+ people and a team across eight countries." },
];

const JOURNEY = [
  { k: "Discover", image: cardImg(IMAGES.heroes.about), t: "We map your workflow", d: "Sit with your team, find the slow, manual steps worth automating.", tags: ["Workshops", "Process maps"] },
  { k: "Design", image: cardImg(IMAGES.heroes.products), t: "Architecture & UX", d: "Clear screens and a system that fits how you already work.", tags: ["Next.js", "Figma"] },
  { k: "Build AI", image: cardImg(IMAGES.heroes.services), t: "Agents, RAG & LLMs", d: "Chatbots, soil analysis and crop analysis wired into your own data, with LangGraph and n8n workflows.", tags: ["LLMs", "RAG", "LangGraph", "n8n", "Soil analysis", "Crop analysis"] },
  { k: "Deploy", image: cardImg(IMAGES.heroes.projects), t: "Cloud & DevOps", d: "Secure releases on AWS, Azure and GCP, with Kubernetes, OKD and AWS IoT.", tags: ["AWS", "AWS IoT", "GCP", "Kubernetes", "OKD"] },
  { k: "Support", image: cardImg(IMAGES.heroes.contact), t: "Run it, improve it", d: "Monitoring and a team that stays after launch. ISO 27001.", tags: ["24/7", "ISO 27001"] },
];

const REACH = [
  { t: "ERP systems", d: "Procurement, inventory and production in one place." },
  { t: "CRM platforms", d: "Leads, customers and follow-ups, organised." },
  { t: "AI chatbots", d: "Assistants that answer from your own data." },
  { t: "AI agents", d: "Routine work that runs itself, with people in the loop." },
  { t: "RAG search", d: "Ask a question, get an answer from your documents." },
  { t: "Soil analysis", d: "Soil readings turned into usable insight." },
  { t: "Crop analysis", d: "Crop checks that run on your own data." },
  { t: "n8n workflows", d: "Your tools connected, the busywork automated." },
  { t: "LangGraph", d: "Multi-step AI agents built to be dependable." },
  { t: "GoByt", d: "City discovery and travel app, starting in Pondicherry." },
  { t: "Garage Bill", d: "Billing and customer records for workshops." },
  { t: "HRMS", d: "Attendance, leave and payroll in one platform." },
  { t: "AWS IoT", d: "Connected devices, like door access from a dashboard." },
  { t: "Cloud migration", d: "Move to AWS, Azure or GCP, shipped with CI/CD." },
];

// eight words per half (still wider than any screen): a shorter strip is a much smaller layer to paint and move than the old twelve-word one
const AI_WORDS = ["Generative AI", "AI Agents", "LangGraph", "n8n", "RAG", "Chatbots", "Soil analysis", "Crop analysis"];

/** Everything on the Home page below the hero. Shared by `/` and the professional-hero preview, so both always show the same content. */
export default function HomeBody() {
  const logos = CLIENTS;
  const ai = SERVICE_GROUPS[0];
  return (
    <>
      {/* ───────────── WORD BAND ───────────── */}
      <div className="bg-white pb-5 pt-10 text-center md:pt-12">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-ink/40">What we build with AI</p>
      </div>
      {/* no backdrop blur here: it sat over the live 3D canvas and was re-blurred on every frame of the scroll */}
      <Live as="section" className="marquee-mask py-6 overflow-hidden border-y border-ink/10 bg-white" aria-hidden>
        {/* two identical halves (each wider than any screen); ~90px/s reads as a calm glide instead of a judder */}
        <div className="marquee-track items-center" style={{ animationDuration: "57s" }}>
          {[0, 1].map((half) => (
            <div key={half} className="flex shrink-0 items-center">
              {AI_WORDS.map((w, i) => (
                <span key={i} className="flex items-center font-display text-[clamp(2.5rem,6vw,5rem)] leading-none whitespace-nowrap">
                  <span className={i % 2 ? "text-outline" : "text-ink/90"}>{w}</span>
                  <span className="mx-8 text-violet">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </Live>

      {/* ───────────── CLIENT LOGOS ───────────── */}
      <section className="py-10 md:py-12 overflow-hidden">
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

      {/* ───────────── 11 YEARS ───────────── */}
      <section className="py-10 md:py-14">
        <div className="mx-auto max-w-7xl px-6 grid md:grid-cols-2 gap-16 items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-ice mb-4">Why Netkathir</p>
            <h2 data-split className="font-display text-[clamp(2.4rem,6vw,5.5rem)] leading-[0.95]">
              Building software that ships
            </h2>
          </div>
          <div className="flex items-end gap-6">
            <span data-count="11" data-suffix="+" className="font-display text-[clamp(6rem,16vw,14rem)] leading-none text-grad">
              11+
            </span>
            <p className="pb-6 text-muted max-w-[14rem]">Years of shipping software — founded 2015, now AI-first.</p>
          </div>
        </div>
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

      {/* ───────────── SHOWCASE ───────────── */}
      <section className="py-10 md:py-12">
        <div className="mx-auto max-w-7xl px-6">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-glow mb-4">Explore</p>
          <h2 data-split className="font-display text-[clamp(2.2rem,5vw,4.5rem)] leading-none mb-8 md:mb-20">
            The work, in color
          </h2>
          <div data-stagger className="grid gap-5 pb-10 sm:grid-cols-2 lg:grid-cols-4">
            {SHOWCASE.map((s, i) => (
              <div key={s.href}>
                <Link href={s.href} data-rise={i % 2 ? "-1" : "1"} className="block">
                  <div data-tilt className="group relative h-[26rem] overflow-hidden rounded-[1.75rem] border border-[#14532d]/10 bg-[#0a2417] shadow-[0_30px_70px_-38px_rgba(20,83,45,0.7)]">
                    <div data-pimg className="absolute -inset-x-2 -inset-y-10">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={s.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#06190e]/95 via-[#06190e]/35 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-br from-[#22a559]/35 via-transparent to-[#eab308]/25 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1 font-mono text-[0.7rem] font-bold tracking-widest text-[#14532d]">0{i + 1}</span>
                    <span className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full bg-white/25 text-white opacity-0 backdrop-blur-xl transition-all duration-500 -translate-y-2 group-hover:translate-y-0 group-hover:opacity-100">↗</span>
                    <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                      <span className="mb-3 block h-[3px] w-10 origin-left rounded bg-gradient-to-r from-[#22c55e] to-[#eab308] transition-all duration-500 group-hover:w-24" />
                      <h3 className="font-display text-3xl leading-none">{s.label}</h3>
                      <p className="mt-2 text-sm leading-snug text-white/75">{s.desc}</p>
                      <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#fde68a]">Explore <span className="transition-transform duration-300 group-hover:translate-x-1.5">→</span></span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FlyAnywhere caption="What we automate" lead="We build" items={REACH} mark="Technology" />

      <Collage
        tag="Our product · GoByt"
        lines={["Discover", "more.", "Experience."]}
        text="A city discovery and travel app for places, activities, events and food — starting with Pondicherry. Designed, run and supported by Netkathir."
        cta="See GoByt"
        href="/products#gobyt"
        web="/images/gobyt/gobyt_web_1280.webp"
        shots={["/images/gobyt/explore-540.webp", "/images/gobyt/place-540.webp", "/images/gobyt/itinerary-540.webp"]}
        mark="/gobyt_logo_full_without_text-520.webp"
        links={[
          { label: "gobyt.in", href: "https://www.gobyt.in/", icon: "web" },
          { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.gobyt.app", icon: "play" },
        ]}
      />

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
            groups={SERVICE_GROUPS.map((g, i) => ({ ...g, image: cardImg([IMAGES.heroes.services, IMAGES.heroes.products, IMAGES.heroes.projects, IMAGES.heroes.about, IMAGES.heroes.contact][i % 5]) }))}
          />
        </div>
      </section>

      {/* ───────────── TESTIMONIALS ───────────── */}
      <section className="py-10 md:py-12">
        <div className="mx-auto max-w-7xl px-6">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#14532d]/10 bg-white px-4 py-1.5 text-sm font-semibold text-[#15803d] shadow-sm"><span className="h-1.5 w-1.5 rounded-full bg-[#eab308]" />Testimonials</p>
          <h2 data-split className="mb-8 font-display text-[clamp(2.2rem,5vw,4.5rem)] leading-[1.02]">Trusted by teams worldwide</h2>
          <div data-stagger className="grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <figure key={t.org} className={`relative flex min-h-[19rem] flex-col justify-between overflow-hidden rounded-[1.75rem] border p-8 ${i === 1 ? "border-transparent bg-gradient-to-br from-[#14532d] via-[#166534] to-[#15803d] text-white shadow-[0_34px_70px_-30px_rgba(20,83,45,0.8)]" : "border-[#14532d]/10 bg-white shadow-[0_24px_60px_-34px_rgba(20,83,45,0.4)]"}`}>
                <svg viewBox="0 0 48 48" className={`h-10 w-10 ${i === 1 ? "text-[#fde68a]" : "text-[#22a559]"}`} fill="currentColor" aria-hidden><path d="M10 28c0-8 4-14 12-16l1.5 3C19 17 17 20 17 23h6v13H10V28zm18 0c0-8 4-14 12-16l1.5 3C37 17 35 20 35 23h6v13H28V28z" /></svg>
                <blockquote className={`mt-5 text-[1.12rem] font-medium leading-relaxed ${i === 1 ? "text-white" : "text-ink"}`}>{t.text}</blockquote>
                <figcaption className="mt-8 flex items-center gap-3">
                  <span className={`grid h-10 w-10 place-items-center rounded-full font-display text-sm font-bold ${i === 1 ? "bg-[#fde68a] text-[#14532d]" : "bg-[#e7f5ec] text-[#14532d]"}`}>{t.who.trim().charAt(0)}</span>
                  <span className={`text-sm font-medium ${i === 1 ? "text-white/85" : "text-muted"}`}>{t.who}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── ISO ───────────── */}
      <section className="py-10 md:py-14">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <div className="relative mx-auto w-56 h-56 mb-6 flex items-center justify-center">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="absolute inset-0 rounded-full border border-violet/60"
                style={{ animation: `pulse-ring 3.6s ease-out ${i * 1.2}s infinite` }}
              />
            ))}
            <span aria-hidden className="absolute h-40 w-40 rounded-full bg-white shadow-[0_10px_28px_-16px_rgba(20,83,45,0.45)]" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={IMAGES.iso} alt="ISO 27001 Certified" className="relative z-10 w-40 h-40 object-contain" />
          </div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-ice mb-4">Security &amp; Trust</p>
          <h2 data-split className="font-display text-[clamp(2.2rem,5vw,4.5rem)] leading-none">
            Proven security with ISO 27001 certification
          </h2>
        </div>
      </section>

      {/* ───────────── CTA ───────────── */}
      <CtaBand href={contactHref({ message: "I'd like to start a project with Netkathir." })} />
    </>
  );
}
