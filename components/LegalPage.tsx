import CookieSettingsButton from "@/components/CookieSettingsButton";
import Link from "next/link";
import LegalToc from "./LegalToc";
import LegalCard from "./LegalCard";
import { PRIVACY, TERMS, slugify, type LegalDoc } from "@/lib/legal";
import { SITE } from "@/lib/data";

const I = {
  shield: "M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5l8-3zM9 12l2 2 4-4",
  doc: "M7 3h7l5 5v13H7V3zm7 0v5h5M10 13h6M10 17h6",
  data: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zm0 0v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6",
  cookie: "M12 3a9 9 0 1 0 9 9 4 4 0 0 1-4-4 4 4 0 0 1-5-5zM9 10h.01M13 15h.01M8 15h.01",
  lock: "M6 11V8a6 6 0 1 1 12 0v3M5 11h14v10H5V11z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9a8 8 0 0 1 16 0",
  refresh: "M4 4v6h6M20 20v-6h-6M5.5 15A8 8 0 0 0 20 12M18.5 9A8 8 0 0 0 4 12",
  mail: "M3 6h18v12H3V6zm0 0l9 7 9-7",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9S14.5 18.3 12 21c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z",
  copyright: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM14.8 9.5a3.5 3.5 0 1 0 0 5",
  case: "M3 8h18v12H3V8zm6 0V5h6v3M3 13h18",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  scale: "M12 3v18M5 21h14M6 7h12M6 7l-3 7a3 3 0 0 0 6 0L6 7zm12 0l-3 7a3 3 0 0 0 6 0l-3-7z",
  check: "M5 13l4 4L19 7",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
};
// one icon per section title (both documents)
const ICON_BY_TITLE: Record<string, string> = {
  Introduction: I.shield,
  "Information We Collect": I.doc,
  "How We Use Your Information": I.data,
  "Cookies and Analytics": I.cookie,
  "Data Security": I.lock,
  "Your Rights": I.user,
  "Changes to This Policy": I.refresh,
  "Use of This Website": I.globe,
  "Intellectual Property": I.copyright,
  "Service Descriptions": I.case,
  "Third-Party Links": I.link,
  "Limitation of Liability": I.scale,
  "Changes to These Terms": I.refresh,
  "Contact Us": I.mail,
};

const Icon = ({ d, className = "h-6 w-6" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

/** Shared layout for the Privacy Policy and Terms & Conditions pages: animated hero, takeaways, timeline of section cards. */
export default function LegalPage({ doc, other }: { doc: LegalDoc; other: LegalDoc }) {
  const items = doc.sections.map((s) => ({ id: slugify(s.title), title: s.title }));
  const words = doc.sections.reduce((n, s) => n + s.text.split(/\s+/).length, 0);
  const minutes = Math.max(1, Math.round(words / 200));
  const heroIcon = doc.slug === "privacy-policy" ? I.shield : I.doc;
  const titleWords = doc.title.split(" ");

  return (
    <div className="relative isolate overflow-x-clip">
      {/* ───────── hero ───────── */}
      <section className="px-3 pt-[5.25rem] sm:px-6 sm:pt-28">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[1.75rem] bg-[radial-gradient(ellipse_80%_90%_at_85%_10%,#15803d_0%,#0f5132_38%,#06190e_100%)] px-5 pb-24 pt-8 text-white shadow-[0_40px_90px_-40px_rgba(6,25,14,0.9)] sm:rounded-[2.5rem] sm:px-10 sm:pb-28 sm:pt-12 lg:px-16 lg:pt-16">
          <div aria-hidden className="lg-gridbg pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_70%_80%_at_70%_30%,#000,transparent)]" />
          <span aria-hidden className="lg-drift pointer-events-none absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(250,204,21,0.28),transparent_68%)]" />
          <span aria-hidden className="lg-drift pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(74,222,128,0.34),transparent_68%)] [--d:-4s]" />
          <span aria-hidden className="lg-sweep pointer-events-none absolute inset-y-0 left-0 w-1/5 bg-gradient-to-r from-transparent via-white/10 to-transparent" />

          <div className="relative grid items-center gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-10">
            <div>
              <nav aria-label="Breadcrumb" className="lg-rise mb-5 flex flex-wrap items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.26em] text-[#bbf7d0]/80" style={{ ["--d" as string]: "0.05s" }}>
                <Link href="/" className="transition-colors hover:text-white">Home</Link>
                <span aria-hidden>/</span>
                <span>Legal</span>
                <span aria-hidden>/</span>
                <span className="text-white">{doc.label}</span>
              </nav>

              {/* switch between the two documents */}
              <div className="lg-rise mb-6 inline-flex rounded-full border border-white/15 bg-white/10 p-1 backdrop-blur-xl" style={{ ["--d" as string]: "0.15s" }}>
                {[PRIVACY, TERMS].map((d) => {
                  const on = d.slug === doc.slug;
                  return (
                    <Link
                      key={d.slug}
                      href={d.href}
                      aria-current={on ? "page" : undefined}
                      className={`rounded-full px-4 py-2 text-[0.8rem] font-semibold transition-all duration-300 sm:px-5 sm:text-sm ${on ? "bg-white text-[#14532d] shadow-[0_10px_24px_-10px_rgba(0,0,0,0.6)]" : "text-white/75 hover:bg-white/10 hover:text-white"}`}
                    >
                      {d.label}
                    </Link>
                  );
                })}
              </div>

              <h1 className="font-display text-[clamp(2.4rem,7.4vw,5.6rem)] font-semibold leading-[1] tracking-[-0.03em]">
                {titleWords.map((w, i) => (
                  <span key={i} className="lg-rise mr-[0.22em] inline-block pb-[0.08em]" style={{ ["--d" as string]: `${0.25 + i * 0.12}s` }}>
                    <span className="lg-title inline-block">{w}</span>
                  </span>
                ))}
              </h1>
              <p className="lg-rise mt-5 max-w-xl text-[1.02rem] leading-relaxed text-white/75 sm:text-lg" style={{ ["--d" as string]: "0.6s" }}>
                {doc.description}
              </p>

              <ul className="lg-rise mt-7 flex flex-wrap gap-2.5 text-[0.78rem] font-semibold sm:text-sm" style={{ ["--d" as string]: "0.8s" }}>
                {[`${doc.sections.length} sections`, `${minutes} min read`, "Netkathir Technologies Pvt. Ltd."].map((c) => (
                  <li key={c} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 backdrop-blur-xl">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#fde68a] shadow-[0_0_10px_#facc15]" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>

            {/* floating emblem with orbiting rings */}
            <div aria-hidden className="lg-rise relative mx-auto grid h-[10.5rem] w-[10.5rem] place-items-center sm:h-[17rem] sm:w-[17rem] lg:h-[21rem] lg:w-[21rem]" style={{ ["--d" as string]: "0.4s" }}>
              <span className="lg-orbit absolute inset-0 rounded-full border border-dashed border-white/25" style={{ ["--t" as string]: "40s" }}>
                <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fde68a] shadow-[0_0_16px_#facc15]" />
              </span>
              <span className="lg-orbit-rev absolute inset-[12%] rounded-full border border-white/20" style={{ ["--t" as string]: "28s" }}>
                <span className="absolute bottom-0 left-1/2 h-2.5 w-2.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-[#4ade80] shadow-[0_0_14px_#22c55e]" />
              </span>
              <span className="lg-ping absolute inset-[26%] rounded-full border border-[#86efac]/60" />
              <span className="lg-ping absolute inset-[26%] rounded-full border border-[#86efac]/40" style={{ ["--d" as string]: "1.6s" }} />
              <span className="lg-float relative grid h-[44%] w-[44%] place-items-center overflow-hidden rounded-[2rem] border border-white/25 bg-gradient-to-br from-white/25 to-white/5 text-[#fde68a] shadow-[0_30px_70px_-20px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.4)] backdrop-blur-xl">
                <Icon d={heroIcon} className="h-[52%] w-[52%] drop-shadow-[0_0_14px_rgba(250,204,21,0.6)]" />
                <span className="lg-sweep absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" style={{ ["--d" as string]: "2s" }} />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── takeaways, overlapping the hero ───────── */}
      <section data-nolift className="relative z-10 -mt-14 px-4 sm:-mt-16 sm:px-6">
        <ul className="mx-auto grid max-w-6xl gap-3 sm:gap-4 md:grid-cols-3">
          {doc.highlights.map((h, i) => (
            <li
              key={h}
              className="lg-rise group flex items-start gap-3.5 rounded-2xl border border-white bg-white/90 p-4 shadow-[0_24px_60px_-30px_rgba(20,83,45,0.6)] backdrop-blur-xl transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_34px_70px_-30px_rgba(20,83,45,0.75)] sm:p-5"
              style={{ ["--d" as string]: `${0.9 + i * 0.12}s` }}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#14532d] to-[#22a559] text-white transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
                <Icon d={I.check} className="h-4.5 w-4.5" />
              </span>
              <span className="text-[0.95rem] font-semibold leading-snug text-[#0a2417]">{h}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ───────── contents + section cards ───────── */}
      <section data-nolift className="pb-12 pt-10 md:pb-16 md:pt-14">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-6 px-4 sm:px-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12">
          <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start">
            <LegalToc items={items} />
          </aside>

          <div className="relative min-w-0">
            {/* timeline rail (desktop): fills as you read */}
            <span aria-hidden id="lg-rail" className="absolute bottom-6 left-[0.95rem] top-6 hidden w-[2px] rounded bg-[#14532d]/10 lg:block">
              <span className="absolute inset-0 origin-top rounded bg-gradient-to-b from-[#22c55e] via-[#84cc16] to-[#eab308]" style={{ transform: "scaleY(var(--lg-p, 0))" }} />
            </span>

            <div className="space-y-4 sm:space-y-6">
              {doc.sections.map((s, i) => {
                const last = i === doc.sections.length - 1;
                const d = ICON_BY_TITLE[s.title] ?? I.doc;
                return (
                  <div key={s.title} className="relative lg:pl-12">
                    <span aria-hidden className="lg-node absolute left-[0.4rem] top-9 hidden h-[1.1rem] w-[1.1rem] rounded-full border-[3px] border-white bg-[#b9d9c4] lg:block" />
                    <LegalCard
                      id={items[i].id}
                      index={i}
                      className={
                        last
                          ? "rounded-[1.5rem] border border-transparent bg-[linear-gradient(135deg,#06190e,#0f5132_60%,#15803d)] p-6 text-white shadow-[0_34px_80px_-36px_rgba(6,25,14,0.9)] sm:rounded-[2rem] sm:p-10"
                          : "rounded-[1.5rem] border border-[#14532d]/10 bg-white p-5 shadow-[0_22px_56px_-36px_rgba(20,83,45,0.5)] sm:rounded-[2rem] sm:p-8"
                      }
                    >
                      {/* big ghost number */}
                      <span aria-hidden className={`lg-num pointer-events-none absolute -right-1 -top-3 select-none font-display text-[5.5rem] font-bold leading-none sm:text-[8rem] ${last ? "opacity-40" : ""}`}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {/* accent edge */}
                      <span aria-hidden className="absolute inset-y-0 left-0 w-1 origin-top scale-y-[0.22] bg-gradient-to-b from-[#22c55e] to-[#eab308] transition-transform duration-700 [.lg-card:hover_&]:scale-y-100" />

                      <div className="relative flex flex-col gap-4 sm:flex-row sm:gap-6">
                        <span className={`lg-tile relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white transition-transform duration-500 sm:h-14 sm:w-14 [.lg-card:hover_&]:-rotate-6 [.lg-card:hover_&]:scale-110 ${last ? "bg-white/15 text-[#fde68a] ring-1 ring-white/25" : "bg-gradient-to-br from-[#14532d] via-[#16a34a] to-[#eab308] shadow-[0_14px_30px_-12px_rgba(20,83,45,0.8)]"}`}>
                          <Icon d={d} className="h-6 w-6 sm:h-7 sm:w-7" />
                        </span>
                        <div className="min-w-0 sm:pr-16">
                          <p className={`font-mono text-[0.68rem] font-bold uppercase tracking-[0.3em] ${last ? "text-[#86efac]" : "text-[#16a34a]"}`}>Section {String(i + 1).padStart(2, "0")}</p>
                          <h2 className={`mt-1.5 font-display text-[clamp(1.45rem,2.8vw,2.1rem)] font-semibold leading-tight ${last ? "text-white" : "text-ink"}`}>{s.title}</h2>
                          <p className={`mt-3.5 text-[1rem] leading-[1.85] sm:text-[1.06rem] ${last ? "text-white/80" : "text-ink/75"}`}>{s.text}</p>

                          {s.title === "Cookies and Analytics" && (
                            <CookieSettingsButton className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#14532d] to-[#16a34a] px-5 py-3 text-sm font-bold text-white shadow-[0_14px_30px_-14px_rgba(20,83,45,0.9)] transition-all duration-300 hover:-translate-y-0.5">
                              Manage cookie preferences
                            </CookieSettingsButton>
                          )}

                          {last && (
                            <div className="mt-6 flex flex-wrap gap-3">
                              <Link href="/contact" className="group/b inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-[#14532d] shadow-[0_14px_30px_-12px_rgba(0,0,0,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#fde68a]">
                                Go to Contact page
                                <span aria-hidden className="transition-transform duration-300 group-hover/b:translate-x-1">→</span>
                              </Link>
                              <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/20">
                                <Icon d={I.mail} className="h-4 w-4" />
                                {SITE.email}
                              </a>
                              <a href={`tel:${SITE.phones[1].replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/20">
                                <Icon d={I.phone} className="h-4 w-4" />
                                {SITE.phones[1]}
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    </LegalCard>
                  </div>
                );
              })}

              {/* the sibling document */}
              <div className="lg:pl-12">
                <Link
                  href={other.href}
                  className="group relative flex items-center justify-between gap-4 overflow-hidden rounded-[1.5rem] border border-[#14532d]/10 bg-white p-5 shadow-[0_22px_56px_-36px_rgba(20,83,45,0.5)] transition-all duration-500 hover:-translate-y-1 hover:border-[#16a34a]/40 sm:rounded-[2rem] sm:p-8"
                >
                  <span aria-hidden className="absolute inset-0 -translate-x-full bg-gradient-to-r from-[#ecfaf1] to-transparent transition-transform duration-700 group-hover:translate-x-0" />
                  <span className="relative">
                    <span className="block font-mono text-[0.68rem] uppercase tracking-[0.3em] text-[#16a34a]">Also read</span>
                    <span className="mt-1 block font-display text-[clamp(1.4rem,2.8vw,2.1rem)] leading-tight text-ink">{other.label}</span>
                  </span>
                  <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#14532d] to-[#22a559] text-white shadow-[0_14px_30px_-12px_rgba(20,83,45,0.8)] transition-transform duration-500 group-hover:translate-x-1.5 group-hover:scale-110">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
