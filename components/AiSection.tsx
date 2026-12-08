import Link from "next/link";
import AiColumns from "@/components/AiColumns";

/** Home AI block: copy on the left, coverflow on the right. */
export default function AiSection({
  blurb,
  items,
  href,
}: {
  blurb: string;
  items: string[];
  href: string;
}) {
  return (
    <section className="relative py-10 md:py-12 lg:py-14">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_72%_42%,rgba(167,243,208,0.28),transparent_58%)]" />
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 px-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-10 xl:max-w-[90rem] xl:gap-12 xl:px-8">
        <AiColumns items={items} href={href}>
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-ice">Artificial Intelligence</p>
          <h2 data-split className="font-display text-[clamp(2.2rem,4.2vw,3.8rem)] leading-[0.98]">
            AI that connects to real workflows
          </h2>
          <p data-reveal className="mt-5 max-w-md text-[1.05rem] leading-relaxed text-muted">
            {blurb} From first prototype to production: secure, measurable and built around how your team already works.
          </p>
          <Link href="/services" data-magnetic className="btn btn-solid mt-7">
            See all services →
          </Link>
        </AiColumns>
      </div>
    </section>
  );
}
