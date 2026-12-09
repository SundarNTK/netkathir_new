import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHero from "@/components/PageHero";
import ServiceArt from "@/components/ServiceArt";
import { SERVICE_GROUPS } from "@/lib/data";
import { SERVICE_DETAILS, serviceBySlug, servicePath } from "@/lib/serviceDetails";
import { areaSlug } from "@/lib/areaSlug";
import { contactHref } from "@/lib/contactLink";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return SERVICE_DETAILS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = serviceBySlug(slug);
  if (!s) return {};
  return { title: `${s.title} | Netkathir Technologies`, description: s.summary, alternates: { canonical: `/services/${s.slug}` } };
}

const card = "rounded-[1.5rem] border border-[#14532d]/10 bg-white shadow-[0_24px_60px_-40px_rgba(20,83,45,0.55)]";

function Heading({ kicker, children }: { kicker: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <p className="mb-3 flex items-center gap-3 font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[#15803d]">
        <span aria-hidden className="h-px w-10 bg-gradient-to-r from-[#16a34a] to-[#84b43a]" />
        {kicker}
      </p>
      <h2 data-reveal className="font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-[#0a2417]">{children}</h2>
    </div>
  );
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const s = serviceBySlug(slug);
  if (!s) notFound();
  const group = SERVICE_GROUPS.find((g) => g.items.includes(s.name));
  const benefitPoints = s.businessBenefits
    .split(/(?<=[.!?])\s+/)
    .flatMap((t) => (t.length > 190 && t.includes(", and ") ? [t.slice(0, t.indexOf(", and ")) + ".", "It also means " + t.slice(t.indexOf(", and ") + 6)] : [t]))
    .filter(Boolean);
  const related = (group?.items ?? []).filter((n) => n !== s.name);
  const ld = [
    { "@context": "https://schema.org", "@type": "Service", name: s.title, description: s.summary, provider: { "@type": "Organization", name: "Netkathir Technologies" }, ...(group ? { serviceType: group.name } : {}) },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: s.faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
    },
  ];

  return (
    <div className="relative isolate">
      {ld.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />
      ))}

      <PageHero
        kicker={group?.name ?? "Services"}
        accent
        title={s.title}
        sub={s.summary}
        art={<ServiceArt area={Math.max(0, SERVICE_GROUPS.findIndex((g) => g === group))} name={s.title} group={group?.name ?? "Services"} items={s.features.map((f) => f.title)} />}
      />

      <div className="mx-auto max-w-7xl px-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-[#3f5a4a]">
          <Link href="/services" className="font-semibold text-[#15803d] hover:underline">Services</Link>
          {group && (
            <>
              <span aria-hidden>/</span>
              <Link href={`/services#${areaSlug(group.name)}`} className="hover:underline">{group.name}</Link>
            </>
          )}
          <span aria-hidden>/</span>
          <span className="text-[#0a2417]">{s.title}</span>
        </nav>
      </div>

      {/* at a glance */}
      <section className="pt-4 md:pt-6">
        <div className="mx-auto max-w-7xl px-6">
          <dl data-reveal className="grid grid-cols-2 gap-px overflow-hidden rounded-[1.4rem] border border-[#14532d]/10 bg-[#14532d]/10 shadow-[0_24px_60px_-44px_rgba(20,83,45,0.6)] md:grid-cols-4">
            {[
              [String(s.features.length), "Core deliverables"],
              [String(s.useCases.length), "Proven use cases"],
              [String(s.techStack.length), "Technologies"],
              [String(s.industries.length), "Industries served"],
            ].map(([n, l]) => (
              <div key={l} className="bg-white px-5 py-5 text-center md:py-6">
                <dd className="font-display text-3xl font-semibold tracking-tight text-[#15803d] md:text-4xl">{n}</dd>
                <dt className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#5b7566]">{l}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* overview */}
      <section className="py-6 md:py-9">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          <div data-reveal>
            <Heading kicker="Overview">Built around your business, not a template</Heading>
            <p className="max-w-2xl text-[1.08rem] leading-relaxed text-[#2f4a3b]">{s.description}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {s.tags.map((t) => (
                <span key={t} className="rounded-full border border-[#14532d]/10 bg-[#f1f8f3] px-3 py-1 text-xs font-semibold text-[#14532d]">{t}</span>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href={contactHref({ service: s.name })} data-magnetic className="btn btn-solid">
                Discuss this service <span aria-hidden>→</span>
              </Link>
              <Link href="/services" className="text-sm font-semibold text-[#15803d] underline-offset-4 hover:underline">All services</Link>
            </div>
          </div>
          <div data-reveal data-delay="0.1" className="relative self-start overflow-hidden rounded-[1.8rem] border border-[#14532d]/10 bg-[linear-gradient(155deg,#ffffff,#eef8f1)] p-7 shadow-[0_30px_70px_-46px_rgba(20,83,45,0.6)] md:p-9">
            <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(34,165,89,0.22),transparent_70%)]" />
            <span aria-hidden className="absolute inset-y-6 left-0 w-1 rounded-r-full bg-gradient-to-b from-[#16a34a] to-[#facc15]" />
            <p className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#15803d]">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-[#dcfce7] text-[0.8rem]">?</span>
              What is it?
            </p>
            <p className="relative mt-4 text-[1.04rem] leading-relaxed text-[#2f4a3b]">{s.whatIsIt}</p>
          </div>
        </div>
      </section>

      {/* what we deliver */}
      <section className="py-6 md:py-9">
        <div className="mx-auto max-w-7xl px-6">
          <Heading kicker="What we deliver">Everything you need, from first call to go-live</Heading>
          <div className="grid gap-5 sm:grid-cols-2">
            {s.features.map((f, i) => (
              <article
                key={f.title}
                data-reveal
                data-delay={String((i % 2) * 0.08)}
                className="group relative overflow-hidden rounded-[1.6rem] border border-[#14532d]/10 bg-white p-6 shadow-[0_24px_60px_-42px_rgba(20,83,45,0.55)] transition duration-300 hover:-translate-y-1 hover:border-[#16a34a]/40 hover:shadow-[0_34px_70px_-40px_rgba(20,83,45,0.7)] md:p-8"
              >
                <span aria-hidden className="pointer-events-none absolute -right-2 -top-6 select-none font-display text-[7rem] font-bold leading-none text-[#14532d]/[0.05] transition-colors duration-300 group-hover:text-[#16a34a]/[0.12]">0{i + 1}</span>
                <span aria-hidden className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-[#16a34a] to-[#facc15] transition-transform duration-500 group-hover:scale-x-100" />
                <span className="relative grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#14532d] to-[#22a559] text-white shadow-[0_10px_24px_-10px_rgba(20,83,45,0.8)]">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m5 12 5 5 9-10" /></svg>
                </span>
                <h3 className="relative mt-5 font-display text-xl font-semibold text-[#0a2417]">{f.title}</h3>
                <p className="relative mt-2 leading-relaxed text-[#3f5a4a]">{f.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* benefits */}
      <section className="py-6 md:py-9">
        <div className="mx-auto max-w-7xl px-6">
          <div data-reveal className="relative overflow-hidden rounded-[2rem] border border-[#14532d]/10 bg-[linear-gradient(120deg,#ffffff_0%,#f3faf5_55%,#fdf8e4_100%)] p-8 shadow-[0_34px_80px_-50px_rgba(20,83,45,0.6)] md:p-12">
            <span aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(34,165,89,0.16),transparent_70%)]" />
            <span aria-hidden className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(250,204,21,0.2),transparent_70%)]" />
            <div className="relative grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
              <div>
                <p className="mb-3 flex items-center gap-3 font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[#15803d]">
                  <span aria-hidden className="h-px w-10 bg-gradient-to-r from-[#16a34a] to-[#84b43a]" />
                  Business benefits
                </p>
                <h2 className="font-display text-[clamp(1.8rem,3.2vw,2.7rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-[#0a2417]">
                  Why it <span className="text-grad">pays off</span>
                </h2>
                <p className="mt-4 max-w-sm leading-relaxed text-[#3f5a4a]">The outcomes teams usually see once this is live and running in the business.</p>
                <Link href={contactHref({ service: s.name })} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#15803d] underline-offset-4 hover:underline">
                  Talk through your goals <span aria-hidden>→</span>
                </Link>
              </div>
              <ul className="space-y-4">
                {benefitPoints.map((t, i) => (
                  <li key={i} data-reveal data-delay={String(i * 0.1)} className="flex gap-4 rounded-2xl border border-[#14532d]/10 bg-white/80 p-4 backdrop-blur-sm md:p-5">
                    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#16a34a] to-[#22a559] text-white">
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m5 12 5 5 9-10" /></svg>
                    </span>
                    <p className={`leading-relaxed text-[#1f3a2c] ${i === 0 ? "text-[1.08rem] font-medium" : "text-[1rem]"}`}>{t}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* use cases */}
      <section className="py-6 md:py-9">
        <div className="mx-auto max-w-7xl px-6">
          <Heading kicker="Example use cases">Where it makes a difference</Heading>
          <div className="grid gap-5 md:grid-cols-3">
            {s.useCases.map((u, i) => (
              <article
                key={u.title}
                data-reveal
                data-delay={String(i * 0.08)}
                className="group relative overflow-hidden rounded-[1.6rem] border border-[#14532d]/10 bg-[linear-gradient(180deg,#ffffff,#f6fbf7)] p-6 shadow-[0_24px_60px_-42px_rgba(20,83,45,0.55)] transition duration-300 hover:-translate-y-1 hover:border-[#16a34a]/40 md:p-7"
              >
                <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#16a34a] via-[#84b43a] to-[#facc15]" />
                <p className="font-mono text-xs font-bold tracking-[0.2em] text-[#16a34a]">USE CASE 0{i + 1}</p>
                <h3 className="mt-3 font-display text-xl font-semibold text-[#0a2417]">{u.title}</h3>
                <p className="mt-3 leading-relaxed text-[#3f5a4a]">{u.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* tech + industries */}
      <section className="py-6 md:py-9">
        <div className="mx-auto grid max-w-7xl gap-5 px-6 md:grid-cols-2">
          <div data-reveal className={`${card} p-6 md:p-8`}>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#15803d]">Tech stack and tools</p>
            <h3 className="mt-2 font-display text-xl font-semibold text-[#0a2417]">Built with technologies we trust</h3>
            <ul className="mt-5 flex flex-wrap gap-2">
              {s.techStack.map((t) => (
                <li key={t} className="inline-flex items-center gap-2 rounded-full border border-[#14532d]/10 bg-[#f1f8f3] px-3.5 py-1.5 text-sm font-semibold text-[#14532d] transition hover:-translate-y-0.5 hover:bg-[#dcfce7]">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#16a34a]" />{t}
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal data-delay="0.08" className={`${card} p-6 md:p-8`}>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#15803d]">Industries</p>
            <h3 className="mt-2 font-display text-xl font-semibold text-[#0a2417]">Where we apply it</h3>
            <ul className="mt-5 flex flex-wrap gap-2">
              {s.industries.map((t) => (
                <li key={t} className="inline-flex items-center gap-2 rounded-full border border-[#ca8a04]/25 bg-[#fefce8] px-3.5 py-1.5 text-sm font-semibold text-[#713f12] transition hover:-translate-y-0.5 hover:bg-[#fef9c3]">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#eab308]" />{t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* faq */}
      <section className="py-10 md:py-14">
        <div className="mx-auto max-w-4xl px-6">
          <Heading kicker="FAQ">Questions we are often asked</Heading>
          <div className="space-y-3">
            {s.faqs.map((f) => (
              <details key={f.question} data-reveal className={`${card} group p-5 open:shadow-[0_30px_70px_-40px_rgba(20,83,45,0.7)] md:p-6`}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-semibold text-[#0a2417] [&::-webkit-details-marker]:hidden">
                  {f.question}
                  <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#dcfce7] text-[#15803d] transition-transform duration-300 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 leading-relaxed text-[#3f5a4a]">{f.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* related + cta */}
      <section className="pb-12 pt-4 md:pb-16 md:pt-6">
        <div className="mx-auto max-w-7xl px-6">
          {related.length > 0 && (
            <div className="mb-10">
              <p className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#15803d]">More in {group?.name}</p>
              <ul className="flex flex-wrap gap-2.5">
                {related.map((n) => (
                  <li key={n}>
                    <Link href={servicePath(n)} className="inline-flex rounded-full border border-[#14532d]/10 bg-white px-4 py-2 text-sm font-semibold text-[#14532d] shadow-sm transition hover:-translate-y-0.5 hover:border-[#16a34a]/40">{n}</Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div data-reveal className="relative overflow-hidden rounded-[2rem] border border-[#14532d]/10 bg-[linear-gradient(135deg,#ffffff,#ecfdf3_60%,#fefce8)] p-8 text-center shadow-[0_30px_70px_-46px_rgba(20,83,45,0.6)] md:p-14">
            <span aria-hidden className="pointer-events-none absolute -left-16 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full border border-[#16a34a]/20" />
            <span aria-hidden className="pointer-events-none absolute -right-20 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full border border-[#eab308]/25" />
            <p className="relative font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[#15803d]">Let&apos;s talk</p>
            <h2 className="relative mt-3 font-display text-[clamp(1.6rem,3vw,2.5rem)] font-semibold leading-tight text-[#0a2417]">Ready to start with {s.title}?</h2>
            <p className="relative mx-auto mt-3 max-w-2xl text-[#3f5a4a]">Tell us about your project and we will show you how {s.title.toLowerCase()} fits into it. No obligation and no long sales cycle.</p>
            <div className="relative mt-7 flex flex-wrap items-center justify-center gap-4">
              <Link href={contactHref({ service: s.name })} data-magnetic className="btn btn-solid">
                Talk to our team <span aria-hidden>→</span>
              </Link>
              <Link href="/services" className="text-sm font-semibold text-[#15803d] underline-offset-4 hover:underline">Browse all services</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
