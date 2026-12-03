import Live from "./Live";

/**
 * Slim, quiet keyword strip: small uppercase labels drifting slowly between hairlines.
 * It enters with the same staggered CSS entrance as the page title above it (class pg-in), so a page always arrives as one
 * sequence: label → title → subtitle → this strip → the scene below. It has no scroll trigger and no JavaScript.
 */
export default function Ticker({ items }: { items: string[] }) {
  // two identical halves (each wider than any screen) slide by exactly one half: a seamless loop on its own GPU layer
  const half = [...items, ...items, ...items];
  return (
    <Live className="pg-in overflow-hidden border-y border-[#14532d]/10 bg-white py-4" style={{ ["--d" as string]: "0.21s" }} aria-hidden>
      <div className="marquee-track items-center" style={{ animationDuration: "46s" }}>
        {[0, 1].map((h) => (
          <div key={h} className="flex shrink-0 items-center">
            {half.map((t, i) => (
              <span key={i} className="flex items-center whitespace-nowrap font-mono text-[0.76rem] font-medium uppercase tracking-[0.32em] text-[#14532d]/70">
                <span className="inline-block">{t}</span>
                <span className="mx-8 h-1.5 w-1.5 rounded-full bg-[#eab308]" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </Live>
  );
}
