import Live from "./Live";
import InView from "./InView";
import CountUp from "./CountUp";
import { WORLD_DOTS } from "@/lib/worldDots";
import { PRESENCE } from "@/lib/data";

type Kind = "years" | "countries" | "people";

const W = 1000;
const LAT_TOP = 78;
const LAT_BOT = -56;
const H = ((LAT_TOP - LAT_BOT) / 360) * W;
const px = (lon: number) => ((lon + 180) / 360) * W;
const py = (lat: number) => ((LAT_TOP - lat) / (LAT_TOP - LAT_BOT)) * H;
const PINS = PRESENCE.map((p) => [p.lon, p.lat, !!p.hq] as const);
const STAT_DOTS = [0, 1, 2].map((layer) => {
  let d = "";
  for (let i = 0; i < WORLD_DOTS.length; i++) {
    if (i % 3 !== layer) continue;
    const x = px(WORLD_DOTS[i][0]).toFixed(1);
    const y = py(WORLD_DOTS[i][1]).toFixed(1);
    d += `M${x},${y}m-1.7,0a1.7,1.7 0 1,0 3.4,0a1.7,1.7 0 1,0 -3.4,0`;
  }
  return { d, opacity: 0.24 + layer * 0.08 };
});
const arc = (a: readonly [number, number, boolean], b: readonly [number, number, boolean]) => {
  const x1 = px(a[0]), y1 = py(a[1]), x2 = px(b[0]), y2 = py(b[1]);
  return `M${x1},${y1} Q${(x1 + x2) / 2},${(y1 + y2) / 2 - Math.min(150, Math.hypot(x2 - x1, y2 - y1) * 0.34)} ${x2},${y2}`;
};

/** A person: head and shoulders. */
function Person({ gold, d, tone }: { gold?: boolean; d: number; tone: number }) {
  return (
    <svg viewBox="0 0 24 28" aria-hidden className={gold ? "sc-gold" : undefined} style={{ ["--d" as string]: `${d}s`, color: gold ? "#eab308" : ["#22c55e", "#4ade80", "#16a34a"][tone] }}>
      <circle cx="12" cy="8" r="5.4" fill="currentColor" />
      <path d="M2 27.5c0-6.4 4.3-10.4 10-10.4s10 4 10 10.4z" fill="currentColor" />
    </svg>
  );
}

/** The picture on top of each figure: bars that grow year by year, a world with routes leaving the HQ, a team that ripples. */
function Visual({ kind }: { kind: Kind }) {
  if (kind === "years") {
    const hs = [22, 30, 38, 36, 48, 56, 54, 66, 76, 88, 100];
    return (
      <svg viewBox="0 0 300 150" className="h-full w-full" aria-hidden>
        <path d="M14 124h272" stroke="#86efac" strokeWidth="2" />
        {hs.map((h, i) => (
          <rect key={i} x={20 + i * 24.5} y={124 - h} width="15" height={h} rx="5" fill={i === hs.length - 1 ? "#eab308" : i > 7 ? "#22c55e" : "#86efac"} className="sc-bar" style={{ ["--b" as string]: i }} />
        ))}
        <path d="M26 96 76 84 124 74 172 58 222 40 268 14" fill="none" stroke="#14532d" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="sc-line" pathLength={100} />
        <g transform="translate(268 14)" className="sc-tip">
          <circle r="11" fill="#eab308" opacity=".3" className="sc-ping" />
          <circle r="5.5" fill="#eab308" stroke="#fff" strokeWidth="2.5" />
        </g>
      </svg>
    );
  }
  if (kind === "countries")
    return (
      <div className="relative h-full w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid meet" aria-hidden>
        {STAT_DOTS.map((layer) => (
          <path key={layer.opacity} d={layer.d} fill="#16a34a" opacity={layer.opacity} />
        ))}
      </svg>
      <svg viewBox={`0 0 ${W} ${H}`} className="relative h-full w-full" preserveAspectRatio="xMidYMid meet" aria-hidden>
        {PINS.slice(1).map((p, i) => (
          <path key={i} d={arc(PINS[0], p)} fill="none" stroke="#eab308" strokeWidth="5" strokeLinecap="round" pathLength={100} className="sc-route" style={{ ["--r" as string]: i }} />
        ))}
        {PINS.map(([lon, lat, hq], i) => (
          <g key={i} transform={`translate(${px(lon)} ${py(lat)})`}>
            <g className="sc-pin" style={{ ["--r" as string]: Math.max(0, i - 1) }}>
              {hq && <circle r={36} fill="#16a34a" opacity="0.25" className="sc-ping" />}
              <circle r={hq ? 14 : 10} fill={hq ? "#eab308" : "#14532d"} stroke="#fff" strokeWidth="4" />
            </g>
          </g>
        ))}
      </svg>
      </div>
    );
  return (
    <div className="sc-crowd" aria-hidden>
      {Array.from({ length: 50 }).map((_, i) => (
        <Person key={i} gold={i === 4 || i === 27 || i === 42} d={((i % 10) + Math.floor(i / 10)) * 0.05} tone={(i * 7) % 3} />
      ))}
    </div>
  );
}

const TINT: Record<Kind, string> = {
  years: "from-[#ecfdf3] to-[#d7f5e1]",
  countries: "from-[#effaf2] to-[#dff5e8]",
  people: "from-[#f6fbe6] to-[#e5f6c9]",
};

const CHIPS: Record<Kind, string[]> = {
  years: ["Founded 2015", "Incorporated 2019", "ISO 27001"],
  countries: PRESENCE.map((p) => p.name.replace(" (HQ)", "")),
  people: ["AI & ML", "Cloud & DevOps", "Full-stack", "Mobile", "QA"],
};

/** Three figure cards. Each has its own animated picture and a few tags, and the number counts up. */
export default function StatCards({ items }: { items: [string, string, string, Kind][] }) {
  return (
    <Live>
      <InView each className="grid gap-5 md:grid-cols-3">
        {items.map(([n, s, label, kind], i) => (
          <article key={label} data-in="0" className="sc-card" style={{ ["--i" as string]: i }}>
            <div className={`sc-vis bg-gradient-to-br ${TINT[kind]}`}>
              <Visual kind={kind} />
            </div>
            <div className="sc-body px-7 pb-8 pt-6">
              <CountUp to={Number(n)} suffix={s} className="sc-n text-grad block font-display" />
              <p className="mt-2 flex items-center gap-2 text-[1.02rem] font-semibold text-[#14532d]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#eab308]" />
                {label}
              </p>
              {CHIPS[kind].length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {CHIPS[kind].map((c) => (
                    <li key={c} className="rounded-full border border-[#14532d]/10 bg-[#f1f8f3] px-2.5 py-1 text-[0.7rem] font-semibold text-[#14532d]">{c}</li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        ))}
      </InView>
    </Live>
  );
}
