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
  },
  {
    name: "Garage Bill",
    img: "/images/garage-bill/GB_web_view.webp",
    text: "Billing and customer records for garages and service centres, on web and mobile.",
    href: "/products#garage-bill",
  },
  {
    name: "HRMS",
    img: "/images/HRMS/HRMS_web_view01-1400.webp",
    text: "Payroll, leave, attendance and recruitment in one platform, with IoT built in.",
    href: "/products#hrms",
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

        <ul className="grid gap-5 md:grid-cols-3">
          {CARDS.map((c) => (
            <li key={c.name} data-reveal className="group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-[#15803d]/25 bg-white shadow-[0_30px_60px_-40px_rgba(20,83,45,0.45)] transition-[border-color,box-shadow] duration-300 hover:border-[#15803d]/55 hover:shadow-[0_34px_64px_-38px_rgba(20,83,45,0.6)]">
              <div className="relative aspect-[16/10] overflow-hidden bg-[#f4f7f5]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.img} alt={`${c.name} screen`} loading="lazy" decoding="async" className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-2xl">{c.name}</h3>
                  <span className="rounded-full bg-[#16a34a]/12 px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-widest text-[#15803d]">
                    {status(c.name)}
                  </span>
                </div>
                <p className="mt-2 text-[0.95rem] leading-snug text-[#0a2417]/65">{c.text}</p>
                <Link href={c.href} className="mt-5 inline-flex items-center gap-2 self-start rounded-full border border-[#15803d] px-5 py-2 text-sm font-semibold text-[#15803d] transition-colors duration-200 hover:bg-[#15803d] hover:text-white">
                  Explore <span aria-hidden>→</span>
                </Link>
              </div>
            </li>
          ))}
        </ul>

        {soon.map((p) => (
          <p key={p.name} className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-dashed border-[#0a2417]/15 bg-white/60 px-5 py-3 text-sm text-[#0a2417]/70">
            <span className="rounded-full bg-[#eab308]/15 px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-widest text-[#a16207]">{p.tag}</span>
            <b className="font-display text-base text-[#0a2417]">{p.name}</b>
            {p.text}
          </p>
        ))}
      </div>
    </section>
  );
}
