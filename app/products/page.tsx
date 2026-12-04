import Link from "next/link";
import PageHero from "@/components/PageHero";
import { ProductsArt } from "@/components/PageArts";
import LiveProducts from "@/components/LiveProducts";
import ProductStory from "@/components/ProductStory";
import Ticker from "@/components/Ticker";
import Demo from "@/components/Demo";
import GobytStory from "@/components/GobytStory";
import { IMAGES, PRODUCTS } from "@/lib/data";
import { contactHref } from "@/lib/contactLink";

export const metadata = { title: "Products — Netkathir Technologies" };

const mark = "relative z-10 h-[1.15rem] w-[1.15rem] shrink-0";

function PlayIcon() {
  return (
    <svg viewBox="0 0 16 16" className={mark} aria-hidden>
      <path fill="#34A853" d="M.8 14.6c.4.4 1.1.4 1.9 0l6.6-3.8-2.1-2.1L.8 14.6z" />
      <path fill="#FBBC04" d="M13.6 6.7 11.3 5.4 8.9 7.8l2.4 2.4 2.3-1.3c.8-.4.8-1.4 0-1.9v-.3z" />
      <path fill="#4285F4" d="M.8 1.4v13.2l6.4-6.4L.8 1.4z" />
      <path fill="#EA4335" d="M11.3 5.4 2.7 1.4c-.8-.4-1.5-.4-1.9 0l6.4 6.4 4.1-2.4z" />
    </svg>
  );
}
function LinkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={mark} aria-hidden>
      <path d="M14 5h5v5M19 5l-9 9" />
      <path d="M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />
    </svg>
  );
}
function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={mark} aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={mark} aria-hidden>
      <path d="M21 12a8 8 0 0 1-8 8H8l-5 3V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z" />
    </svg>
  );
}


export default function Products() {
  return (
    <div className="relative isolate">
      <PageHero
        kicker="Products"
        accent
        title="Products Built by Netkathir"
        sub="GoByt, Garage Bill and HRMS — software we design, run and stand behind ourselves."
        art={<ProductsArt />}
      />
      <Ticker items={["GoByt", "Garage Bill", "HRMS", "Designed in-house", "Run and supported by Netkathir"]} />
      <LiveProducts />

      <div className="space-y-6 pb-16 md:space-y-10">
        {PRODUCTS.map((p, i) => {
          // GoByt has its own story section in its brand colours
          if (p.name === "GoByt") return <GobytStory key={p.name} />;
          if (p.name === "Garage Bill" || p.name === "HRMS") return <ProductStory key={p.name} name={p.name} />;
          const site = "site" in p ? p.site : "";
          const play = "play" in p ? p.play : "";
          const logo = "logo" in p && p.logo;
          const detail = "detail" in p ? p.detail : "";
          const meta = ("meta" in p ? p.meta : undefined) ?? [];
          const features = ("features" in p ? p.features : undefined) ?? [];
          const benefits = ("benefits" in p ? p.benefits : undefined) ?? [];
          return (
            <section key={p.name} id={p.name === "GoByt" ? "gobyt" : undefined} className="relative scroll-mt-28 overflow-hidden py-10 md:py-16">
              <div className={`relative mx-auto grid max-w-7xl items-center gap-10 px-6 lg:grid-cols-2 lg:gap-16 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
                <div {...(logo ? {} : { "data-clip": true })} className={`relative aspect-[4/3] overflow-hidden rounded-[1.75rem] shadow-[0_40px_90px_-40px_rgba(20,83,45,0.7)] ${logo ? "bg-[linear-gradient(165deg,#ecfdf5_0%,#ffffff_48%,#fff7d6_100%)]" : "bg-[#0f3d22]"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...(logo ? {} : { "data-clip-img": true })} src={p.image} alt={logo ? `${p.name} logo` : ""} className={logo ? "absolute inset-0 h-full w-full object-contain p-10 sm:p-14" : "absolute inset-0 h-full w-full object-cover"} />
                  {!logo && <div className="absolute inset-0 bg-gradient-to-t from-[#052e16]/55 via-transparent to-transparent" />}
                  {p.icon && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.icon} alt="" className="absolute bottom-5 left-5 h-16 w-16 rounded-2xl object-cover ring-2 ring-white/60" />
                  )}
                </div>
                <div data-reveal>
                  <span className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold ${p.live ? "bg-[#dcfce7] text-[#166534]" : "bg-[#fef3c7] text-[#92620a]"}`}>
                    {p.live && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#16a34a]" />}
                    {p.tag}
                  </span>
                  <h2 className="mt-5 font-display text-[clamp(2.6rem,6vw,5rem)] leading-[0.98] text-grad">{p.name}</h2>
                  <p className="mt-3 font-display text-[clamp(1.2rem,2vw,1.7rem)] leading-snug text-[#14532d]">{p.line}</p>
                  <p className="mt-4 max-w-xl text-muted">{p.text}</p>
                  {detail && <p className="mt-3 max-w-xl text-muted">{detail}</p>}
                  {meta.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {meta.map((m) => (
                        <span key={m} className="rounded-full border border-[#14532d]/10 bg-white px-3 py-1 text-xs font-semibold text-[#14532d]">{m}</span>
                      ))}
                    </div>
                  )}
                  {!logo && p.shots.length > 0 && (
                    <div className="mt-6 grid max-w-xl grid-cols-2 gap-3">
                      {p.shots.map((src) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={src} src={src} alt="" className="h-28 w-full rounded-2xl object-cover shadow-[0_18px_40px_-24px_rgba(20,83,45,0.6)]" />
                      ))}
                    </div>
                  )}
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    {site ? (
                      <a href={site} target="_blank" rel="noreferrer" className="btn btn-solid"><LinkIcon /><span className="relative z-10">Visit {p.name}</span></a>
                    ) : (
                      <Link href={contactHref({ service: p.live ? "SaaS Product Development" : "Other", message: p.live ? `I'd like to request a demo of ${p.name}.` : `Please notify me when ${p.name} is available.` })} className="btn btn-solid"><ArrowIcon /><span className="relative z-10">{p.live ? "Request a demo" : "Notify me"}</span></Link>
                    )}
                    {play && (
                      <a href={play} target="_blank" rel="noreferrer" className="btn"><PlayIcon /><span className="relative z-10">Google Play</span></a>
                    )}
                    {site && (
                      <Link href={contactHref({ service: "SaaS Product Development", message: `I'd like to know more about ${p.name}.` })} className="btn"><ChatIcon /><span className="relative z-10">Talk to us</span></Link>
                    )}
                  </div>
                </div>
              </div>
              {logo && p.shots.length > 0 && (
                <div className="mx-auto mt-10 grid max-w-7xl gap-4 px-6 sm:grid-cols-3">
                  {p.shots.map((src) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={src} src={src} alt={`${p.name} in use`} className="w-full rounded-[1.4rem] bg-[#f6f7f4] shadow-[0_24px_50px_-32px_rgba(20,83,45,0.55)]" />
                  ))}
                </div>
              )}
              {features.length > 0 && (
                <div className="mx-auto mt-12 max-w-7xl px-6">
                  <h3 className="font-display text-2xl text-[#14532d]">What you can do with {p.name}</h3>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                    {features.map((f) => (
                      <li key={f.title} className="rounded-2xl border border-[#14532d]/10 bg-white px-4 py-3.5 shadow-sm">
                        <p className="font-semibold text-[#14532d]">{f.title}</p>
                        <p className="mt-1 text-sm leading-relaxed text-muted">{f.text}</p>
                      </li>
                    ))}
                  </ul>
                  {benefits.length > 0 && (
                    <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                      {benefits.map((b) => (
                        <li key={b} className="flex gap-2 text-sm text-[#14532d]">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#16a34a]" />
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted">GoByt is how we connect people with places: destinations, activities, events, food and local travel, in one product, so a journey is easier to discover and easier to enjoy.</p>
                </div>
              )}
            </section>
          );
        })}
      </div>

      <section className="px-3 pb-12 sm:px-6 md:pb-16">
        <div className="mx-auto max-w-7xl">
          <Demo photos={[IMAGES.garage.invoicing, IMAGES.garage.owners, IMAGES.garage.mechanics]} />
        </div>
      </section>
    </div>
  );
}
