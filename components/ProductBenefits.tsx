import type { CSSProperties } from "react";

const I = {
  pin: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  compass: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm3.5-12.5-2 5-5 2 2-5 5-2z",
  shop: "M4 10v10h16V10M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM10 20v-5h4v5",
  route: "M6 19a2 2 0 1 0 0-.01M18 5a2 2 0 1 0 0-.01M6 17V9a4 4 0 0 1 4-4h2M18 7v8a4 4 0 0 1-4 4h-2",
  layers: "M12 3 3 8l9 5 9-5-9-5zM3 13l9 5 9-5",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  devices: "M3 5h13v10H3zM6 19h7M9 15v4M17 9h4v11h-4z",
  wrench: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6z",
  wifi: "M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01",
  shield: "M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3zM9 12l2 2 4-4",
};

// colours of each product, and one icon per benefit in the order of lib/data.ts
const THEMES = {
  gobyt: { a: "#15504f", b: "#ff6a00", icons: [I.pin, I.compass, I.shop, I.route] },
  "garage-bill": { a: "#15803d", b: "#ca8a04", icons: [I.layers, I.eye, I.devices, I.wrench] },
  hrms: { a: "#059669", b: "#7c3aed", icons: [I.layers, I.wifi, I.devices, I.shield] },
};

/**
 * "Why it helps" at the end of each product story: light cards that rise as they come into view (the story's observer
 * adds .is-in), each with its icon and a line in the product's colours (.pb-* in ui-extra.css).
 */
export default function ProductBenefits({ theme, items }: { theme: keyof typeof THEMES; items: string[] }) {
  const t = THEMES[theme];
  return (
    <div className="relative px-5 pb-10 pt-8 sm:px-10 sm:pb-14 lg:px-14">
      <div className="flex items-center gap-4">
        <h3 className="font-display text-[clamp(1.5rem,2.6vw,2.1rem)] font-semibold leading-tight text-[#0a2417]">Why it helps</h3>
        <span aria-hidden className="h-px flex-1" style={{ background: `linear-gradient(90deg, ${t.a}55, transparent)` }} />
      </div>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((b, i) => (
          <li key={b} data-gbs className="pb-item" style={{ ["--i" as string]: i, ["--a" as string]: t.a, ["--b" as string]: t.b } as CSSProperties}>
            <div className="pb-card relative flex h-full gap-4 overflow-hidden rounded-[1.4rem] bg-white p-5 sm:flex-col sm:gap-0 sm:p-6">
              <span className="pb-ico grid h-12 w-12 shrink-0 place-items-center rounded-2xl">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d={t.icons[i % t.icons.length]} />
                </svg>
              </span>
              <p className="text-[0.95rem] font-medium leading-relaxed text-[#0a2417]/80 sm:mt-5">{b}</p>
              <span aria-hidden className="pb-fill absolute inset-x-0 bottom-0 h-1 origin-left" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
