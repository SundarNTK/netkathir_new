import Link from "next/link";
import { PRODUCTS } from "@/lib/data";

/**
 * Home page products band: every product as one short card (screen, name, a line about it, Explore). The full stories stay on /products.
 */
const CARDS = [
  {
    name: "GoByt",
    img: "/images/gobyt/gobyt_web_1280.webp",
    text: "City discovery and travel app for places, activities, events and food, starting with Pondicherry.",
    href: "/products#gobyt",
    tags: ["Web", "Android"],
    tint: "from-[#d9f1ec] to-[#f3fbf9]",
    accent: "#0f766e",
  },
  {
    name: "Garage Bill",
    img: "/images/garage-bill/GB_web_view.webp",
    text: "Billing and customer records for garages and service centres, on web and mobile.",
    href: "/products#garage-bill",
    tags: ["Web", "Mobile"],
    tint: "from-[#dce8ff] to-[#f5f8ff]",
    accent: "#2563eb",
  },
  {
    name: "HRMS",
    img: "/images/HRMS/HRMS_web_view01-1400.webp",
    text: "Payroll, leave, attendance and recruitment in one platform, with IoT built in.",
    href: "/products#hrms",
    tags: ["Web", "IoT"],
    tint: "from-[#d8f1dc] to-[#f5fbf5]",
    accent: "#15803d",
  },
];

export default function HomeProducts() {
  const status = (name: string) => PRODUCTS.find((p) => p.name === name)?.tag ?? "";
  const soon = PRODUCTS.filter((p) => !p.live);
  return (
    <section className="py-10 md:py-14">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#14532d]/10 bg-white px-4 py-1.5 text-sm font-semibold text-[#15803d] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#eab308]" />
              Our products
            </p>
            <h2 className="font-display text-[clamp(2.2rem,5vw,4.5rem)] leading-[1.02]">Software we build and run</h2>
          </div>
          <Link href="/products" className="inline-flex items-center gap-2 rounded-full border border-[#15803d] px-6 py-2.5 text-sm font-semibold text-[#15803d] transition-colors duration-200 hover:bg-[#15803d] hover:text-white">
            Explore all products →
          </Link>
        </div>

        <ul className="grid gap-6 md:grid-cols-3">
          {CARDS.map((c, i) => (
            <li key={c.name} className="hp-in" style={{ ["--i" as string]: i, ["--ac" as string]: c.accent }}>
              <Link href={c.href} className="hp-card group relative flex h-full flex-col overflow-hidden rounded-[2rem] bg-white ring-1 ring-[#0a2417]/[0.07]">
                <span aria-hidden className="hp-bar absolute inset-x-0 top-0 z-10 h-1 origin-left" />
                {/* the product screen sits on a tint; on hover it scrolls up through the page like someone using it */}
                <div className={`relative h-56 overflow-hidden bg-gradient-to-br ${c.tint} px-5 pt-8 sm:h-60`}>
                  <div className="hp-win h-[150%] overflow-hidden rounded-t-2xl bg-white shadow-[0_22px_44px_-20px_rgba(10,36,23,0.5)] ring-1 ring-black/5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.img} alt={`${c.name} screen`} loading="lazy" decoding="async" className="hp-shot block w-full" />
                  </div>
                  <span className="absolute left-4 top-3.5 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[0.66rem] font-bold uppercase tracking-wider text-[#15803d] shadow-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#16a34a]" />
                    {status(c.name)}
                  </span>
                </div>
                <div className="flex flex-1 flex-col px-6 pb-6 pt-5">
                  <h3 className="font-display text-[1.7rem] leading-none text-[#0a2417]">{c.name}</h3>
                  <p className="mt-3 flex-1 text-[0.96rem] leading-relaxed text-[#0a2417]/70">{c.text}</p>
                  <div className="mt-6 flex items-center justify-between">
                    <span className="flex gap-1.5">
                      {c.tags.map((t) => (
                        <span key={t} className="hp-tag rounded-full px-3 py-1 text-xs font-semibold">{t}</span>
                      ))}
                    </span>
                    <span aria-label={`Explore ${c.name}`} className="hp-go relative grid h-11 w-11 place-items-center overflow-hidden rounded-full">
                      <span aria-hidden className="hp-arrow">→</span>
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        {soon.map((p) => (
          <p key={p.name} className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-[#0a2417]/10 bg-[#f7faf8] px-5 py-3 text-sm text-[#0a2417]/70">
            <span className="rounded-full bg-[#eab308]/15 px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-widest text-[#a16207]">{p.tag}</span>
            <b className="font-display text-base text-[#0a2417]">{p.name}</b>
            {p.text}
          </p>
        ))}
      </div>
    </section>
  );
}
