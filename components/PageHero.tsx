import { Fragment, useId, type ReactNode } from "react";
import PageGo from "./PageGo";

export default function PageHero({
  kicker,
  title,
  sub,
  room,
  art,
  accent,
}: {
  kicker: string;
  title: string;
  sub?: string;
  image?: string;
  /** Keep the right side clear for the 3D scene. */
  room?: boolean;
  /** a decorative visual for the right side (phones: above the title); used instead of the page's 3D object */
  art?: ReactNode;
  /** editorial title style: dark title with the last word (or the last N words, when a number is given) in the brand gradient and a hand-drawn underline, plus a line-and-caps kicker */
  accent?: boolean | number;
}) {
  const gid = `pg-ul-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const hlWords = typeof accent === "number" ? accent : 1;
  const short = title.split(" ").length <= 3;
  return (
    <section className={room ? "relative pb-8 pt-[5.5rem] lg:flex lg:min-h-[62vh] lg:items-end lg:pb-12 lg:pt-32" : `relative pt-28 pb-8${art ? " lg:flex lg:min-h-[28rem] lg:items-center" : ""}`}>
      {/* phones: the page's 3D object stands in this space above the title */}
      {room && !art && <div data-robot-slot className="h-[min(32vh,15rem)] lg:hidden" aria-hidden />}
      {art && <div className="mb-6 mt-5 px-5 lg:hidden">{art}</div>}
      {art && <div className={`pointer-events-none absolute right-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] ${room ? "top-[max(19.5rem,calc(50%+2rem))]" : "top-[calc(50%+1.5rem)]"} hidden ${room ? "w-[min(32.5rem,40vw)]" : "w-[min(28rem,36vw)]"} -translate-y-1/2 lg:block`}>{art}</div>}
      <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-6">
        <PageGo />
        {accent ? (
          <p className="pg-in pg-gated mb-5 flex items-center gap-3 font-mono text-xs font-semibold uppercase tracking-[0.32em] text-[#15803d] sm:mb-6" style={{ ["--d" as string]: "0s" }}>
            <span aria-hidden className="h-px w-10 bg-gradient-to-r from-[#16a34a] to-[#84b43a] sm:w-14" />
            {kicker}
          </p>
        ) : (
          <p
            className="pg-in pg-gated inline-flex items-center gap-2 rounded-full border border-white bg-white/85 px-4 py-1.5 text-sm font-semibold text-ice shadow-[0_10px_30px_-14px_rgba(22,101,52,0.5)] mb-4 sm:mb-5"
            style={{ ["--d" as string]: "0s" }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-violet" />
            {kicker}
          </p>
        )}
        <h1
          className={`pg-title font-display ${
            accent
              ? `pg-accent font-semibold leading-[0.98] tracking-[-0.035em] text-[#0a2417] ${
                  short ? "text-[clamp(2.6rem,6.4vw,5.6rem)]" : art && !room ? "text-[clamp(2.1rem,5.2vw,4.4rem)]" : "text-[clamp(2.1rem,6.2vw,4.8rem)]"
                }`
              : `text-grad leading-[1] ${art && !room ? "text-[clamp(2.1rem,5.4vw,4.6rem)]" : "text-[clamp(2.1rem,7vw,5rem)]"}`
          } ${art && !room ? "lg:max-w-[calc(100%-29rem)]" : ""} pb-[0.1em] ${room ? "max-w-3xl lg:max-w-[min(44rem,54%)]" : "max-w-4xl"}`}
        >
          {title.split(" ").map((w, i, all) => {
            const last = !!accent && i === all.length - 1;
            const hl = !!accent && i >= all.length - hlWords;
            return (
              <Fragment key={i}>
              {i > 0 && " "}
              <span className={last ? "relative inline-block" : undefined}>
                <span className={`sw${hl ? " pg-hl" : ""}`}>
                  <span style={{ ["--w" as string]: i }}>{w}</span>
                </span>
                {last && (
                  <svg aria-hidden viewBox="0 0 300 16" preserveAspectRatio="none" className="pg-ul pointer-events-none absolute -bottom-[0.06em] left-0 h-[0.2em] w-full overflow-visible" fill="none">
                    <path d="M3 11 C 70 3, 150 3, 297 9" pathLength={1} stroke={`url(#${gid})`} strokeWidth="5" strokeLinecap="round" />
                    <defs>
                      <linearGradient id={gid} x1="0" x2="300" gradientUnits="userSpaceOnUse">
                        <stop offset="0" stopColor="#22a559" />
                        <stop offset="1" stopColor="#84b43a" />
                      </linearGradient>
                    </defs>
                  </svg>
                )}
              </span>
              </Fragment>
            );
          })}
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
