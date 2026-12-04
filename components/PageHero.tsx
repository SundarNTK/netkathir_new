import type { ReactNode } from "react";
import PageGo from "./PageGo";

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
    <section className={room ? "relative pb-8 pt-[5.5rem] lg:flex lg:min-h-[62vh] lg:items-end lg:pb-12 lg:pt-32" : `relative pt-28 pb-8${art ? " lg:flex lg:min-h-[28rem] lg:items-center" : ""}`}>
      {/* phones: the page's 3D object stands in this space above the title */}
      {room && !art && <div data-robot-slot className="h-[min(32vh,15rem)] lg:hidden" aria-hidden />}
      {art && <div className="mb-6 mt-5 px-5 lg:hidden">{art}</div>}
      {art && <div className={`pointer-events-none absolute right-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] ${room ? "top-[max(19.5rem,calc(50%+2rem))]" : "top-[calc(50%+1.5rem)]"} hidden ${room ? "w-[min(32.5rem,40vw)]" : "w-[min(28rem,36vw)]"} -translate-y-1/2 lg:block`}>{art}</div>}
      <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-6">
        <PageGo />
        <p
          className="pg-in pg-gated inline-flex items-center gap-2 rounded-full border border-white bg-white/85 px-4 py-1.5 text-sm font-semibold text-ice shadow-[0_10px_30px_-14px_rgba(22,101,52,0.5)] mb-4 sm:mb-5"
          style={{ ["--d" as string]: "0s" }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-violet" />
          {kicker}
        </p>
        <h1
          className={`pg-title font-display ${art && !room ? "text-[clamp(2.1rem,5.4vw,4.6rem)] lg:max-w-[calc(100%-29rem)]" : "text-[clamp(2.1rem,7vw,5rem)]"} leading-[1] pb-[0.1em] text-grad ${
            room ? "max-w-3xl lg:max-w-[min(44rem,54%)]" : "max-w-4xl"
          }`}
        >
          {title.split(" ").map((w, i) => (
            <span key={i}>
              {i > 0 && " "}
              <span className="sw">
                <span style={{ ["--w" as string]: i }}>{w}</span>
              </span>
            </span>
          ))}
        </h1>
        {sub && (
          <p className={`pg-in pg-gated mt-5 text-lg text-muted ${room ? "max-w-xl lg:max-w-[min(34rem,50%)]" : art ? "max-w-2xl lg:max-w-[min(36rem,calc(100%-29rem))]" : "max-w-2xl"}`} style={{ ["--d" as string]: "0.14s" }}>
            {sub}
          </p>
        )}
      </div>
    </section>
  );
}
