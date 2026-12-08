import { CLIENTS, IMAGES, SERVICE_GROUPS } from "@/lib/data";

/**
 * Right-hand artwork for the Services, Products and Projects headers. Each page has its own motion:
 *  - Services: a tilted 3D orbit, the five disciplines circling a counter
 *  - Products: three real app screens floating in a fan
 *  - Projects: a conveyor of client logos running up and down in opposite columns
 * Pure CSS (transform + opacity), server-rendered.
 */
const DECK = [
  { t: "AI & GenAI", img: IMAGES.heroes.services, c: "#16a34a", d: "M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4L12 3z" },
  { t: "Enterprise Software", img: IMAGES.heroes.products, c: "#d97706", d: "M8 7l-5 5 5 5m8-10 5 5-5 5M14 4l-4 16" },
  { t: "Cloud & DevOps", img: IMAGES.heroes.projects, c: "#0e7490", d: "M7 18a4 4 0 0 1-.6-7.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9H7z" },
  { t: "Digital Transformation", img: IMAGES.heroes.about, c: "#7c3aed", d: "M4 18l6-6 4 4 6-8M14 8h6v6" },
  { t: "Digital Marketing", img: IMAGES.heroes.contact, c: "#e11d48", d: "M3 11v3l12 5V6L3 11zM15 8a4 4 0 0 1 0 8M7 14v5" },
];

/** Services: a deck of the five disciplines. The front card slides away to the back every few seconds and the rest step forward,
    so the visitor keeps seeing each discipline in turn. Transform + opacity only. */
export function ServicesArt() {
  return (
    <div aria-hidden className="pa-enter relative mx-auto aspect-[5/3] w-full">
      <span className="pa-sun absolute left-[46%] top-1/2 aspect-square w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(250,204,21,0.24),rgba(34,197,94,0.12)_65%,transparent)]" />
      <div className="absolute inset-y-[9%] left-0 right-[9%]">
        {DECK.map((x, i) => (
          <div key={x.t} className="pa-deck" style={{ animationDelay: `${i === 0 ? 0 : -(DECK.length - i) * 3}s`, ["--c" as string]: x.c }}>
            <div className="relative h-full overflow-hidden rounded-[1.4rem] border border-white bg-[#0a2417] shadow-[0_28px_46px_-22px_rgba(10,36,23,0.7)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={x.img.replace(".webp", "-card.webp")} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-80" />
              <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,36,23,0.05)_20%,rgba(10,36,23,0.85))]" />
              <span className="absolute inset-x-0 top-0 h-1" style={{ background: x.c }} />
              <span className="absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-xl text-white shadow-lg" style={{ background: x.c }}>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d={x.d} /></svg>
              </span>
              <span className="absolute right-4 top-4 font-mono text-[0.6rem] font-bold uppercase tracking-[0.2em] text-white/80">0{i + 1} / 05</span>
              <span className="absolute inset-x-4 bottom-4 block">
                <span className="block font-display text-[1.35rem] font-semibold leading-tight text-white">{x.t}</span>
                <span className="mt-1 block font-mono text-[0.6rem] font-bold uppercase tracking-[0.2em] text-white/70">{SERVICE_GROUPS[i].items.length} capabilities</span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const PHONES = [
  { src: "/images/HRMS/HRMS_mobile01-540.webp", t: "HRMS", c: "#7c3aed", cls: "left-[6%] top-[14%] w-[27%] -rotate-[8deg]", d: "-1.2s" },
  { src: "/images/gobyt/explore-540.webp", t: "GoByt", c: "#ff6a00", cls: "left-1/2 top-0 w-[31%] -translate-x-1/2 z-10", d: "0s" },
  { src: "/images/garage-bill/GB_mobile_view01-540.webp", t: "Garage Bill", c: "#15803d", cls: "right-[6%] top-[14%] w-[27%] rotate-[8deg]", d: "-2.4s" },
];

export function ProductsArt() {
  return (
    <div aria-hidden className="pa-enter relative mx-auto aspect-[5/3] w-full">
      <span className="absolute inset-x-[4%] bottom-[2%] h-[26%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(10,36,23,0.22),transparent)]" />
      <span className="pa-sun absolute left-1/2 top-[44%] aspect-square w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(250,204,21,0.28),rgba(34,197,94,0.14)_65%,transparent)]" />
      {PHONES.map((p) => (
        <div key={p.t} className={`absolute ${p.cls}`}>
          <div className="pa-rise" style={{ ["--k" as string]: PHONES.indexOf(p) }}>
          <div className="pa-float" style={{ animationDelay: p.d }}>
            <div className="rounded-[1.1rem] bg-[#0b1b2b] p-[3px] shadow-[0_26px_40px_-18px_rgba(10,36,23,0.65)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt="" width={270} height={480} loading="lazy" decoding="async" className="block aspect-[9/16] w-full rounded-[0.95rem] object-cover object-top" />
            </div>
            <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-0.5 font-mono text-[0.55rem] font-bold uppercase tracking-[0.16em] text-white shadow-md" style={{ background: p.c }}>{p.t}</span>
          </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProjectsArt() {
  const cols = [0, 1, 2].map((c) => CLIENTS.filter((_, i) => i % 3 === c).slice(0, 7));
  return (
    <div aria-hidden className="pa-enter pa-conv relative mx-auto aspect-[5/3] w-full overflow-hidden rounded-[2rem]">
      <div className="absolute inset-0 grid grid-cols-3 gap-3 px-[6%]">
        {cols.map((list, c) => (
          <div key={c} className="pa-rise relative overflow-hidden" style={{ ["--k" as string]: c }}>
            <div className={`pa-col flex flex-col gap-3 ${c === 1 ? "pa-col-down" : "pa-col-up"}`} style={{ animationDuration: `${26 + c * 4}s` }}>
              {[...list, ...list].map((cl, i) => (
                <span key={i} className="block h-[4.4rem] shrink-0 overflow-hidden rounded-2xl border border-white bg-white p-3 shadow-[0_16px_30px_-20px_rgba(20,83,45,0.6)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cl.logo} alt="" loading="lazy" decoding="async" className="block h-full w-full object-contain" />
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
