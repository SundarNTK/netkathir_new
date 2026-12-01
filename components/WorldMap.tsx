"use client";

import { useEffect, useState } from "react";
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
  ["0rem", "1.55rem"], // India, below
  ["0rem", "-1.7rem"], // USA, above
  ["-0.4rem", "-1.7rem"], // UK, above
  ["-2.5rem", "-1.35rem"], // UAE, up-left of Oman
  ["2.3rem", "1.25rem"], // Oman, down-right of UAE
  ["-1.7rem", "-1.55rem"], // Malaysia, up-left of Singapore
  ["2.7rem", "0.35rem"], // Singapore, to the right
  ["0rem", "1.55rem"], // Australia, below
];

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
  return { d, opacity: 0.32 + layer * 0.08 };
});

function arc(lon: number, lat: number) {
  const x1 = px(hq.lon), y1 = py(hq.lat), x2 = px(lon), y2 = py(lat);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 - Math.min(160, Math.hypot(x2 - x1, y2 - y1) * 0.32);
  return `M${x1},${y1} Q${mx},${my} ${x2},${y2}`;
}

/**
 * Dotted world map with a route from the India HQ to every country.
 * One country is lit at a time (it cycles on its own); clicking a pin holds it there, and clicking it again lets the cycle resume.
 * The names live on the pins, so nothing underneath repeats them.
 */
export default function WorldMap() {
  const [locked, setLocked] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  const [motion, setMotion] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setMotion(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!motion || locked !== null || hover !== null) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 2400);
    return () => window.clearInterval(id);
  }, [motion, locked, hover]);

  const active = hover ?? locked ?? (motion ? tick % PRESENCE.length : 0);

  return (
    <div className="relative w-full" style={{ aspectRatio: `${W} / ${H}` }}>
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
        {PRESENCE.slice(1).map((p, i) => {
          const on = active === 0 || active === i + 1;
          return (
            <path
              key={p.name}
              d={arc(p.lon, p.lat)}
              fill="none"
              stroke="url(#arcg)"
              strokeWidth={on ? 2.8 : 1.5}
              strokeLinecap="round"
              className={on ? "map-arc is-on" : "map-arc"}
              pathLength={100}
            />
          );
        })}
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
            className={`map-hit ${on ? "is-on" : ""} ${p.hq ? "is-hq" : ""}`}
            style={{ left: `${(px(p.lon) / W) * 100}%`, top: `${(py(p.lat) / H) * 100}%`, ["--ox" as string]: ox, ["--oy" as string]: oy }}
          >
            <span className="map-dot" />
            <span className="map-name">{p.name}</span>
          </button>
        );
      })}
    </div>
  );
}
