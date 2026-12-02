import type { ReactNode } from "react";

export default function PageHero({
  kicker,
  title,
  sub,
  room,
  art,
}: {
  kicker: string;
  title: string;
  sub?: string;
  image?: string;
  /** Keep the right side clear for the 3D scene. */
  room?: boolean;
  /** a decorative visual for the right side (phones: above the title); used instead of the page's 3D object */
  art?: ReactNode;
}) {
  return (
    <section className={room ? "relative pb-8 pt-[5.5rem] lg:flex lg:min-h-[62vh] lg:items-end lg:pb-12 lg:pt-32" : "relative pt-28 pb-8"}>
      {/* phones: the page's 3D object stands in this space above the title */}
      {room && !art && <div data-robot-slot className="h-[min(32vh,15rem)] lg:hidden" aria-hidden />}
      {art && <div className="mb-6 mt-5 px-5 lg:hidden">{art}</div>}
      {art && <div className="pointer-events-none absolute right-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] top-[max(19.5rem,calc(50%+2rem))] hidden w-[min(32.5rem,40vw)] -translate-y-1/2 lg:block">{art}</div>}
      <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-6">
        <p
          className="nk-up inline-flex items-center gap-2 rounded-full border border-white bg-white/70 px-4 py-1.5 text-sm font-semibold text-ice shadow-[0_10px_30px_-14px_rgba(22,101,52,0.5)] backdrop-blur-xl mb-4 sm:mb-5"
          style={{ animationDelay: "0.05s" }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-violet" />
          {kicker}
        </p>
        <h1
          className={`nk-up font-display text-[clamp(2.1rem,7vw,5rem)] leading-[1] pb-[0.1em] text-grad ${
            room ? "max-w-3xl lg:max-w-[min(44rem,54%)]" : "max-w-4xl"
          }`}
          style={{ animationDelay: "0.12s" }}
        >
          {title}
        </h1>
        {sub && (
          <p className={`nk-up mt-5 text-lg text-muted ${room ? "max-w-xl lg:max-w-[min(34rem,50%)]" : "max-w-2xl"}`} style={{ animationDelay: "0.28s" }}>
            {sub}
          </p>
        )}
      </div>
    </section>
  );
}
