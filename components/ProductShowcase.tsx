"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SkipBars, hintSkip } from "@/components/Flight";

gsap.registerPlugin(ScrollTrigger);

export type ProductCard = {
  name: string;
  status: string;
  text: string;
  img: string;
  phone: string;
  href: string;
  tags: string[];
  accent: string;
  logo?: string; // product mark; falls back to an initial
  lockup?: string; // HRMS: Netkathir icon + name + HRMS badge, with this tagline (same as the Products page)
  boxed?: boolean; // the logo is a screenshot crop on a light background, so sit it on a white plate
  wordmark?: boolean; // the logo already carries the name, so show it alone
  ratio: number; // screenshot width / height
  tint: string; // hex, the section's colour while this product is on screen
};

/**
 * Home products as one pinned, scroll-driven showcase: as you scroll, each product's screen scrolls inside a browser window,
 * then hands over to the next (the page tint, the headline, the phone and the progress all move with it).
 * Phones and reduced motion get a plain list of cards.
 */
function Mark({ c, size }: { c: ProductCard; size: string }) {
  return c.logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={c.logo} alt="" aria-hidden className={`${size} shrink-0 rounded-[22%] bg-white object-contain p-1.5 shadow-[0_8px_20px_-10px_rgba(10,36,23,0.5)] ring-1 ring-black/5`} />
  ) : (
    <span aria-hidden className={`${size} grid shrink-0 place-items-center rounded-[22%] font-display text-white shadow-[0_8px_20px_-10px_rgba(10,36,23,0.5)]`} style={{ background: c.accent }}>{c.name[0]}</span>
  );
}

function Lockup({ line, small }: { line: string; small?: boolean }) {
  // same lockup as the HRMS story on /products (the heading resets keep it from inheriting the title's tight tracking)
  return (
    <span className="flex min-w-0 w-fit max-w-full items-center gap-2.5 rounded-[1.4rem] bg-white p-2.5 pr-4 font-sans text-base font-normal normal-case leading-normal tracking-normal shadow-[0_24px_50px_-26px_rgba(10,36,23,0.5)] sm:gap-4 sm:rounded-[1.6rem] sm:p-3 sm:pr-6">
      <span className={`grid shrink-0 place-items-center rounded-[1rem] border border-[#0a2417]/10 bg-white p-1.5 shadow-sm sm:rounded-[1.1rem] sm:p-2 ${small ? "h-12 w-12 sm:h-14 sm:w-14" : "h-14 w-14 sm:h-[4.5rem] sm:w-[4.5rem]"}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/brand/netkathir-icon-128.webp" alt="" className="h-full w-full object-contain" />
      </span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className={`font-display text-[clamp(1.35rem,5.2vw,1.7rem)] sm:text-[clamp(1.7rem,3vw,2.4rem)] font-extrabold leading-none tracking-tight text-[#0a2417] ${small ? "lg:!text-[1.45rem]" : ""}`}>Netkathir</span>
          <span className="rounded-lg bg-[#16a34a] px-2 py-0.5 font-display text-xs font-extrabold uppercase tracking-wider text-white sm:px-2.5 sm:py-1 sm:text-base">HRMS</span>
        </span>
        <span className="mt-1 block text-[0.78rem] font-semibold leading-snug tracking-normal text-[#0a2417]/60">{line}</span>
      </span>
    </span>
  );
}

export default function ProductShowcase({ cards, soon }: { cards: ProductCard[]; soon: { name: string; tag: string }[] }) {
  const sec = useRef<HTMLElement>(null);
  const goTo = useRef<(i: number) => void>(() => {});
  const rail = useRef<HTMLUListElement>(null);
  const [cur, setCur] = useState(0);

  useEffect(() => {
    const root = sec.current;
    if (!root) return;
    let mm: gsap.MatchMedia | undefined;
    let dead = false;
    const id = window.setTimeout(() => {
      if (dead) return;
      mm = gsap.matchMedia();
      // wide AND tall enough only: between 768 and 1023 the two columns overlap, and under 680px of height the copy is cut off
      mm.add("(min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)", () => {
        const q = (sel: string) => Array.from(root.querySelectorAll<HTMLElement>(sel));
        const screens = q("[data-ps-screen]");
        const shots = q("[data-ps-shot]");
        const copies = q("[data-ps-copy]");
        const phones = q("[data-ps-phone]");
        const tabs = q("[data-ps-tab]");
        const fills = q("[data-ps-fill]");
        const frame = root.querySelector<HTMLElement>("[data-ps-frame]")!;
        const wrap = frame.parentElement as HTMLElement;
        // the browser window takes the shape of the screenshot, so the whole page width always shows (never cropped)
        const hFor = (i: number) => Math.min(wrap.clientHeight, 36 + wrap.clientWidth / cards[i].ratio);
        const topFor = (i: number) => (wrap.clientHeight - hFor(i)) / 2;
        const n = cards.length;
        const seg = 1 / n;
        const H = 0.1; // share of a step used by the hand-over

        gsap.set(root, { backgroundColor: cards[0].tint });
        gsap.set(screens, { autoAlpha: 0, yPercent: 10, scale: 0.95 });
        gsap.set(copies, { autoAlpha: 0, y: 30 });
        gsap.set(phones, { autoAlpha: 0, x: 70, rotate: 4 });
        gsap.set(fills, { scaleX: 0 });
        gsap.set(screens[0], { autoAlpha: 1, yPercent: 0, scale: 1 });
        gsap.set(frame, { height: () => hFor(0), top: () => topFor(0) });
        gsap.set(copies[0], { autoAlpha: 1, y: 0 });
        gsap.set(phones[0], { autoAlpha: 1, x: 0, rotate: 0 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: () => `+=${n * 1100 + 300}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            fastScrollEnd: true,
            invalidateOnRefresh: true,
            onEnter: () => hintSkip(root),
            onEnterBack: () => hintSkip(root),
          },
        });
        tl.to({}, { duration: 1 }, 0);

        cards.forEach((c, i) => {
          const s = i * seg;
          const e = s + seg;
          if (i > 0) {
            tl.to(root, { backgroundColor: c.tint, duration: seg * H * 1.6, ease: "none" }, s - seg * H * 0.2);
            tl.to(screens[i], { autoAlpha: 1, yPercent: 0, scale: 1, duration: seg * H, ease: "power2.out" }, s);
            tl.to(frame, { height: () => hFor(i), top: () => topFor(i), duration: seg * H, ease: "power2.inOut" }, s);
            tl.to(copies[i], { autoAlpha: 1, y: 0, duration: seg * H, ease: "power2.out" }, s + seg * 0.02);
            tl.to(phones[i], { autoAlpha: 1, x: 0, rotate: 0, duration: seg * H * 1.4, ease: "power3.out" }, s + seg * 0.04);
          }
          // the page scrolls inside the browser window for the whole step
          tl.fromTo(shots[i], { y: 0 }, { y: () => -Math.max(0, shots[i].offsetHeight - (hFor(i) - 36)) * 0.7, duration: seg * (i === 0 ? 1 : 1 - H), ease: "none" }, i === 0 ? 0 : s + seg * H);
          tl.to(fills[i], { scaleX: 1, duration: seg, ease: "none" }, s);
          if (i < n - 1) {
            tl.to(screens[i], { autoAlpha: 0, yPercent: -8, scale: 0.97, duration: seg * H, ease: "power2.in" }, e - seg * H);
            tl.to(copies[i], { autoAlpha: 0, y: -26, duration: seg * H * 0.8, ease: "power2.in" }, e - seg * H);
            tl.to(phones[i], { autoAlpha: 0, x: -50, duration: seg * H, ease: "power2.in" }, e - seg * H);
          }
        });

        goTo.current = (i: number) => {
          const st = tl.scrollTrigger;
          if (!st) return;
          const top = st.start + (st.end - st.start) * (i * seg + seg * 0.5);
          const lenis = (window as unknown as { __nkLenis?: { scrollTo: (y: number, o?: { force?: boolean; duration?: number }) => void } }).__nkLenis;
          if (lenis) lenis.scrollTo(top, { force: true, duration: 1.1 });
          else window.scrollTo({ top, behavior: "smooth" });
        };
        let last = -1;
        tl.eventCallback("onUpdate", () => {
          const k = Math.min(n - 1, Math.floor(tl.progress() / seg));
          if (k === last) return;
          last = k;
          tabs.forEach((t, j) => t.setAttribute("data-on", j === k ? "1" : "0"));
        });
      });
    }, 220);
    return () => {
      dead = true;
      window.clearTimeout(id);
      mm?.revert();
    };
  }, [cards]);

  return (
    <div data-pin-wrap>
      <section ref={sec} data-nolift className="relative overflow-hidden bg-white">
        {/* desktop: pinned showcase (wide and tall screens; everything else gets the cards below) */}
        <div className="relative hidden h-screen lg:[@media(min-height:680px)]:block">
          <SkipBars target={sec} align="end" />
          <div className="mx-auto grid h-full max-w-7xl grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-6 overflow-hidden px-5 pb-16 pt-[5.8rem] xl:gap-12 xl:px-6 xl:pb-20 xl:pt-[6.2rem]">
            <div className="flex min-h-0 min-w-0 flex-col">
              <div>
                <p className="inline-flex items-center gap-2 rounded-full border border-[#14532d]/10 bg-white px-3.5 py-1 text-[0.8rem] font-semibold text-[#15803d] shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#eab308]" />
                  Our products
                </p>
                <h2 className="mt-3 font-display text-[clamp(1.45rem,2.2vw,2.2rem)] leading-[1.05] text-[#0a2417]">Software we build and run</h2>
              </div>

              {/* the three products as tabs; the active one fills with its colour and shows its progress */}
              <ol role="tablist" className="mt-5 flex w-full max-w-[30rem] border-b border-[#0a2417]/15">
                {cards.map((c, i) => (
                  <li key={c.name} role="presentation" className="flex-1">
                    <button
                      type="button"
                      role="tab"
                      data-ps-tab
                      data-on={i === 0 ? "1" : "0"}
                      onClick={() => goTo.current(i)}
                      aria-label={`Show ${c.name}`}
                      style={{ ["--ac" as string]: c.accent }}
                      className="relative -mb-px flex w-full items-center justify-center gap-2 overflow-hidden rounded-t-xl border border-b-0 border-transparent px-3 py-2.5 text-[0.9rem] font-semibold text-[#0a2417]/55 transition-colors duration-300 hover:bg-white/50 hover:text-[#0a2417] data-[on='1']:border-[#0a2417]/15 data-[on='1']:bg-white data-[on='1']:text-[var(--ac)] data-[on='1']:shadow-[0_-8px_20px_-14px_rgba(10,36,23,0.5)]"
                    >
                      <span className="absolute inset-x-0 top-0 h-[3px] bg-[var(--ac)] opacity-0 transition-opacity data-[on]:opacity-100 [[data-on='1']>&]:opacity-100" />
                      <span className="relative">{c.name}</span>
                      <span className="absolute inset-x-0 bottom-0 block h-[2px] overflow-hidden bg-current/10">
                        <span data-ps-fill className="block h-full origin-left bg-current" />
                      </span>
                    </button>
                  </li>
                ))}
              </ol>

              <div className="relative mt-4 min-h-0 flex-1 overflow-hidden">
                {cards.map((c, i) => (
                  <div key={c.name} data-ps-copy className="absolute inset-0 flex flex-col justify-center overflow-hidden">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                      <span className="font-mono text-xs font-bold tracking-[0.25em]" style={{ color: c.accent }}>0{i + 1} / 0{cards.length}</span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-[0.66rem] font-bold uppercase tracking-wider text-[#15803d]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#16a34a]" />
                        {c.status}
                      </span>
                    </div>
                    <h3 className="mt-2 flex max-w-full items-center gap-3 font-display text-[clamp(1.85rem,3.4vw,3.4rem)] leading-[0.95] text-[#0a2417] xl:mt-3 xl:gap-4">
                      {c.lockup ? (
                        <Lockup line={c.lockup} />
                      ) : c.wordmark && c.logo ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={c.logo} alt={c.name} className={c.boxed ? "h-[1.35em] w-auto max-w-full rounded-2xl bg-white object-contain shadow-[0_10px_24px_-12px_rgba(10,36,23,0.45)] ring-1 ring-black/5" : "h-[1.65em] w-auto max-w-full object-contain object-left"} />
                        </>
                      ) : (
                        <>
                          <Mark c={c} size="h-[1.15em] w-[1.15em] text-[0.85em]" />
                          {c.name}
                        </>
                      )}
                    </h3>
                    <p className="mt-2 max-w-md text-[0.92rem] leading-relaxed text-[#0a2417]/70 xl:mt-3 xl:text-[1rem]">{c.text}</p>
                    <span className="mt-3 hidden flex-wrap gap-2 xl:flex [@media(max-height:760px)]:!hidden">
                      {c.tags.map((t) => (
                        <span key={t} className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-[#0a2417]/70 ring-1 ring-[#0a2417]/10">{t}</span>
                      ))}
                    </span>
                    <Link href={c.href} className="mt-4 inline-flex w-fit max-w-full items-center gap-3 rounded-full py-2 pl-5 pr-2 text-[0.9rem] font-semibold text-white xl:mt-5 xl:pl-6 xl:text-[0.95rem]" style={{ background: `linear-gradient(110deg, ${c.accent}, color-mix(in srgb, ${c.accent} 70%, #000))`, boxShadow: `0 16px 28px -16px ${c.accent}` }}>
                      Explore {c.name}
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-white/95 xl:h-9 xl:w-9" style={{ color: c.accent }} aria-hidden>→</span>
                    </Link>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                <Link href="/products" className="font-semibold text-[#15803d] underline-offset-4 hover:underline">Explore all products →</Link>
                {soon.map((p) => (
                  <span key={p.name} className="inline-flex items-center gap-2 text-[#0a2417]/65">
                    <span className="rounded-full bg-[#eab308]/20 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-widest text-[#a16207]">{p.tag}</span>
                    {p.name}
                  </span>
                ))}
              </div>
            </div>

            {/* right: browser window + phone (kept inside the column so it never covers the copy) */}
            <div className="relative min-h-0 min-w-0 overflow-hidden pr-1">
              <div data-ps-frame className="absolute inset-x-0 top-0 bottom-2 overflow-hidden rounded-[1.4rem] bg-white shadow-[0_40px_80px_-40px_rgba(10,36,23,0.6)] ring-1 ring-black/[0.06] xl:rounded-[1.6rem]">
                <div className="flex h-9 items-center gap-1.5 border-b border-black/5 bg-[#f6f8f7] px-4">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#f87171]" /><span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]" /><span className="h-2.5 w-2.5 rounded-full bg-[#4ade80]" />
                  <span className="ml-4 h-5 w-40 max-w-[45%] rounded-full bg-black/[0.05] xl:w-56" />
                </div>
                <div className="absolute inset-x-0 bottom-0 top-9 overflow-hidden">
                  {cards.map((c) => (
                    <div key={c.name} data-ps-screen className="absolute inset-0 overflow-hidden bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img data-ps-shot src={c.img} alt={`${c.name} screen`} loading="lazy" decoding="async" className="block h-auto w-full" />
                    </div>
                  ))}
                </div>
              </div>
              {cards.map((c) => (
                <div key={c.name} data-ps-phone className="pointer-events-none absolute bottom-5 right-1 z-10 w-[20%] min-w-[5.75rem] max-w-[9rem] overflow-hidden rounded-[1.35rem] border-[4px] border-[#0a2417] bg-[#0a2417] shadow-[0_30px_50px_-20px_rgba(10,36,23,0.7)] xl:bottom-8 xl:right-3 xl:max-w-[10rem] xl:border-[5px] [@media(max-height:720px)]:hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.phone} alt="" loading="lazy" decoding="async" className="block aspect-[9/19] w-full object-cover object-top" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* phones / tablets: tabs on top, then swipeable cards. Short wide screens (laptops, zoomed): all three side by side */}
        <div className="py-12 lg:[@media(min-height:680px)]:hidden">
          <div className="mx-auto max-w-7xl px-4 lg:px-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#14532d]/10 bg-white px-4 py-1.5 text-sm font-semibold text-[#15803d] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#eab308]" />
              Our products
            </p>
            <h2 className="mt-4 font-display text-[clamp(1.85rem,7vw,2.6rem)] leading-[1.02] text-[#0a2417]">Software we build and run</h2>
            <div role="tablist" className="mt-5 flex gap-1 border-b border-[#0a2417]/15 lg:hidden">
              {cards.map((c, i) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => rail.current?.scrollTo({ left: i * (rail.current.clientWidth * 0.86 + 16), behavior: "smooth" })}
                  style={{ ["--ac" as string]: c.accent }}
                  data-on={cur === i ? "1" : "0"}
                  role="tab"
                  className="relative -mb-px min-w-0 flex-1 overflow-hidden rounded-t-xl border border-b-0 border-transparent px-1.5 py-2.5 text-center text-[0.78rem] font-semibold leading-tight text-[#0a2417]/55 transition-colors data-[on='1']:border-[#0a2417]/15 data-[on='1']:bg-white data-[on='1']:text-[var(--ac)] sm:text-[0.85rem]"
                >
                  <span className="absolute inset-x-0 top-0 h-[3px] bg-[var(--ac)] opacity-0 [[data-on='1']>&]:opacity-100" />
                  <span className="relative line-clamp-2">{c.name}</span>
                </button>
              ))}
            </div>
          </div>
          <ul
            ref={rail}
            onScroll={(e) => {
              const el = e.currentTarget;
              setCur(Math.max(0, Math.min(cards.length - 1, Math.round(el.scrollLeft / (el.clientWidth * 0.86 + 16)))));
            }}
            className="mx-auto mt-5 flex max-w-7xl snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 [scrollbar-width:none] lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-6"
          >
            {cards.map((c, i) => (
              <li key={c.name} className="w-[min(86%,22rem)] shrink-0 snap-center sm:w-[86%] lg:w-auto lg:min-w-0">
                <div className="flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_24px_50px_-30px_rgba(10,36,23,0.55)] ring-1 ring-[#0a2417]/[0.08]">
                  <div className="relative h-48 overflow-hidden px-4 pt-5 sm:h-52 sm:pt-6" style={{ background: c.tint }}>
                    <div className="h-full overflow-hidden rounded-t-xl bg-white shadow-[0_18px_34px_-18px_rgba(10,36,23,0.5)] ring-1 ring-black/5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={c.img} alt={`${c.name} screen`} loading="lazy" decoding="async" className="block h-full w-full object-cover object-top" />
                    </div>
                    <div className="absolute bottom-0 right-4 w-[26%] overflow-hidden rounded-t-2xl border-4 border-b-0 border-[#0a2417] bg-[#0a2417] shadow-lg">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={c.phone} alt="" loading="lazy" decoding="async" className="block aspect-[9/16] w-full object-cover object-top" />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[0.7rem] font-bold tracking-[0.22em]" style={{ color: c.accent }}>0{i + 1} / 0{cards.length}</span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#16a34a]/10 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-wider text-[#15803d]"><span className="h-1.5 w-1.5 rounded-full bg-[#16a34a]" />{c.status}</span>
                    </div>
                    <h3 className="mt-3 flex items-center gap-3 font-display text-[1.75rem] leading-none text-[#0a2417] sm:text-3xl">
                      {c.lockup ? (
                        <Lockup line={c.lockup} small />
                      ) : c.wordmark && c.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={c.logo} alt={c.name} className={c.boxed ? "h-11 w-auto max-w-full rounded-xl bg-white object-contain shadow-md ring-1 ring-black/5 sm:h-12" : "h-12 w-auto max-w-full object-contain object-left sm:h-14"} />
                      ) : (
                        <>
                          <Mark c={c} size="h-12 w-12 text-xl sm:h-14 sm:w-14 sm:text-2xl" />
                          {c.name}
                        </>
                      )}
                    </h3>
                    <p className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-[#0a2417]/70">{c.text}</p>
                    <span className="mt-3 flex flex-wrap gap-1.5">
                      {c.tags.map((t) => (
                        <span key={t} className="rounded-full bg-[#f3f6f4] px-3 py-1 text-xs font-semibold text-[#0a2417]/70">{t}</span>
                      ))}
                    </span>
                    <Link href={c.href} className="mt-5 inline-flex items-center justify-center gap-2 rounded-full py-3 text-[0.95rem] font-semibold text-white" style={{ background: `linear-gradient(110deg, ${c.accent}, color-mix(in srgb, ${c.accent} 70%, #000))` }}>
                      Explore {c.name} <span aria-hidden>→</span>
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex justify-center gap-1.5 lg:hidden" aria-hidden>
            {cards.map((c, i) => (
              <span key={c.name} className="h-1.5 rounded-full transition-all duration-300" style={{ width: cur === i ? "1.5rem" : "0.375rem", background: cur === i ? c.accent : "rgba(10,36,23,0.2)" }} />
            ))}
          </div>
          <div className="mx-auto mt-5 max-w-7xl px-4 lg:px-6">
            <Link href="/products" className="text-sm font-semibold text-[#15803d]">Explore all products →</Link>
            {soon.map((p) => (
              <p key={p.name} className="mt-3 flex items-center gap-2 rounded-2xl bg-[#f7faf8] px-4 py-3 text-sm text-[#0a2417]/70 ring-1 ring-[#0a2417]/10">
                <span className="rounded-full bg-[#eab308]/20 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-widest text-[#a16207]">{p.tag}</span>
                <b className="font-display text-[#0a2417]">{p.name}</b>
              </p>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
