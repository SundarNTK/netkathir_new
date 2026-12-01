import Link from "next/link";
import CookieSettingsButton from "@/components/CookieSettingsButton";
import LegalReader, { LegalRail } from "./LegalReader";
import { PRIVACY, TERMS, slugify, type LegalDoc } from "@/lib/legal";
import { SITE } from "@/lib/data";

const I = {
  shield: "M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5l8-3zM9 12l2 2 4-4",
  doc: "M7 3h7l5 5v13H7V3zm7 0v5h5M10 13h6M10 17h6",
  data: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zm0 0v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6",
  cookie: "M12 3a9 9 0 1 0 9 9 4 4 0 0 1-4-4 4 4 0 0 1-5-5zM9 10h.01M13 15h.01M8 15h.01",
  lock: "M6 11V8a6 6 0 1 1 12 0v3M5 11h14v10H5V11z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9a8 8 0 0 1 16 0",
  refresh: "M4 4v6h6M20 20v-6h-6M5.5 15A8 8 0 0 0 20 12M18.5 9A8 8 0 0 0 4 12",
  mail: "M3 6h18v12H3V6zm0 0l9 7 9-7",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9S14.5 18.3 12 21c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z",
  copyright: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM14.8 9.5a3.5 3.5 0 1 0 0 5",
  case: "M3 8h18v12H3V8zm6 0V5h6v3M3 13h18",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  scale: "M12 3v18M5 21h14M6 7h12M6 7l-3 7a3 3 0 0 0 6 0L6 7zm12 0l-3 7a3 3 0 0 0 6 0l-3-7z",
  check: "M5 13l4 4L19 7",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
  arrow: "M5 12h14M13 6l6 6-6 6",
};
// one icon per section title (both documents)
const ICON_BY_TITLE: Record<string, string> = {
  Introduction: I.shield,
  "Information We Collect": I.doc,
  "How We Use Your Information": I.data,
  "Cookies and Analytics": I.cookie,
  "Data Security": I.lock,
  "Your Rights": I.user,
  "Changes to This Policy": I.refresh,
  "Use of This Website": I.globe,
  "Intellectual Property": I.copyright,
  "Service Descriptions": I.case,
  "Third-Party Links": I.link,
  "Limitation of Liability": I.scale,
  "Changes to These Terms": I.refresh,
  "Contact Us": I.mail,
};

/** one icon per "at a glance" point, in the order of each document's highlights (lib/legal.ts) */
const GLANCE_ICONS: Record<string, string[]> = {
  "privacy-policy": [I.shield, I.user, I.cookie],
  "terms-and-conditions": [I.globe, I.case, I.copyright],
};
/** each section's own colour pair (icon tile, travelling ring, outline number, title rule) — same order on both pages */
const TILE_COLORS: [string, string][] = [
  ["#059669", "#34d399"], // emerald
  ["#0284c7", "#38bdf8"], // sky
  ["#7c3aed", "#a78bfa"], // violet
  ["#d97706", "#fbbf24"], // amber
  ["#e11d48", "#fb7185"], // rose
  ["#0d9488", "#2dd4bf"], // teal
  ["#4f46e5", "#818cf8"], // indigo
  ["#ea580c", "#fb923c"], // orange
];
const GLANCE_TINTS = ["#16a34a", "#65a30d", "#ca8a04"];

const Icon = ({ d, className = "h-6 w-6" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const pad = (n: number) => String(n).padStart(2, "0");

/** the personal data the Privacy Policy names ("name, email address, phone number, company name, and any project details"),
    each shown as a redacted value: what we hold stays private */
const VAULT_CHIPS = [
  { label: "Name", value: "•••• •••••", d: I.user, x: 15, y: 27 },
  { label: "Email", value: "••••@••••.com", d: I.mail, x: 85, y: 27 },
  { label: "Company", value: "••••••• Ltd.", d: I.case, x: 12, y: 68 },
  { label: "Phone", value: "+•• ••••• •••", d: I.phone, x: 88, y: 68 },
  { label: "Project details", value: "••••• •••••••", d: I.doc, x: 50, y: 93 },
];
// a gentle curve from each chip into the shield (control point pushed sideways off the straight line)
const vaultPath = (x: number, y: number) => {
  const mx = (x + 50) / 2;
  const my = (y + 50) / 2;
  const dx = 50 - x;
  const dy = 50 - y;
  const len = Math.hypot(dx, dy) || 1;
  const bend = 7;
  return `M${x} ${y} Q${(mx - (dy / len) * bend).toFixed(2)} ${(my + (dx / len) * bend).toFixed(2)} 50 50`;
};

/**
 * Privacy hero: a data vault. A bevelled shield (Netkathir emblem, ISO 27001 seal) sits inside slowly turning orbits;
 * the kinds of data the policy covers float around it as redacted cards, and light pulses travel along curved links into
 * the shield. As the hero scrolls away (--hp) the data is drawn in, the links fade, the lock closes and the shield turns.
 * Sized in container units, so it scales as one piece from phone to desktop.
 */
function PrivacyVault() {
  return (
    <div aria-hidden className="lgx-vault lg-rise relative mx-auto aspect-square w-[20rem] sm:w-[25rem] lg:w-[32rem]" style={{ ["--d" as string]: "0.35s" }}>
      <span className="lgx-glow absolute -inset-[8%] rounded-full bg-[radial-gradient(circle,rgba(34,197,94,0.24),rgba(250,204,21,0.12)_45%,transparent_70%)]" />

      {/* orbits */}
      <span className="absolute inset-[6%] rounded-full border border-[#16a34a]/[0.12]" />
      <span className="lgx-arc absolute inset-[6%] rounded-full" />
      <span className="absolute inset-[19%] rounded-full border border-dashed border-[#16a34a]/25" />
      <span className="lgx-orbit absolute inset-[19%] rounded-full" style={{ ["--t" as string]: "16s" }}>
        <span className="absolute left-1/2 top-0 h-[2.4%] w-[2.4%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#22c55e] shadow-[0_0_12px_3px_rgba(34,197,94,0.55)]" />
      </span>
      <span className="lgx-orbit lgx-orbit-rev absolute inset-[6%] rounded-full" style={{ ["--t" as string]: "28s" }}>
        <span className="absolute bottom-[14.6%] right-[14.6%] h-[1.8%] w-[1.8%] translate-x-1/2 translate-y-1/2 rounded-full bg-[#facc15] shadow-[0_0_12px_3px_rgba(250,204,21,0.6)]" />
      </span>
      <span className="lgx-vpulse absolute inset-[27%] rounded-full border border-[#22c55e]/40" />

      {/* links: curved gradient lines with light pulses travelling into the shield */}
      <svg viewBox="0 0 100 100" className="lgx-vlines absolute inset-0 h-full w-full overflow-visible" fill="none">
        <defs>
          <linearGradient id="lgx-vl" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="100">
            <stop offset="0" stopColor="#22c55e" stopOpacity="0.55" />
            <stop offset="1" stopColor="#eab308" stopOpacity="0.55" />
          </linearGradient>
          <radialGradient id="lgx-vp">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.35" stopColor="#86efac" />
            <stop offset="1" stopColor="#22c55e" stopOpacity="0" />
          </radialGradient>
        </defs>
        {VAULT_CHIPS.map((c, k) => {
          const d = vaultPath(c.x, c.y);
          return (
            <g key={c.label}>
              <path d={d} stroke="url(#lgx-vl)" strokeWidth="0.35" strokeLinecap="round" />
              <circle r="1.3" fill="url(#lgx-vp)" opacity="0">
                <animateMotion dur="2.6s" begin={`${k * 0.52}s`} repeatCount="indefinite" path={d} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.4 0 0.6 1" />
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.8;1" dur="2.6s" begin={`${k * 0.52}s`} repeatCount="indefinite" />
              </circle>
            </g>
          );
        })}
      </svg>

      {/* the shield */}
      <span className="lgx-shield absolute left-[31%] top-[26%] h-[48%] w-[38%]">
        <svg viewBox="0 0 100 116" className="absolute inset-0 h-full w-full overflow-visible drop-shadow-[0_34px_40px_rgba(20,83,45,0.45)]">
          <defs>
            <linearGradient id="lgx-sh" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#0a3a1e" />
              <stop offset="0.5" stopColor="#15803d" />
              <stop offset="1" stopColor="#22c55e" />
            </linearGradient>
            <linearGradient id="lgx-rim" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fde68a" />
              <stop offset="0.5" stopColor="#86efac" />
              <stop offset="1" stopColor="#15803d" />
            </linearGradient>
            <linearGradient id="lgx-gloss" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="rgba(255,255,255,0.35)" />
              <stop offset="0.5" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
            <clipPath id="lgx-shclip">
              <path d="M50 4 L93 19 V54 C93 84 74 103 50 112 C26 103 7 84 7 54 V19 Z" />
            </clipPath>
          </defs>
          {/* rim, body, inner bevel, gloss */}
          <path d="M50 0 L97 16.5 V54 C97 87 76 107 50 116 C24 107 3 87 3 54 V16.5 Z" fill="url(#lgx-rim)" />
          <path d="M50 4 L93 19 V54 C93 84 74 103 50 112 C26 103 7 84 7 54 V19 Z" fill="url(#lgx-sh)" />
          <path d="M50 11 L86 23.5 V54 C86 79 70 95.5 50 104 C30 95.5 14 79 14 54 V23.5 Z" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
          <path d="M50 4 L93 19 V38 C66 30 34 36 7 56 V19 Z" fill="url(#lgx-gloss)" />
          {/* a band of light scanning across the shield */}
          <g clipPath="url(#lgx-shclip)">
            <rect className="lgx-shscan" x="-20" y="0" width="22" height="116" fill="rgba(255,255,255,0.22)" transform="skewX(-14)" />
          </g>
        </svg>
        {/* the centrepiece: Netkathir emblem, and our ISO 27001 certification right beneath it */}
        <span className="absolute left-[25%] top-[12%] grid aspect-square w-[50%] place-items-center rounded-full bg-white shadow-[0_12px_30px_-8px_rgba(0,0,0,0.5),inset_0_-5px_12px_rgba(20,83,45,0.14)] ring-[0.35em] ring-white/25">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/brand/netkathir-emblem.webp" alt="" className="h-[72%] w-[72%] object-contain" />
        </span>
        <span className="lgx-iso absolute left-[36%] top-[58%] grid aspect-square w-[28%] place-items-center rounded-full bg-white p-[2.5%] shadow-[0_10px_22px_-8px_rgba(0,0,0,0.55)] ring-[0.22em] ring-[#fde68a]/70">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/brand/iso-27001-badge.webp" alt="" className="h-full w-full object-contain" />
        </span>
        {/* lock badge: the shackle closes as the data is drawn in */}
        <span className="absolute -bottom-[6%] left-0 right-0 mx-auto flex w-max items-center gap-[0.4em] whitespace-nowrap rounded-full bg-[#0a2417] px-[0.85em] py-[0.38em] text-[0.58em] font-bold uppercase tracking-[0.22em] text-[#fde68a] shadow-[0_12px_24px_-10px_rgba(0,0,0,0.6)] ring-1 ring-[#fde68a]/35">
          <svg viewBox="0 0 24 24" className="h-[1.2em] w-[1.2em] overflow-visible" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path className="lgx-shackle" d="M7 11V8a5 5 0 0 1 10 0v3" />
            <rect x="5" y="11" width="14" height="10" rx="2" />
          </svg>
          Protected
        </span>
      </span>

      {/* the data being protected: redacted cards */}
      {VAULT_CHIPS.map((c, k) => (
        <span key={c.label} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${c.x}%`, top: `${c.y}%` }}>
          <span className="lgx-vchip flex items-center gap-[0.55em] whitespace-nowrap rounded-[0.9em] border border-white bg-white/95 py-[0.45em] pl-[0.45em] pr-[0.9em] shadow-[0_18px_36px_-18px_rgba(20,83,45,0.65),0_2px_6px_-2px_rgba(20,83,45,0.15)]" style={{ ["--vx" as string]: 50 - c.x, ["--vy" as string]: 50 - c.y, ["--k" as string]: k }}>
            <span className="relative grid h-[2em] w-[2em] place-items-center rounded-[0.6em] bg-gradient-to-br from-[#14532d] to-[#22a559] text-white shadow-[0_6px_12px_-6px_rgba(20,83,45,0.9)]">
              <Icon d={c.d} className="h-[1em] w-[1em]" />
              <span className="absolute -right-[0.2em] -top-[0.2em] h-[0.55em] w-[0.55em] rounded-full border-[0.12em] border-white bg-[#facc15]" />
            </span>
            <span className="leading-tight">
              <span className="block text-[0.72em] font-bold text-[#0a2417]">{c.label}</span>
              <span className="block font-mono text-[0.58em] tracking-[0.12em] text-[#16a34a]/70">{c.value}</span>
            </span>
          </span>
        </span>
      ))}

      {/* the policy's own promise */}
      <span className="lgx-vbadge absolute left-1/2 top-[3%] -translate-x-1/2" style={{ ["--k" as string]: 1 }}>
        <span className="flex items-center gap-[0.45em] whitespace-nowrap rounded-full bg-gradient-to-r from-[#eab308] via-[#facc15] to-[#fde047] py-[0.4em] pl-[0.4em] pr-[0.95em] text-[0.56em] font-bold uppercase tracking-[0.16em] text-[#422006] shadow-[0_14px_30px_-12px_rgba(161,98,7,0.75)] ring-1 ring-white/60">
          <span className="grid h-[1.7em] w-[1.7em] place-items-center rounded-full bg-[#422006] text-[#fde68a]">
            <Icon d={I.check} className="h-[1em] w-[1em]" />
          </span>
          Never sold or rented
        </span>
      </span>
    </div>
  );
}

/**
 * Shared layout for the Privacy Policy and Terms & Conditions pages.
 * Everything here is server-rendered and fully readable without JavaScript; LegalReader (client) adds the scroll-driven
 * motion by writing a few CSS variables per frame: hero fan-out, chapter parallax / spotlight, reading progress.
 */
export default function LegalPage({ doc, other }: { doc: LegalDoc; other: LegalDoc }) {
  const items = doc.sections.map((s) => ({ id: slugify(s.title), title: s.title }));
  const words = doc.sections.reduce((n, s) => n + s.text.split(/\s+/).length, 0);
  const minutes = Math.max(1, Math.round(words / 200));
  const privacy = doc.slug === "privacy-policy";
  const heroIcon = privacy ? I.shield : I.doc;
  const titleWords = doc.title.split(" ");
  const last = doc.sections.length - 1;

  return (
    <div className="lgx relative isolate overflow-x-clip">
      <LegalReader items={items} />

      {/* ───────────────────────── hero ───────────────────────── */}
      <section data-lgx-hero className="relative px-5 pb-10 pt-[6.5rem] sm:px-6 sm:pt-32 lg:min-h-[min(92vh,56rem)] lg:pb-16">
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-6">
          <div className="lgx-hero-copy relative z-10">
            <nav aria-label="Breadcrumb" className="lg-rise mb-6 flex flex-wrap items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.26em] text-[#15803d]/80" style={{ ["--d" as string]: "0.05s" }}>
              <Link href="/" className="transition-colors hover:text-[#14532d]">Home</Link>
              <span aria-hidden className="text-[#14532d]/30">/</span>
              <span>Legal</span>
              <span aria-hidden className="text-[#14532d]/30">/</span>
              <span className="text-[#14532d]">{doc.label}</span>
            </nav>

            {/* switch between the two documents: the white pill slides in from the side you came from */}
            <div className="lg-rise relative mb-8 inline-grid grid-cols-2 rounded-full border border-[#14532d]/10 bg-white p-1 shadow-[0_18px_40px_-24px_rgba(20,83,45,0.55)]" style={{ ["--d" as string]: "0.12s" }}>
              <span aria-hidden className={`lgx-pill absolute inset-y-1 w-[calc(50%-0.25rem)] rounded-full bg-gradient-to-r from-[#14532d] to-[#22a559] shadow-[0_10px_24px_-10px_rgba(20,83,45,0.8)] ${privacy ? "left-1 [--from:100%]" : "left-1/2 [--from:-100%]"}`} />
              {[PRIVACY, TERMS].map((d) => {
                const on = d.slug === doc.slug;
                return (
                  <Link
                    key={d.slug}
                    href={d.href}
                    aria-current={on ? "page" : undefined}
                    className={`relative z-10 rounded-full px-4 py-2.5 text-center text-[0.8rem] font-semibold transition-colors duration-500 sm:px-6 sm:text-sm ${on ? "text-white" : "text-[#14532d]/70 hover:text-[#14532d]"}`}
                  >
                    {d.label}
                  </Link>
                );
              })}
            </div>

            {/* every word box is identical (same padding, same top alignment), so all words share one baseline */}
            <h1 className="font-display text-[clamp(2.7rem,8vw,6.4rem)] font-semibold leading-[0.95] tracking-[-0.035em] text-[#0a2417]">
              {titleWords.map((w, i) => (
                <span key={i} className="mr-[0.2em] inline-block overflow-hidden pb-[0.12em] align-top">
                  <span className={`lgx-word inline-block ${i === titleWords.length - 1 ? "lgx-grad" : ""}`} style={{ ["--d" as string]: `${0.2 + i * 0.11}s` }}>
                    {w}
                  </span>
                </span>
              ))}
            </h1>
            <p className="lg-rise mt-6 max-w-xl text-[1.05rem] leading-relaxed text-[#3f5a4a] sm:text-lg" style={{ ["--d" as string]: "0.55s" }}>
              {doc.description}
            </p>

            <ul className="lg-rise mt-8 flex flex-wrap gap-2.5 text-[0.78rem] font-semibold text-[#14532d] sm:text-sm" style={{ ["--d" as string]: "0.7s" }}>
              {[`${doc.sections.length} sections`, `${minutes} min read`, "Netkathir Technologies Pvt. Ltd."].map((c) => (
                <li key={c} className="inline-flex items-center gap-2 rounded-full border border-[#14532d]/10 bg-white px-3.5 py-1.5 shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#eab308]" />
                  {c}
                </li>
              ))}
            </ul>

            <a href={`#${items[0].id}`} className="lg-rise group mt-10 hidden items-center gap-3 font-mono text-[0.7rem] uppercase tracking-[0.3em] text-[#14532d]/70 transition-colors hover:text-[#14532d] lg:inline-flex" style={{ ["--d" as string]: "0.9s" }}>
              <span className="relative grid h-11 w-7 place-items-start justify-center rounded-full border-2 border-[#14532d]/25 pt-2">
                <span className="lgx-wheel h-2 w-1 rounded-full bg-[#16a34a]" />
              </span>
              Scroll to read
            </a>
          </div>

          {/* each document has its own hero object: Privacy = a data vault, Terms = a signed document stack */}
          {privacy ? (
            <PrivacyVault />
          ) : (
          /* the document stack: sheets fan apart and tilt as the hero scrolls away (--hp: 0 → 1) */
          <div aria-hidden className="lgx-stack lg-rise relative mx-auto h-[17rem] w-[14rem] sm:h-[22rem] sm:w-[18rem] lg:h-[30rem] lg:w-[24rem]" style={{ ["--d" as string]: "0.35s" }}>
            <span className="lgx-glow absolute -inset-16 rounded-full bg-[radial-gradient(circle,rgba(250,204,21,0.30),rgba(34,197,94,0.16)_45%,transparent_70%)]" />
            {/* back sheets: the other document peeking out behind */}
            {[2, 1].map((n) => (
              <span key={n} className="lgx-sheet absolute inset-0 overflow-hidden rounded-[1.6rem] border border-[#14532d]/10 bg-[#fbfdfb] shadow-[0_40px_80px_-40px_rgba(20,83,45,0.6)]" style={{ ["--n" as string]: n }}>
                <span className="block h-[14%] bg-gradient-to-r from-[#ecfdf3] to-[#fefce8]" />
                <span className="block p-[7%]">
                  {Array.from({ length: 8 }, (_, k) => (
                    <span key={k} className="mb-[4.5%] block h-[0.4rem] rounded-full bg-[#14532d]/[0.07]" style={{ width: `${[88, 72, 94, 66, 90, 80, 58, 84][k]}%` }} />
                  ))}
                </span>
              </span>
            ))}

            {/* front sheet: a live preview of this very document (sized in container units, so it scales as one piece) */}
            <span className="lgx-sheet lgx-doc absolute inset-0 flex flex-col overflow-hidden rounded-[1.6rem] border border-[#14532d]/10 bg-white shadow-[0_50px_90px_-40px_rgba(20,83,45,0.65)]" style={{ ["--n" as string]: 0 }}>
              {/* letterhead */}
              <span className="relative flex items-center justify-between gap-[0.6em] bg-gradient-to-r from-[#0b3d20] via-[#14532d] to-[#15803d] px-[1.4em] py-[1em]">
                <span className="flex min-w-0 items-center gap-[0.6em]">
                  <span className="grid h-[2.6em] w-[2.6em] shrink-0 place-items-center rounded-[0.7em] bg-white shadow-[0_6px_14px_-6px_rgba(0,0,0,0.5)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/images/brand/netkathir-emblem.webp" alt="" className="h-[78%] w-[78%] object-contain" />
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate text-[1.05em] font-bold text-white">Netkathir</span>
                    <span className="block truncate text-[0.68em] font-medium tracking-wide text-[#bbf7d0]">Technologies Pvt. Ltd.</span>
                  </span>
                </span>
                <span className="grid h-[2.6em] w-[2.6em] shrink-0 place-items-center rounded-full bg-white p-[0.25em] shadow-[0_6px_14px_-6px_rgba(0,0,0,0.5)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/brand/iso-27001-badge.webp" alt="" className="h-full w-full object-contain" />
                </span>
                <span className="lgx-doc-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
              </span>

              <span className="flex flex-1 flex-col px-[1.4em] pb-[1.2em] pt-[1.1em]">
                <span className="font-mono text-[0.6em] font-bold uppercase tracking-[0.28em] text-[#16a34a]">Legal document</span>
                <span className="mt-[0.2em] text-[1.45em] font-bold leading-tight tracking-tight text-[#0a2417]">{doc.label}</span>
                <span className="mt-[0.7em] block h-[2px] w-[3em] rounded bg-gradient-to-r from-[#22c55e] to-[#eab308]" />

                {/* the real contents of this page; each line ticks in, and a highlight scans down the list */}
                <span className="relative mt-[1em] flex flex-col gap-[0.62em]">
                  <span className="lgx-doc-scan pointer-events-none absolute -inset-x-[0.5em] top-0 h-[1.6em] rounded-[0.5em] bg-[#ecfdf3]" />
                  {doc.sections.slice(0, 6).map((s, k) => (
                    <span key={s.title} className="lgx-doc-row relative flex items-center gap-[0.55em]" style={{ ["--k" as string]: k }}>
                      <span className="lgx-doc-tick grid h-[1.15em] w-[1.15em] shrink-0 place-items-center rounded-full bg-[#16a34a] text-white">
                        <Icon d={I.check} className="h-[0.7em] w-[0.7em]" />
                      </span>
                      <span className="font-mono text-[0.62em] text-[#0a2417]/35">{pad(k + 1)}</span>
                      <span className="truncate text-[0.78em] font-medium text-[#0a2417]/80">{s.title}</span>
                    </span>
                  ))}
                  {doc.sections.length > 6 && <span className="pl-[1.7em] text-[0.68em] font-semibold text-[#16a34a]">+ {doc.sections.length - 6} more sections</span>}
                </span>

                {/* approval line (the seal badge sits on the free bottom-right corner) */}
                <span className="mt-auto block border-t border-dashed border-[#14532d]/15 pr-[38%] pt-[0.8em]">
                  <svg viewBox="0 0 120 30" className="lgx-doc-sign h-[1.9em] w-auto text-[#14532d]" fill="none" aria-hidden>
                    <path d="M3 22c8-14 14-16 15-9s-4 12 1 9 9-15 13-12-2 12 3 11 7-9 11-8 1 7 5 7 9-6 14-7 6 4 11 3 12-5 19-6 12 1 19-1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" pathLength={1} />
                  </svg>
                  <span className="block truncate text-[0.58em] font-semibold uppercase tracking-[0.2em] text-[#0a2417]/45">Netkathir Technologies</span>
                </span>
              </span>
            </span>
            {/* seal */}
            <span className="lgx-seal absolute -bottom-8 -right-6 z-10 grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-[#14532d] via-[#16a34a] to-[#eab308] text-white shadow-[0_24px_50px_-18px_rgba(20,83,45,0.9)] sm:h-28 sm:w-28 lg:-right-10 lg:h-32 lg:w-32">
              <svg viewBox="0 0 100 100" className="lgx-seal-ring absolute inset-1.5 h-[calc(100%-0.75rem)] w-[calc(100%-0.75rem)]">
                <defs>
                  <path id={`lgx-c-${doc.slug}`} d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" />
                </defs>
                <text fill="rgba(255,255,255,0.85)" fontSize="9.5" fontWeight="700" letterSpacing="3.2">
                  <textPath href={`#lgx-c-${doc.slug}`}>NETKATHIR · TERMS · NETKATHIR · TERMS ·</textPath>
                </text>
              </svg>
              <Icon d={heroIcon} className="relative h-9 w-9 text-[#fde68a] lg:h-11 lg:w-11" />
            </span>
          </div>
          )}
        </div>
      </section>

      {/* ───────────────────────── at a glance ───────────────────────── */}
      <section data-nolift className="relative px-4 pb-6 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-5 flex items-center gap-4">
            <p className="font-mono text-[0.7rem] font-bold uppercase tracking-[0.3em] text-[#15803d]">At a glance</p>
            <span data-lgx-draw className="lgx-draw h-px flex-1 origin-left bg-gradient-to-r from-[#16a34a]/50 to-transparent" />
          </div>
          <ul className="lgx-glances grid gap-4 sm:gap-5 md:grid-cols-3">
            {doc.highlights.map((h, i) => {
              const tint = GLANCE_TINTS[i % GLANCE_TINTS.length];
              return (
                <li
                  key={h}
                  data-lgx-reveal
                  className="lgx-glance group relative overflow-hidden rounded-[1.6rem] border border-[#14532d]/10 bg-white p-6 shadow-[0_30px_60px_-40px_rgba(20,83,45,0.55)] sm:p-7"
                  style={{ ["--i" as string]: i, ["--tint" as string]: tint }}
                >
                  {/* travelling gradient border on hover */}
                  <span aria-hidden className="lgx-glance-border pointer-events-none absolute inset-0 rounded-[inherit]" />
                  {/* the card's own colour, breathing in the corner */}
                  <span aria-hidden className="lgx-glance-tint pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full" />
                  <span aria-hidden className="lgx-glance-num pointer-events-none absolute -right-1 -top-5 select-none font-display text-[6.5rem] font-bold leading-none">{pad(i + 1)}</span>

                  <span className="relative flex items-center gap-3.5">
                    <span className="lgx-glance-icon relative grid h-14 w-14 shrink-0 place-items-center">
                      <svg viewBox="0 0 56 56" className="absolute inset-0 h-full w-full -rotate-90" fill="none" aria-hidden>
                        <circle cx="28" cy="28" r="26" stroke="rgba(20,83,45,0.08)" strokeWidth="2" />
                        <circle className="lgx-glance-ring" cx="28" cy="28" r="26" stroke="var(--tint)" strokeWidth="2.5" strokeLinecap="round" pathLength={1} />
                      </svg>
                      <span className="lgx-glance-disc grid h-11 w-11 place-items-center rounded-full">
                        <svg viewBox="0 0 24 24" className="lgx-glance-glyph h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d={GLANCE_ICONS[doc.slug]?.[i] ?? I.check} pathLength={1} />
                        </svg>
                      </span>
                    </span>
                    <span className="font-mono text-[0.66rem] font-bold uppercase tracking-[0.3em] text-[#0a2417]/40">Key point {pad(i + 1)}</span>
                  </span>

                  <span className="relative mt-5 block max-w-[17rem] text-[1.08rem] font-semibold leading-snug text-[#0a2417]">{h}</span>
                  <span aria-hidden className="relative mt-6 block h-[3px] overflow-hidden rounded-full bg-[#14532d]/[0.07]">
                    <span className="lgx-glance-bar absolute inset-0 origin-left rounded-full" />
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ───────────────────────── reading area ───────────────────────── */}
      <section data-nolift className="relative pb-14 pt-10 md:pb-20 md:pt-16">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-6 px-4 sm:px-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-14">
          <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start">
            <LegalRail items={items} minutes={minutes} />
          </aside>

          <div className="min-w-0 space-y-5 sm:space-y-7">
            {doc.sections.map((s, i) => {
              const end = i === last;
              return (
                <article
                  key={s.title}
                  id={items[i].id}
                  data-lgx-chapter
                  data-lgx-reveal
                  style={{ ["--tc" as string]: TILE_COLORS[i % TILE_COLORS.length][0], ["--tc2" as string]: TILE_COLORS[i % TILE_COLORS.length][1] }}
                  className={`lgx-chapter group relative scroll-mt-28 overflow-hidden rounded-[1.6rem] sm:rounded-[2rem] ${
                    end
                      ? "lgx-end border border-[#16a34a]/20 bg-[linear-gradient(135deg,#ecfdf3_0%,#ffffff_48%,#fefce8_100%)] p-6 shadow-[0_40px_90px_-46px_rgba(20,83,45,0.65)] sm:p-10 lg:p-12"
                      : "border border-[#14532d]/10 bg-white p-6 shadow-[0_26px_60px_-40px_rgba(20,83,45,0.55)] sm:p-10 lg:p-12"
                  }`}
                >
                  {end && (
                    <>
                      {/* contact card backdrop: soft dot grid, a breathing glow and slow green rings */}
                      <span aria-hidden className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(rgba(22,163,74,0.16)_1.1px,transparent_1.3px)] [background-size:24px_24px] [mask-image:linear-gradient(120deg,transparent_25%,#000_80%)]" />
                      <span aria-hidden className="lgx-next-glow pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(250,204,21,0.22),transparent_70%)]" />
                      <span aria-hidden className="pointer-events-none absolute -bottom-44 -right-44 hidden h-[28rem] w-[28rem] sm:block">
                        <span className="absolute inset-0 rounded-full border border-[#16a34a]/15" />
                        <span className="absolute inset-12 rounded-full border border-dashed border-[#16a34a]/25 [animation:lgx-spin_40s_linear_infinite]" />
                        <span className="lgx-arc absolute inset-12 rounded-full" />
                        <span className="absolute inset-24 rounded-full border border-[#eab308]/25" />
                      </span>
                    </>
                  )}
                  {/* oversized outline number, drifts against the scroll */}
                  <span aria-hidden className={`lgx-num pointer-events-none absolute -right-2 -top-6 select-none font-display text-[7rem] font-bold leading-none sm:text-[10rem]`}>
                    {pad(i + 1)}
                  </span>

                  <div className="relative">
                    <div className="flex items-center gap-4">
                      {/* icon tile: mint at rest, the icon draws itself in on arrival; the section being read turns it deep
                          green with a light ring travelling round it */}
                      <span className="lgx-tile relative h-12 w-12 shrink-0 sm:h-14 sm:w-14">
                        <span aria-hidden className="lgx-tile-ring absolute -inset-[5px] rounded-[1.2rem]" />
                        <span className="lgx-tile-face relative grid h-full w-full place-items-center overflow-hidden rounded-2xl">
                          <span aria-hidden className="lgx-tile-fill absolute inset-0" />
                          <svg viewBox="0 0 24 24" className="lgx-tile-icon relative h-6 w-6 sm:h-7 sm:w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                            <path d={ICON_BY_TITLE[s.title] ?? I.doc} pathLength={1} />
                          </svg>
                        </span>
                      </span>
                      <p className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.3em] text-[color:var(--tc,#16a34a)]">
                        Section {pad(i + 1)} <span className="opacity-40">/ {pad(doc.sections.length)}</span>
                      </p>
                    </div>

                    <h2 className={`mt-5 max-w-3xl font-display text-[clamp(1.6rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#0a2417]`}>
                      {s.title.split(" ").map((w, k) => (
                        <span key={k} className="mr-[0.25em] inline-block overflow-hidden pb-[0.08em] align-bottom">
                          <span className="lgx-hword inline-block" style={{ ["--k" as string]: k }}>{w}</span>
                        </span>
                      ))}
                    </h2>

                    <span aria-hidden className={`lgx-rule mt-5 block h-[2px] w-full origin-left rounded lgx-rule-c`} />

                    <p className={`lgx-body mt-6 max-w-3xl text-[1.02rem] leading-[1.9] sm:text-[1.1rem] text-[#0a2417]/75`}>{s.text}</p>

                    {s.title === "Cookies and Analytics" && (
                      <CookieSettingsButton className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#14532d] to-[#16a34a] px-5 py-3 text-sm font-bold text-white shadow-[0_14px_30px_-14px_rgba(20,83,45,0.9)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_36px_-14px_rgba(20,83,45,0.9)]">
                        <Icon d={I.cookie} className="h-4 w-4" />
                        Manage cookie preferences
                      </CookieSettingsButton>
                    )}

                    {end && (
                      <div className="relative z-10 mt-9 grid gap-3 sm:grid-cols-2 sm:gap-4">
                        {[
                          { href: "/contact", label: "Write to us", value: "Contact page", d: I.arrow, primary: true },
                          { href: `mailto:${SITE.email}`, label: "Email", value: SITE.email, d: I.mail },
                          { href: `tel:${SITE.phones[1].replace(/[^+\d]/g, "")}`, label: "Call", value: SITE.phones[1], d: I.phone },
                        ].map((c) => {
                          const inner = (
                            <>
                              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition-all duration-500 group-hover/c:scale-110 group-hover/c:-rotate-6 ${c.primary ? "bg-white/15 text-white ring-1 ring-white/30" : "bg-[#ecfdf3] text-[#15803d] ring-1 ring-[#16a34a]/20 group-hover/c:bg-[#16a34a] group-hover/c:text-white"}`}>
                                <Icon d={c.d} className="h-[1.1rem] w-[1.1rem]" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className={`block font-mono text-[0.62rem] font-bold uppercase tracking-[0.25em] ${c.primary ? "text-[#bbf7d0]" : "text-[#16a34a]"}`}>{c.label}</span>
                                <span className={`mt-0.5 block truncate text-[0.95rem] font-bold ${c.primary ? "text-white" : "text-[#0a2417]"}`}>{c.value}</span>
                              </span>
                              <span aria-hidden className={`text-lg transition-all duration-500 group-hover/c:translate-x-1 ${c.primary ? "text-[#fde68a]" : "text-[#0a2417]/30 group-hover/c:text-[#16a34a]"}`}>→</span>
                            </>
                          );
                          // the primary action spans the row; email + phone share the next row, so neither value is cut off
                          const cls = `group/c flex min-w-0 items-center gap-3.5 rounded-2xl p-3 pr-5 transition-all duration-500 hover:-translate-y-1 ${c.primary ? "sm:col-span-2" : ""} ${
                            c.primary
                              ? "bg-[linear-gradient(110deg,#14532d,#16a34a_60%,#22c55e)] shadow-[0_20px_40px_-18px_rgba(20,83,45,0.85)] hover:shadow-[0_26px_46px_-18px_rgba(20,83,45,0.95)]"
                              : "border border-[#14532d]/10 bg-white shadow-[0_14px_30px_-22px_rgba(20,83,45,0.6)] hover:border-[#16a34a]/35"
                          }`;
                          return c.primary ? (
                            <Link key={c.label} href={c.href} className={cls}>{inner}</Link>
                          ) : (
                            <a key={c.label} href={c.href} className={cls}>{inner}</a>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───────────────────────── the other document ───────────────────────── */}
      <section data-nolift className="relative px-4 pb-16 sm:px-6 md:pb-24">
        <Link
          href={other.href}
          data-lgx-reveal
          className="lgx-next group relative mx-auto block max-w-7xl overflow-hidden rounded-[2rem] border border-[#16a34a]/15 bg-[linear-gradient(120deg,#fefce8_0%,#ffffff_40%,#ecfdf3_100%)] shadow-[0_50px_100px_-60px_rgba(20,83,45,0.7)] sm:rounded-[2.5rem]"
          aria-label={`Also read: ${other.label}`}
        >
          <span aria-hidden className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(rgba(22,163,74,0.16)_1.1px,transparent_1.3px)] [background-size:30px_30px] [mask-image:radial-gradient(ellipse_at_50%_50%,#000,transparent_75%)]" />
          <span aria-hidden className="lgx-next-glow pointer-events-none absolute -left-20 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(250,204,21,0.26),transparent_70%)]" />

          <span className="relative flex flex-col gap-6 px-6 pb-4 pt-8 sm:flex-row sm:items-end sm:justify-between sm:px-12 sm:pt-12">
            <span>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#16a34a]/15 bg-white px-3.5 py-1.5 font-mono text-[0.68rem] font-bold uppercase tracking-[0.3em] text-[#15803d] shadow-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-[#fde68a] shadow-[0_0_10px_#facc15]" />
                Also read
              </span>
              <span className="mt-4 block max-w-md text-[0.98rem] leading-relaxed text-[#0a2417]/65">
                {other.description}
              </span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-3 self-start rounded-full bg-[linear-gradient(110deg,#14532d,#16a34a)] py-2 pl-6 pr-2 text-sm font-bold text-white shadow-[0_18px_40px_-16px_rgba(20,83,45,0.85)] transition-all duration-500 group-hover:shadow-[0_24px_46px_-16px_rgba(20,83,45,0.95)] sm:self-auto">
              Read the {other.label}
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-[#14532d] transition-transform duration-500 group-hover:translate-x-1 group-hover:-rotate-45">
                <Icon d={I.arrow} className="h-4 w-4" />
              </span>
            </span>
          </span>

          {/* scroll-driven marquee: solid and outlined titles alternate */}
          <span aria-hidden className="relative block overflow-hidden py-6 sm:py-10">
            <span data-lgx-marquee className="lgx-marquee flex w-max items-center gap-[0.45em] whitespace-nowrap font-display text-[clamp(3rem,9vw,8rem)] font-semibold leading-none tracking-[-0.035em]">
              {Array.from({ length: 6 }, (_, k) => (
                <span key={k} className="flex items-center gap-[0.45em]">
                  <span className={k % 2 ? "lgx-outline" : "lgx-grad"}>{other.label}</span>
                  <span className="lgx-star inline-block h-[0.4em] w-[0.4em] text-[#eab308]">
                    <svg viewBox="0 0 24 24" className="h-full w-full" fill="currentColor"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" /></svg>
                  </span>
                </span>
              ))}
            </span>
          </span>
        </Link>
      </section>
    </div>
  );
}
