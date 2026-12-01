"use client";

import { useEffect, useRef, useState } from "react";
import { PRESENCE } from "@/lib/data";
import { WORLD_DOTS } from "@/lib/worldDots";

const W = 1000;
const LAT_TOP = 78;
const LAT_BOT = -56;
const H = ((LAT_TOP - LAT_BOT) / 360) * W; // equirectangular

const px = (lon: number) => ((lon + 180) / 360) * W;
const py = (lat: number) => ((LAT_TOP - lat) / (LAT_TOP - LAT_BOT)) * H;

/** Label offset from its pin, in rem. The Gulf and SE Asia pins sit close together, so their names step apart. */
const OFFSET: [string, string][] = [
  ["0rem", "1.7rem"], // Puducherry HQ, below
  ["0rem", "-1.7rem"], // USA, above
  ["-0.4rem", "-1.7rem"], // UK, above
  ["-2.4rem", "-1.4rem"], // UAE, up-left
  ["-2.6rem", "1.15rem"], // Oman, down-left (clear of the HQ label)
  ["0.9rem", "-1.75rem"], // Malaysia, up-right
  ["3rem", "0.85rem"], // Singapore, to the right
  ["0rem", "1.6rem"], // Australia, below
];
const label = (name: string) => (name === "India (HQ)" ? "Puducherry · HQ" : name);

const hq = PRESENCE[0];

// One path per shade, built once. Thousands of <circle> nodes were re-drawn on every
// country change and that is what stalled Chrome and crashed Firefox and Safari.
const DOT_LAYERS = [0, 1, 2].map((layer) => {
  let d = "";
  for (let i = 0; i < WORLD_DOTS.length; i++) {
    if (i % 3 !== layer) continue;
    const x = px(WORLD_DOTS[i][0]).toFixed(1);
    const y = py(WORLD_DOTS[i][1]).toFixed(1);
    d += `M${x},${y}m-1.1,0a1.1,1.1 0 1,0 2.2,0a1.1,1.1 0 1,0 -2.2,0`;
  }
  return { d, opacity: 0.3 + layer * 0.09 };
});

function arc(lon: number, lat: number) {
  const x1 = px(hq.lon), y1 = py(hq.lat), x2 = px(lon), y2 = py(lat);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 - Math.min(160, Math.hypot(x2 - x1, y2 - y1) * 0.32);
  return `M${x1},${y1} Q${mx},${my} ${x2},${y2}`;
}
const ROUTES = PRESENCE.slice(1).map((p) => arc(p.lon, p.lat));
// a small paper plane, nose pointing along +x (animateMotion rotate="auto" turns it with the route)
const PLANE = "M7 0 -5 -4.6 -2.6 0 -5 4.6Z";

/**
 * Dotted world map with routes from the Puducherry HQ to every country.
 * On arrival the routes draw out of the HQ one by one and the pins drop in; afterwards planes keep flying every route,
 * a soft light sweeps the continents, and one country is lit at a time (it cycles on its own). Pointing at a pin or a
 * chip shows its route; clicking holds it, clicking again lets the cycle resume.
 */
export default function WorldMap() {
  const [locked, setLocked] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  const [motion, setMotion] = useState(true);
  const [shown, setShown] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setMotion(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // the entrance (routes drawing, pins dropping) starts when the map is actually on screen
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!motion || !shown || locked !== null || hover !== null) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 2600);
    return () => window.clearInterval(id);
  }, [motion, shown, locked, hover]);

  const active = hover ?? locked ?? (motion ? tick % PRESENCE.length : 0);
  const dest = active > 0 ? PRESENCE[active] : null;

  return (
    <div ref={box} className={`wm flex flex-col gap-3 ${shown ? "is-in" : ""}`}>
      {/* live route label: follows whichever country is lit */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-2">
        <p className="inline-flex items-center gap-2 font-mono text-[0.64rem] font-bold uppercase tracking-[0.26em] text-[#15803d]">
          <span className="wm-live relative h-2 w-2 rounded-full bg-[#22c55e]" />
          Live routes from Puducherry
        </p>
        <p key={active} className="wm-route inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-[0.78rem] font-semibold text-[#14532d] shadow-[0_8px_20px_-12px_rgba(22,101,52,0.6)] ring-1 ring-[#14532d]/10">
          <span className="h-2 w-2 rounded-full bg-[#eab308]" />
          {dest ? (
            <>
              Puducherry
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-[#16a34a]" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              <span className="text-[#0a2417]">{dest.name}</span>
            </>
          ) : (
            <>All {PRESENCE.length - 1} routes from our HQ</>
          )}
        </p>
      </div>

      <div className="relative w-full overflow-hidden rounded-[1.2rem]" style={{ aspectRatio: `${W} / ${H}` }}>
        {/* a soft light sweeping across the continents (a transform-only glow under the dots) */}
        <span aria-hidden className="wm-sweep pointer-events-none absolute -inset-y-1/4 left-0 w-[45%] rounded-full bg-[radial-gradient(closest-side,rgba(250,204,21,0.22),rgba(34,197,94,0.14)_55%,transparent)]" />

        <svg viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          {DOT_LAYERS.map((layer) => (
            <path key={layer.opacity} d={layer.d} fill="#166534" opacity={layer.opacity} />
          ))}
        </svg>

        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" role="img" aria-label="Netkathir works in eight countries">
          <defs>
            <linearGradient id="arcg" x1="0" x2="1">
              <stop offset="0" stopColor="#166534" />
              <stop offset="0.5" stopColor="#eab308" />
              <stop offset="1" stopColor="#22c55e" />
            </linearGradient>
          </defs>

          {/* HQ beacon: radar rings */}
          {[0, 1, 2].map((k) => (
            <circle key={k} cx={px(hq.lon)} cy={py(hq.lat)} r="26" fill="none" stroke="#eab308" strokeWidth="1.4" className="wm-radar" style={{ animationDelay: `${k}s` }} />
          ))}

          {PRESENCE.slice(1).map((p, i) => {
            const on = active === 0 || active === i + 1;
            return (
              <g key={p.name} style={{ ["--k" as string]: i }}>
                {/* soft wide underlay (a static glow without any blur filter) */}
                <path d={ROUTES[i]} fill="none" stroke="#eab308" strokeOpacity={on ? 0.22 : 0.08} strokeWidth={on ? 9 : 5} strokeLinecap="round" className="wm-arc-draw" pathLength={1} />
                {/* the route itself: draws out of the HQ on arrival, then flows */}
                <path d={ROUTES[i]} fill="none" stroke="url(#arcg)" strokeWidth={on ? 2.8 : 1.6} strokeLinecap="round" className="wm-arc-draw" pathLength={1} />
                <path d={ROUTES[i]} fill="none" stroke="url(#arcg)" strokeWidth={on ? 2.8 : 1.5} strokeLinecap="round" className={on ? "map-arc is-on wm-flow" : "map-arc wm-flow"} pathLength={100} />
              </g>
            );
          })}

          {/* planes flying every route, staggered */}
          {shown && motion &&
            ROUTES.map((d, i) => (
              <g key={d} className="wm-plane" opacity="0">
                <path d={PLANE} fill={active === i + 1 ? "#ca8a04" : "#15803d"} stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
                <animateMotion dur="5.5s" begin={`${1.6 + i * 0.75}s`} repeatCount="indefinite" path={d} rotate="auto" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.45 0 0.55 1" />
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.88;1" dur="5.5s" begin={`${1.6 + i * 0.75}s`} repeatCount="indefinite" />
              </g>
            ))}

          {/* the lit route also carries a bright traveller */}
          {dest && motion && shown && (
            <g key={active}>
              <circle r="10" fill="#fde047" opacity=".35">
                <animateMotion dur="1.8s" repeatCount="indefinite" path={arc(dest.lon, dest.lat)} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.45 0 0.55 1" />
              </circle>
              <circle r="4.5" fill="#fff" stroke="#eab308" strokeWidth="2.5">
                <animateMotion dur="1.8s" repeatCount="indefinite" path={arc(dest.lon, dest.lat)} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.45 0 0.55 1" />
              </circle>
            </g>
          )}
        </svg>

        {PRESENCE.map((p, i) => {
          const on = i === active;
          const [ox, oy] = OFFSET[i];
          return (
            <button
              key={p.name}
              type="button"
              aria-pressed={locked === i}
              aria-label={p.name}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              onClick={() => setLocked((cur) => (cur === i ? null : i))}
              className={`map-hit wm-pin ${on ? "is-on" : ""} ${p.hq ? "is-hq" : ""}`}
              style={{ left: `${(px(p.lon) / W) * 100}%`, top: `${(py(p.lat) / H) * 100}%`, ["--ox" as string]: ox, ["--oy" as string]: oy, ["--k" as string]: i }}
            >
              <span className="map-dot" />
              <span className="map-name">{label(p.name)}</span>
            </button>
          );
        })}
      </div>

      {/* the same countries as chips: synced with the map, click to hold one */}
      <div className="flex flex-wrap justify-center gap-1.5 px-1 pb-1.5">
        {PRESENCE.map((p, i) => {
          const on = i === active;
          return (
            <button
              key={p.name}
              type="button"
              aria-pressed={locked === i}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onClick={() => setLocked((cur) => (cur === i ? null : i))}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.74rem] font-semibold transition-all duration-300 ${
                on ? "-translate-y-0.5 bg-gradient-to-r from-[#14532d] to-[#16a34a] text-white shadow-[0_10px_20px_-10px_rgba(20,83,45,0.8)]" : "bg-white text-[#14532d] ring-1 ring-[#14532d]/10 hover:-translate-y-0.5"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${p.hq ? "bg-[#eab308]" : on ? "bg-[#fde68a]" : "bg-[#22c55e]"}`} />
              {label(p.name)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
