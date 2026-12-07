"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { AREA_SERVICE, contactHref } from "@/lib/contactLink";
import { TECH_ICONS } from "@/lib/techIcons";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SkipBars, hintSkip } from "@/components/Flight";
import { areaSlug } from "@/lib/areaSlug";
import type { Client } from "@/lib/data";

gsap.registerPlugin(ScrollTrigger);

/* ──────────────────────────────────────────────────────────────
   ServiceReveal — a tile that grows into a full panel as you scroll,
   then each service area opens in turn with its offering details.
   ────────────────────────────────────────────────────────────── */
export type Area = { name: string; blurb: string; items: string[]; tags: string[]; image: string; bg: string; ink: string; accent: string; focus?: string };

/** one icon per discipline, in SERVICE_GROUPS order: AI, Enterprise, Cloud, Digital transformation, Digital marketing, Digital marketing */
const AREA_ICONS = [
  "M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4L12 3zm6 11l.9 2.1L21 17l-2.1.9L18 20l-.9-2.1L15 17l2.1-.9L18 14zM6 15l.7 1.6L8.3 17l-1.6.7L6 19.3l-.7-1.6L3.7 17l1.6-.4L6 15z",
  "M4 21V7l8-4 8 4v14M9 21v-5h6v5M8 10h.01M12 10h.01M16 10h.01M8 13h.01M12 13h.01M16 13h.01",
  "M7 18a5 5 0 0 1-.5-9.98A6.5 6.5 0 0 1 19 9.5a4.25 4.25 0 0 1-.25 8.5H7zm5-9v6m-2.5-2.5L12 15l2.5-2.5",
  "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm3.5-12.5-2 5-5 2 2-5 5-2z",
  "M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zm13.5-1.5a4.5 4.5 0 0 1 0 6m2.7-8.7a8.5 8.5 0 0 1 0 11.4",
];

/** a technology / capability chip: brand mark (or a matching glyph) in its colour, on a white pill */
export function TechChip({ name, ...rest }: { name: string } & React.HTMLAttributes<HTMLSpanElement>) {
  const ic = TECH_ICONS[name];
  return (
    <span {...rest} className={`group/tc inline-flex items-center gap-1.5 rounded-full bg-white py-1 pl-1 pr-3 text-xs font-semibold text-[#0a2417] shadow-[0_6px_16px_-10px_rgba(10,36,23,0.55)] ring-1 ring-[#0a2417]/[0.07] transition-[translate] duration-300 hover:-translate-y-0.5 ${rest.className ?? ""}`}>
      <span className="grid h-6 w-6 place-items-center rounded-full transition-transform duration-500 group-hover/tc:rotate-[-10deg] group-hover/tc:scale-110" style={{ background: ic ? `${ic.color}14` : "#f1f5f2" }}>
        {ic ? (
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden {...(ic.stroke ? { fill: "none", stroke: ic.color, strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const } : { fill: ic.color })}>
            <path d={ic.path} />
          </svg>
        ) : (
          <span className="h-1.5 w-1.5 rounded-full bg-[#16a34a]" />
        )}
      </span>
      {name}
    </span>
  );
}

/** one vivid gradient per discipline, chosen to stand out on that panel's own background */
const AREA_PAL: [string, string][] = [
  ["#0e8f9c", "#22d3ee"], // AI & GenAI: glowing teal-cyan, from the brain
  ["#0284c7", "#38bdf8"], // Enterprise: azure, from the holographic software map
  ["#4f46e5", "#6366f1"], // Cloud & DevOps: deep indigo-blue
  ["#0f766e", "#14b8a6"], // Transformation: glass-and-teal boardroom
  ["#7c3aed", "#3b82f6"], // Digital marketing: violet → blue, from the holo charts
];
/** the panel's own icon per discipline (different from the tab's): robot, server stack, DevOps loop, rocket */
const AREA_HERO_ICONS = [
  "M12 3v3M8 6h8a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3zM9.5 12h.01M14.5 12h.01M9 15.5h6M3 11v3M21 11v3",
  "M4 5h16v5H4zM4 14h16v5H4zM7.5 7.5h.01M7.5 16.5h.01M11 7.5h6M11 16.5h6",
  "M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4zm0 0c2 2.67 4 4 6 4a4 4 0 1 0 0-8c-2 0-4 1.33-6 4z",
  "M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09zM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2zM9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5",
  "M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zm13.5-1.5a4.5 4.5 0 0 1 0 6m2.7-8.7a8.5 8.5 0 0 1 0 11.4",
];

const hexA = (hex: string, a: number) => `${hex}${Math.round(a * 255).toString(16).padStart(2, "0")}`;

export function ServiceReveal({ areas }: { areas: Area[] }) {
  const sec = useRef<HTMLElement>(null);
  const goTo = useRef<(i: number) => void>(() => {});

  useEffect(() => {
    const root = sec.current;
    if (!root) return;
    let mm: gsap.MatchMedia | undefined;
    let dead = false;
    // building these timelines is the heaviest start-up job on the page: let the title reveal at the top play through first
    const heroDelay = window.scrollY < 50 && document.querySelector(".pg-ul") ? 1600 : 220;
    const id = window.setTimeout(() => {
    if (dead) return;
    mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const q = (sel: string) => Array.from(root.querySelectorAll<HTMLElement>(sel));
      const one = (sel: string) => root.querySelector<HTMLElement>(sel)!;
      const panel = one("[data-sr-panel]");
      const groups = q("[data-sr-g]");
      const tabs = q("[data-sr-i]");
      const fills = q("[data-sr-fill]");
      const imgs = q("[data-sr-img]");
      const chips = q("[data-sr-chip]");
      const wipes = q("[data-sr-wipe]");
      const rows = q("[data-sr-row]");
      const head = one("[data-sr-head]");
      const h1 = one("[data-sr-h1]");
      const h2 = one("[data-sr-h2]");
      const kicker = one("[data-sr-kick]");
      const ring = one("[data-sr-ring]");
      const ringIn = one("[data-sr-ringin]");
      const hero = one("[data-sr-hero]");
      const heroLabels = q("[data-sr-herolabel]");
      const imgBox = one("[data-sr-imgbox]");
      const n = groups.length;
      const E = 0.26; // opening: the ring turns a full circle before the tile grows into the panel. Longer so the spin needs more scroll.
      const F = 0.05; // closing: the panel settles away
      const seg = (1 - E - F) / n;
      void head;

      gsap.set(panel, { transformOrigin: "50% 70%", force3D: true });
      gsap.set(groups, { autoAlpha: 0 });
      gsap.set(imgs, { clipPath: "inset(100% 0% 0% 0%)", scale: 1, x: 0, y: 0, xPercent: 0, yPercent: 0, transformOrigin: "50% 50%" });
      gsap.set(chips, { autoAlpha: 0, y: 14 });
      gsap.set(fills, { scaleX: 0 });
      gsap.set(wipes, { clipPath: "circle(0% at 78% 55%)" });
      groups.forEach((g) => {
        gsap.set(g.querySelectorAll("[data-sr-a]"), { y: 14, autoAlpha: 0 });
        gsap.set(g.querySelectorAll("[data-sr-x]"), { y: 10, autoAlpha: 0 });
        gsap.set(g.querySelectorAll("[data-sr-t]"), { autoAlpha: 0 });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${n * 1700 + 2200}`,
          pin: true,
          scrub: 0.4, // a little catch-up so the opening glides instead of stepping with the wheel
          anticipatePin: 1,
          fastScrollEnd: true,
          invalidateOnRefresh: true,
          onEnter: () => hintSkip(root),
          onEnterBack: () => hintSkip(root),
        },
      });
      tl.to({}, { duration: 1 }, 0); // fixes total length at 1

      // opening: the headline splits apart, the giant outlined words slide, and the tile swings up into the panel
      tl.to(kicker, { autoAlpha: 0, y: -30, duration: E * 0.5, ease: "none" }, 0);
      tl.to(h1, { xPercent: -32, scale: 1.12, autoAlpha: 0, ease: "power2.in", duration: E * 0.5 }, 0.005);
      tl.to(h2, { xPercent: 32, scale: 1.12, autoAlpha: 0, ease: "power2.in", duration: E * 0.5 }, 0.005);
      tl.fromTo(rows[0], { xPercent: 6 }, { xPercent: -30, ease: "none", duration: E }, 0);
      tl.fromTo(rows[1], { xPercent: -30 }, { xPercent: 6, ease: "none", duration: E }, 0);
      tl.to(rows, { autoAlpha: 0, duration: E * 0.5, ease: "none" }, E * 0.5);
      // The ring turns one full circle with the scroll (ending with AI & GenAI at the front). That front card then becomes the first
      // panel's picture: one element flies from the ring to the exact frame of the picture in the panel, while the panel opens around it.
      const heroRects = () => {
        const par = ring.parentElement as HTMLElement;
        const pr = par.getBoundingClientRect();
        const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        const k = 1500 / (1500 - 400); // how much the 3D perspective enlarges the card at the front of the ring
        const w0 = 17 * rem * k;
        const h0 = ringIn.offsetHeight * k;
        const ib = imgBox.getBoundingClientRect();
        return {
          from: { x: par.clientWidth / 2 - w0 / 2, y: ring.offsetTop + ring.offsetHeight / 2 - h0 / 2, w: w0, h: h0 },
          to: { x: ib.left - pr.left, y: ib.top - pr.top, w: ib.width, h: ib.height },
        };
      };
      gsap.set(ring, { autoAlpha: 0, scale: 0.55, y: 40 });
      gsap.set(ringIn, { rotateY: 0, rotateX: -6 });
      gsap.set(hero, { autoAlpha: 0, force3D: true });
      gsap.set([ring, ringIn], { force3D: true });
      const T = E * 0.62; // the ring has finished turning, and the hand-over begins
      tl.to(ring, { autoAlpha: 1, scale: 1, y: 0, ease: "power2.out", duration: E * 0.28 }, 0);
      tl.to(ringIn, { rotateY: -360, rotateX: 0, ease: "none", duration: T * 0.9 }, 0); // one full turn, even with the wheel, then a short hold so it is square-on before the hand-over
      tl.set(hero, { autoAlpha: 1, x: () => heroRects().from.x, y: () => heroRects().from.y, width: () => heroRects().from.w, height: () => heroRects().from.h, borderRadius: 22 }, T);
      tl.to(ring, { autoAlpha: 0, duration: E * 0.1, ease: "none" }, T + E * 0.02);
      tl.to(hero, { x: () => heroRects().to.x, y: () => heroRects().to.y, width: () => heroRects().to.w, height: () => heroRects().to.h, borderRadius: 0, ease: "power3.inOut", duration: E * 0.35 }, T);
      tl.to(heroLabels, { autoAlpha: 0, duration: E * 0.15, ease: "none" }, T);
      tl.to(hero, { autoAlpha: 0, duration: 0.004, ease: "none" }, T + E * 0.37);
      // the panel opens from the middle while the picture lands in it
      tl.fromTo(panel, { clipPath: "inset(50% 0% 50% 0% round 1.75rem)" }, { clipPath: "inset(0% 0% 0% 0% round 1.75rem)", ease: "power3.inOut", duration: E * 0.35 }, T);

      groups.forEach((g, i) => {
        const s = E + i * seg;
        const si = i === 0 ? E * 0.62 : s; // the first step's content arrives as the hand-over starts // the first step's content arrives while the panel is still opening
        const a = g.querySelectorAll("[data-sr-a]");
        const xs = g.querySelectorAll("[data-sr-x]");
        const ts = g.querySelectorAll("[data-sr-t]");
        tl.to(panel, { "--sr-ink": areas[i].ink, duration: 0.03, ease: "none" }, s);
        // the next colour ripples out from the picture and floods the panel
        if (i > 0) tl.to(wipes[i - 1], { clipPath: "circle(150% at 78% 55%)", duration: 0.075, ease: "power2.inOut" }, s - 0.012);
        // picture wipes up over the previous one and stays framed on the subject
        tl.to(imgs[i], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.055, ease: "power2.inOut" }, si);
        tl.to(chips[i], { autoAlpha: 1, y: 0, duration: 0.04, ease: "power2.out" }, si + 0.03);
        // text arrives piece by piece; the giant ghost number slides through behind it
        tl.to(g, { autoAlpha: 1, duration: 0.01 }, si);
        tl.to(a, { y: 0, autoAlpha: 1, stagger: 0.006, duration: 0.04, ease: "power2.out" }, si + 0.012);
        tl.to(xs, { y: 0, autoAlpha: 1, stagger: 0.004, duration: 0.04, ease: "power2.out" }, si + 0.03);
        tl.to(ts, { autoAlpha: 1, stagger: 0.003, duration: 0.03, ease: "power2.out" }, si + 0.05);
        tl.to(fills[i], { scaleX: 1, duration: seg, ease: "none" }, s);
        if (i < n - 1) {
          const o = s + seg - 0.045;
          tl.to(xs, { autoAlpha: 0, duration: 0.025, ease: "none" }, o);
          tl.to(a, { autoAlpha: 0, duration: 0.025, ease: "none" }, o);
          tl.to(ts, { autoAlpha: 0, duration: 0.025 }, o);
          tl.to(chips[i], { autoAlpha: 0, duration: 0.025 }, o);
          tl.to(g, { autoAlpha: 0, duration: 0.005 }, s + seg - 0.006);
        }
      });

      // closing: the panel eases back into a rounded card before the page carries on
      tl.to(panel, { scale: 0.94, clipPath: "inset(3% 5% 3% 5% round 3rem)", ease: "power2.in", duration: F }, 1 - F);

      // safety net: on short windows, scale a step's content down just enough that nothing is cut off at the bottom
      const fit = () => {
        q("[data-sr-fit]").forEach((el) => {
          el.style.transform = "";
          const box = el.parentElement as HTMLElement;
          const need = el.offsetHeight;
          const have = box.clientHeight - 12;
          if (need > have && need > 0) el.style.transform = `scale(${Math.max(0.6, have / need)})`;
        });
      };
      fit();
      ScrollTrigger.addEventListener("refreshInit", fit);

      // clicking a tab scrolls to that step (the timeline is scroll-driven, so we aim at its progress)
      goTo.current = (i: number) => {
        const st = tl.scrollTrigger;
        if (!st) return;
        const prog = E + i * seg + seg * 0.45;
        const top = st.start + (st.end - st.start) * prog;
        const lenis = (window as unknown as { __nkLenis?: { scrollTo: (target: number, opts?: { force?: boolean; duration?: number }) => void } }).__nkLenis;
        if (lenis) lenis.scrollTo(top, { force: true, duration: 1.05 });
        else window.scrollTo({ top, behavior: "smooth" });
      };
      let last = -2;
      tl.eventCallback("onUpdate", () => {
        const p = tl.progress();
        const k = p < E ? -1 : Math.min(n - 1, Math.floor((p - E) / seg));
        if (k === last) return;
        last = k;
        tabs.forEach((el, j) => el.setAttribute("data-on", j === k ? "1" : "0"));
      });
      // /services#<discipline>: open straight on that discipline's step (also when the hash changes while already on the page)
      const toHash = () => {
        const i = areas.findIndex((x) => areaSlug(x.name) === decodeURIComponent(window.location.hash.slice(1)));
        if (i >= 0) goTo.current(i);
      };
      const hashTimer = window.setTimeout(toHash, 600);
      window.addEventListener("hashchange", toHash);
      return () => {
        window.clearTimeout(hashTimer);
        window.removeEventListener("hashchange", toHash);
        ScrollTrigger.removeEventListener("refreshInit", fit);
      };
    });
    }, heroDelay);
    return () => {
      dead = true;
      window.clearTimeout(id);
      mm?.revert();
    };
  }, [areas]);

  return (
    <div data-pin-wrap>
      {/* pinned below: React hides this wrapper when the page is kept in the background; GSAP's pin-spacer stays inside it */}
      <section ref={sec} data-nolift className="relative bg-white">
        {/* desktop: pinned expanding panel */}
        <div className="relative hidden h-screen items-center justify-center overflow-hidden px-3 md:flex">
          <SkipBars target={sec} align="end" />
          {/* giant outlined words that slide past behind the small tile */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[6vh] z-0 flex flex-col gap-3 overflow-hidden">
            <div data-sr-row className="whitespace-nowrap will-change-transform font-display text-[clamp(6rem,15vw,14rem)] leading-[0.9] text-transparent [-webkit-text-stroke:2px_rgba(21,128,61,0.2)]">AI &amp; GenAI · Enterprise · Cloud · DevOps · Transformation · AI &amp; GenAI · Enterprise</div>
            <div data-sr-row className="whitespace-nowrap will-change-transform font-display text-[clamp(6rem,15vw,14rem)] leading-[0.9] text-[rgba(21,128,61,0.1)]">Strategy · Build · Automate · Scale · Secure · Support · Strategy · Build · Automate</div>
          </div>
          <div data-sr-head className="pointer-events-none absolute inset-x-0 top-[12vh] z-10 text-center">
            <p data-sr-kick className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-[#15803d]">What we offer</p>
            <h2 className="font-display text-[clamp(2.4rem,5.6vw,5rem)] leading-[1] text-[#0a2417]">
              <span data-sr-h1 className="block will-change-transform">Twenty-seven capabilities.</span>
              <span data-sr-h2 className="block will-change-transform">Five disciplines</span>
            </h2>
          </div>
          {/* the opening: a ring of the five disciplines turns in 3D as you scroll, then the camera flies through it into the first panel */}
          <div data-sr-ring aria-hidden className="pointer-events-none absolute inset-x-0 top-[36vh] z-20 flex h-[46vh] items-center justify-center opacity-0 will-change-transform" style={{ perspective: "1500px" }}>
            <div data-sr-ringin className="relative h-[80%] w-[17rem] will-change-transform" style={{ transformStyle: "preserve-3d" }}>
              {areas.map((a, i) => (
                <div
                  key={a.name}
                  className="absolute inset-0 overflow-hidden rounded-[1.4rem] will-change-transform"
                  style={{ transform: `rotateY(${i * (360 / areas.length)}deg) translateZ(400px)`, backfaceVisibility: "hidden", background: a.bg }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={a.image} alt="" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: a.focus ?? "center" }} />
                  <span className="absolute inset-0" style={{ background: `linear-gradient(to top, ${a.accent}ee 0%, ${a.accent}55 38%, transparent 70%)` }} />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                    <p className="font-mono text-[0.65rem] font-bold tracking-[0.25em] opacity-80">0{i + 1}</p>
                    <p className="mt-1 font-display text-xl leading-tight">{a.name}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* the ring's front card becomes the first panel's picture: this one element flies from the ring to that exact frame */}
          <div data-sr-hero aria-hidden className="pointer-events-none absolute left-0 top-0 z-30 overflow-hidden opacity-0 will-change-transform [contain:layout_paint]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={areas[0].image} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: areas[0].focus ?? "center" }} />
            <span data-sr-herolabel className="absolute inset-0" style={{ background: `linear-gradient(to top, ${areas[0].accent}ee 0%, ${areas[0].accent}55 38%, transparent 70%)` }} />
            <div data-sr-herolabel className="absolute inset-x-0 bottom-0 p-4 text-white">
              <p className="font-mono text-[0.65rem] font-bold tracking-[0.25em] opacity-80">01</p>
              <p className="mt-1 font-display text-xl leading-tight">{areas[0].name}</p>
            </div>
          </div>
          <div data-sr-panel className="relative mt-16 h-[calc(100vh-7rem)] w-full max-w-[84rem] overflow-hidden" style={{ backgroundColor: areas[0].bg, clipPath: "inset(36% 30% 8% 30% round 3rem)", ["--sr-ink" as string]: areas[0].ink, color: "var(--sr-ink)" }}>
            {/* colour ripples (one per step after the first) and two drifting lights */}
            {areas.slice(1).map((a) => (
              <div key={a.name} data-sr-wipe aria-hidden className="absolute inset-0" style={{ background: a.bg }} />
            ))}
            {/* right: pictures wipe over each other */}
            <div data-sr-imgbox className="absolute inset-y-0 right-0 w-[40%] overflow-hidden">
              {areas.map((a) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={a.name} data-sr-img src={a.image} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: a.focus ?? "center" }} />
              ))}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
              {areas.map((a, i) => (
                <div key={a.name} data-sr-chip className="absolute bottom-5 left-5 max-w-[16rem] rounded-2xl bg-white/95 px-4 py-3 shadow-xl">
                  <p className="font-mono text-[0.8rem] font-extrabold uppercase tracking-[0.2em] text-black">0{i + 1} / 0{areas.length}</p>
                  <p className="mt-1 font-display text-xl leading-tight" style={{ color: a.ink === "#ecfdf5" ? "#052e16" : a.ink }}>{a.name}</p>
                  <p className="text-xs text-[#3f5a4a]">{a.items.length} services · {a.tags.slice(0, 4).join(" · ")}</p>
                </div>
              ))}
            </div>

            {/* step tabs with progress lines */}
            <ol className="absolute left-0 top-0 z-30 flex w-[60%] gap-3 px-8 pt-7 lg:px-12">
              {areas.map((a, i) => (
                <li key={a.name} data-sr-i data-on="0" className="group min-w-0 flex-1 opacity-65 transition-opacity duration-300 hover:opacity-90 data-[on='1']:opacity-100" style={{ ["--acc" as string]: AREA_PAL[i][0], ["--acc2" as string]: AREA_PAL[i][1] }}>
                  <button type="button" onClick={() => goTo.current(i)} aria-label={`Go to ${a.name}`} className="block w-full cursor-pointer pointer-events-auto text-left">
                    <span className="flex min-h-[2.9rem] min-w-0 items-center gap-2">
                      <span className="sr-tabico relative grid h-8 w-8 shrink-0 place-items-center rounded-xl">
                        <span aria-hidden className="sr-tabring absolute -inset-[3px] rounded-[0.9rem]" />
                        <svg viewBox="0 0 24 24" className="sr-tabsvg relative h-[1.1rem] w-[1.1rem]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={AREA_ICONS[i]} /></svg>
                      </span>
                      <span className="min-w-0 leading-tight">
                        <span className="block font-mono text-[0.58rem] font-bold uppercase tracking-widest opacity-60">0{i + 1}</span>
                        <span className="block text-[0.76rem] font-semibold leading-[1.15]">{a.name}</span>
                      </span>
                    </span>
                    <span className="relative mt-2.5 block h-[3px] overflow-hidden rounded bg-current/20 transition-all group-hover:h-[5px]">
                      <span data-sr-fill className="absolute inset-0 origin-left rounded bg-current" />
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            {/* content */}
            <div className="absolute bottom-0 left-0 top-[5.4rem] w-[60%]">
              {areas.map((a, gi) => (
                <div key={a.name} data-sr-g className="sr-g absolute inset-0 flex flex-col px-8 pt-1 lg:px-12" style={{ color: a.ink }}>
                  <div data-sr-fit className="my-auto origin-left">
                  <div data-sr-a className="relative flex items-center gap-4">
                    <span className="sr-ico relative grid h-[3.1rem] w-[3.1rem] shrink-0 place-items-center rounded-2xl text-white" style={{ ["--acc" as string]: AREA_PAL[gi][0], ["--acc2" as string]: AREA_PAL[gi][1] }}>
                      <svg viewBox="0 0 24 24" className="relative h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={AREA_HERO_ICONS[gi]} /></svg>
                    </span>
                    <div>
                      <span className="inline-flex items-center rounded-full px-4 py-1.5 font-mono text-[0.7rem] font-bold uppercase leading-none tracking-[0.18em]" style={{ background: hexA(a.accent, 0.16), color: a.accent }}>{a.items.length} services</span>
                      <h3 className="sr-title relative mt-2.5 font-display text-[clamp(1.7rem,min(3.6vw,5.6vh),3.2rem)] leading-[1]">{a.name}</h3>
                    </div>
                  </div>
                  <p data-sr-a className="sr-blurb relative mt-[clamp(0.5rem,1.6vh,1rem)] max-w-xl text-[clamp(0.84rem,1.95vh,0.98rem)] leading-snug opacity-90">{a.blurb}</p>

                  {/* the services: tidy rows with a check disc in the area's accent */}
                  <ul className="sr-list relative mt-[clamp(0.7rem,2.2vh,1.2rem)] grid max-w-2xl grid-cols-1 gap-[clamp(0.25rem,0.8vh,0.45rem)] min-[1100px]:grid-cols-2">
                    {a.items.map((s) => (
                      <li key={s} data-sr-x className="sr-li flex items-center gap-2.5 rounded-xl px-2.5 py-[clamp(0.2rem,0.85vh,0.4rem)] text-[clamp(0.78rem,1.85vh,0.88rem)] font-medium leading-snug" style={{ background: "rgba(255,255,255,0.72)", boxShadow: `inset 0 0 0 1px ${hexA(a.accent, 0.28)}` }}>
                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-white" style={{ background: a.accent }}>
                          <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 13l4 4L19 7" /></svg>
                        </span>
                        {s.replace(/ \(.*\)/, "")}
                      </li>
                    ))}
                  </ul>

                  {/* tools and technologies, each with its mark */}
                  <p data-sr-a className="sr-toolslabel relative mt-[clamp(0.6rem,1.8vh,1.1rem)] font-mono text-[0.62rem] font-bold uppercase tracking-[0.28em] opacity-70">Tools &amp; technologies</p>
                  <div className="relative mt-[clamp(0.3rem,1vh,0.5rem)] flex flex-wrap gap-[clamp(0.3rem,1vh,0.5rem)]">
                    {a.tags.map((t) => (
                      <TechChip key={t} name={t} data-sr-t="" />
                    ))}
                  </div>
                  <Link data-sr-a href={contactHref({ service: AREA_SERVICE[a.name], message: `I'd like to discuss your ${a.name} services.` })} className="btn btn-solid relative mt-[clamp(0.7rem,2.2vh,1.3rem)] w-fit [@media(max-height:680px)]:!py-2.5">Discuss this →</Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* mobile / reduced motion: simple stacked cards */}
        <div className="space-y-5 px-4 py-14 md:hidden">
          <h2 data-split className="font-display text-[clamp(2rem,8vw,3rem)] leading-none text-[#0a2417]">Twenty-seven capabilities. Five disciplines</h2>
          {areas.map((a, i) => (
            <div key={a.name} id={areaSlug(a.name)} data-reveal className="scroll-mt-24 overflow-hidden rounded-3xl border border-[#14532d]/10 shadow-sm" style={{ background: a.bg, color: a.ink }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.image} alt="" className="h-40 w-full object-cover object-center" />
              <div className="p-5">
                <p className="flex items-center gap-2 font-mono text-xs font-bold" style={{ color: a.accent }}>
                  <span className="sr-ico relative grid h-9 w-9 place-items-center rounded-xl text-white" style={{ ["--acc" as string]: AREA_PAL[i][0], ["--acc2" as string]: AREA_PAL[i][1] }}>
                    <svg viewBox="0 0 24 24" className="sr-herosvg h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={AREA_HERO_ICONS[i]} /></svg>
                  </span>
                  0{i + 1} · {a.items.length} services
                </p>
                <h3 className="mt-1 font-display text-2xl">{a.name}</h3>
                <p className="mt-2 text-sm opacity-75">{a.blurb}</p>
                <ul className="mt-4 space-y-1.5 text-sm">
                  {a.items.map((s) => (
                    <li key={s} className="flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 font-medium" style={{ background: hexA(a.ink, 0.05) }}>
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-white" style={{ background: a.accent }}>
                        <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 13l4 4L19 7" /></svg>
                      </span>
                      {s.replace(/ \(.*\)/, "")}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-2">
                  {a.tags.map((t) => (
                    <TechChip key={t} name={t} />
                  ))}
                </div>
                <Link href={contactHref({ service: AREA_SERVICE[a.name], message: `I'd like to discuss your ${a.name} services.` })} className="btn btn-solid mt-5">Discuss this →</Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* the categories GoByt covers, floating around the laptop */
const GB_CHIPS = [
  { label: "Places", d: "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z", c: "#15504f", pos: "left-[-4%] top-[8%]" },
  { label: "Activities", d: "M13 2L4 14h7l-1 8 9-12h-7l1-8z", c: "#ff6a00", pos: "right-[-4%] top-[4%]" },
  { label: "Events", d: "M4 6h16v14H4V6zm0 4h16M8 3v4m8-4v4", c: "#0a3a7a", pos: "right-[-2%] bottom-[18%]" },
  { label: "Food", d: "M6 3v8a3 3 0 0 0 6 0V3M9 3v18M17 3c-2 2-2 6 0 8v10", c: "#15504f", pos: "left-[-2%] bottom-[22%]" },
];

/**
 * GoByt's website inside a desktop monitor. The capture is a full page (taller than any screen),
 * so the display is a 16:10 window and the page scrolls through it.
 */
export function GobytLaptop({ src, alt, wide = false }: { src: string; alt: string; wide?: boolean }) {
  const frame = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frameEl = frame.current;
    const pageEl = page.current;
    if (!frameEl || !pageEl) return;
    const fit = () => {
      if (wide) return; // a wide dashboard fits the whole screen, nothing scrolls
      const extra = pageEl.offsetHeight - frameEl.clientHeight;
      if (extra > 8) frameEl.style.setProperty("--gb-scroll", `${extra}px`);
    };
    fit();
    const img = pageEl.querySelector("img");
    img?.addEventListener("load", fit);
    const ro = new ResizeObserver(fit);
    ro.observe(frameEl);
    if (img) ro.observe(img);
    // the full-page capture only scrolls while the laptop is on screen, so it does not keep repainting the rest of the page
    const scene = frameEl.closest(".gb-laptop-scene");
    const io = new IntersectionObserver(
      (es) => scene?.classList.toggle("is-on", es.some((e) => e.isIntersecting)),
      { rootMargin: "120px 0px" }
    );
    if (scene) io.observe(scene);
    return () => {
      img?.removeEventListener("load", fit);
      ro.disconnect();
      io.disconnect();
    };
  }, [wide]);

  return (
    <div className="gb-laptop-scene" data-gb-laptop>
      <div className="gb-laptop">
        <div className="gb-lid">
          <div className="gb-bezel">
            <span aria-hidden className="gb-cam" />
            <div ref={frame} className={`gb-screen${wide ? " gb-screen-wide" : ""}`}>
              <div ref={page} className={`gb-page${wide ? " gb-wide" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={alt} draggable={false} decoding="async" loading="lazy" />
              </div>
              <span aria-hidden className="gb-glass" />
            </div>
          </div>
        </div>
        <div aria-hidden className="gb-deck">
          <svg viewBox="0 0 220 74" className="block h-auto w-full" fill="none">
            <defs>
              <linearGradient id="gbs-neck" x1="0" x2="1">
                <stop offset="0" stopColor="#4d5158" /><stop offset="0.22" stopColor="#8d9299" /><stop offset="0.5" stopColor="#b9bdc3" />
                <stop offset="0.78" stopColor="#868b92" /><stop offset="1" stopColor="#474b52" />
              </linearGradient>
              <linearGradient id="gbs-foot" x1="0" x2="1">
                <stop offset="0" stopColor="#3f4349" /><stop offset="0.3" stopColor="#7b8087" /><stop offset="0.55" stopColor="#9ca0a7" />
                <stop offset="1" stopColor="#3b3f45" />
              </linearGradient>
              <linearGradient id="gbs-top" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#000" stopOpacity="0.45" /><stop offset="1" stopColor="#000" stopOpacity="0" />
              </linearGradient>
            </defs>
            <ellipse cx="110" cy="66" rx="92" ry="6" fill="#0a1424" opacity="0.28" />
            <path d="M70 0H150C146 20 136 34 134 44C133 49 148 54 176 57C192 59 200 62 200 65C200 69 160 73 110 73C60 73 20 69 20 65C20 62 28 59 44 57C72 54 87 49 86 44C84 34 74 20 70 0Z" fill="url(#gbs-neck)" />
            <path d="M70 0H150C146 20 136 34 134 44H86C84 34 74 20 70 0Z" fill="url(#gbs-top)" />
            <path d="M20 65C20 69 60 73 110 73C160 73 200 69 200 65C200 62 192 59 176 57C150 60 70 60 44 57C28 59 20 62 20 65Z" fill="url(#gbs-foot)" />
            <path d="M44 57C70 60 150 60 176 57" stroke="#d6d9de" strokeOpacity="0.7" strokeWidth="1" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/** The same phone frame the GoByt sections already used: dark bezel, notch, glass glare. */
export function GobytPhone({ src, alt, k = 0 }: { src: string; alt: string; k?: number }) {
  return (
    <div className="gb-float relative rounded-[1.35rem] bg-[#0b1b2b] p-[4px] shadow-[0_28px_46px_-20px_rgba(10,58,122,0.6),0_0_0_1px_rgba(255,255,255,0.08)_inset] sm:rounded-[1.6rem] sm:p-[5px]" style={{ ["--k" as string]: k }}>
      <span aria-hidden className="absolute left-1/2 top-[6px] z-10 h-[4px] w-[28%] -translate-x-1/2 rounded-full bg-black/70 sm:top-[7px] sm:h-[5px]" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} width={540} height={960} decoding="async" loading="lazy" className="block h-auto w-full rounded-[1.15rem] sm:rounded-[1.3rem]" />
      <span aria-hidden className="gb-glare pointer-events-none absolute inset-[4px] rounded-[1.15rem] sm:inset-[5px] sm:rounded-[1.3rem]" />
    </div>
  );
}

/** Laptop for the website, phones for the app, standing in front of the keyboard so both screens stay visible.
    `shots` are the phone screens, the first one in the centre. Two or three phones; `wide` for a wide dashboard capture. */
export function GobytDevices({ web, shots, name = "GoByt", wide = false }: { web: string; shots: string[]; name?: string; wide?: boolean }) {
  const three = shots.length >= 3;
  const phones = three
    ? [
        { src: shots[2], alt: `${name} app`, k: 0, w: "w-[30%]" },
        { src: shots[0], alt: `${name} app`, k: 1, w: "w-[36%]", hero: true },
        { src: shots[1], alt: `${name} app`, k: 2, w: "w-[30%]" },
      ]
    : [
        { src: shots[0], alt: `${name} app`, k: 0, w: "w-[34%]", hero: true },
        { src: shots[1] || shots[0], alt: `${name} app`, k: 1, w: "w-[30%]" },
      ];
  return (
    <div className="gb-devices relative">
      <div className="relative z-10 mx-auto w-[94%]">
        <GobytLaptop src={web} alt={`${name} website`} wide={wide} />
      </div>
      <div className="relative z-20 mt-5 flex items-end justify-center gap-2 px-1 sm:mt-8 sm:gap-3">
        {phones.map((ph) => (
          <div key={ph.src} data-gb-phone className={`${ph.w} ${ph.hero ? "z-10" : "mb-2 sm:mb-3"}`} style={{ ["--k" as string]: ph.k }}>
            <GobytPhone src={ph.src} alt={ph.alt} k={ph.k} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   Collage — the GoByt product story, in GoByt's own colours (teal, navy, lighthouse orange).
   Signature motion: the lighthouse from the logo sweeps a soft beam across the section; a travel route draws itself
   between map pins as you scroll; the laptop opens and the website scrolls inside it; the phones rise in front; category chips orbit them.
   ────────────────────────────────────────────────────────────── */
export function Collage({ tag, lines, text, cta, href, web, shots, mark, links }: { tag: string; lines: [string, string, string]; text: string; cta: string; href: string; web: string; shots: [string, string, string]; mark?: string; links?: { label: string; href: string; icon?: "play" | "web" }[] }) {
  const sec = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = sec.current;
    if (!root) return;
    // Hidden "before" states only apply once this is set, so the section is fully readable without JavaScript.
    root.classList.add("gb-js");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.add("gb-in");
      return;
    }
    // One IntersectionObserver starts a CSS entrance (letters, laptop, phones, pins, chips). Nothing here is tied to the scroll
    // position any more, so scrolling past this section costs the page nothing.
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          root.classList.add("gb-in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" }
    );
    io.observe(root);

    // the device group leans toward the pointer (desktop pointers only): two CSS variables, written at most once per frame
    const tilt = root.querySelector<HTMLElement>("[data-gb-tilt]");
    let raf = 0;
    let px = 0;
    let py = 0;
    const apply = () => {
      raf = 0;
      tilt?.style.setProperty("--ry", `${px.toFixed(2)}deg`);
      tilt?.style.setProperty("--rx", `${py.toFixed(2)}deg`);
    };
    const move = (e: PointerEvent) => {
      if (!tilt) return;
      const r = tilt.getBoundingClientRect();
      px = ((e.clientX - (r.left + r.width / 2)) / r.width) * 9;
      py = -((e.clientY - (r.top + r.height / 2)) / r.height) * 7;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const leave = () => {
      px = py = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (tilt && fine) {
      root.addEventListener("pointermove", move, { passive: true });
      root.addEventListener("pointerleave", leave);
    }
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
    };
  }, []);


  // sections that are off screen do not animate (every product section runs floating phones, orbiting rings and sweeping light all the time otherwise)
  useEffect(() => {
    const el = sec.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { el.dataset.live = e.isIntersecting ? "1" : "0"; }, { rootMargin: "160px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const [, name] = tag.includes(" · ") ? tag.split(" · ") : [tag, ""];

  return (
    <section ref={sec} data-nolift className="gb relative z-10 -mt-10 overflow-hidden rounded-[50%_50%_0_0/2.25rem_2.25rem_0_0] bg-[linear-gradient(160deg,#fff8ef_0%,#fbfaf5_45%,#eef5ff_100%)] pb-8 pt-16 sm:rounded-[50%_50%_0_0/3.5rem_3.5rem_0_0] md:rounded-[50%_50%_0_0/5rem_5rem_0_0] md:pb-12 md:pt-14">
      {/* map contours */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 h-[115%] w-full opacity-70" viewBox="0 0 1200 800" fill="none" preserveAspectRatio="none">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M-50 ${120 + i * 120} C 200 ${40 + i * 120}, 380 ${260 + i * 110}, 620 ${150 + i * 120} S 1000 ${60 + i * 110}, 1260 ${180 + i * 120}`} stroke="#15504f" strokeOpacity=".08" strokeWidth="1.3" />
        ))}
      </svg>

      {/* the lighthouse beam: sweeps slowly back and forth from the brand mark */}
      <span aria-hidden className="gb-beam-wrap pointer-events-none absolute left-[12%] top-[17rem] h-0 w-0 md:top-[15rem]">
        <span className="gb-beam absolute left-1/2 top-1/2 h-[150vmax] w-[150vmax] rounded-full" />
      </span>

      <div className="relative mx-auto grid max-w-[88rem] grid-cols-[minmax(0,1fr)] items-center gap-8 px-5 sm:px-8 lg:grid-cols-[0.86fr_1.14fr] lg:gap-4 lg:px-10">
        <div className="relative z-10">
          {/* brand lockup: the GoByt logo, front and centre */}
          <div className="gb-brand relative mb-6 inline-flex max-w-full items-center gap-4 rounded-[1.6rem] bg-white p-2.5 shadow-[0_24px_50px_-26px_rgba(10,58,122,0.55)] sm:gap-5">
            <span aria-hidden className="gb-brand-ring pointer-events-none absolute inset-0 rounded-[inherit]" />
            <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"><span className="gb-brand-shine absolute inset-y-0 left-0 w-1/4" /></span>
            <span aria-hidden className="gb-sonar pointer-events-none absolute inset-0 rounded-[inherit] max-sm:hidden" />
            <span aria-hidden className="gb-sonar gb-sonar-b pointer-events-none absolute inset-0 rounded-[inherit] max-sm:hidden" />
            {mark && (
              <span className="gb-logo gb-beam-plate relative grid shrink-0 place-items-center overflow-hidden rounded-[1.1rem] bg-[#fff8ef] px-3 py-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mark} alt={name || "GoByt"} width={160} height={65} className="h-10 w-auto sm:h-16" />
              </span>
            )}
          </div>

          <h2 className="font-display text-[clamp(2.8rem,6.2vw,5.8rem)] leading-[0.98] tracking-[-0.02em] text-[#0b2233]">
            {lines.map((ln, li) => (
              <span key={li} data-c-line className="block overflow-hidden pb-[0.14em]">
                {ln.split("").map((ch, k) => (
                  <span key={k} data-c-ch className="inline-block" style={{ ["--li" as string]: li, ["--ci" as string]: k, ...(li === 2 ? { color: gbTone(k / Math.max(1, ln.length - 1)) } : {}) }}>
                    {ch === " " ? " " : ch}
                  </span>
                ))}
              </span>
            ))}
          </h2>

          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#15504f]/15 bg-white/80 py-1.5 pl-1.5 pr-4 text-sm font-semibold text-[#15504f] shadow-sm">
            <span className="gb-pinchip relative grid h-7 w-7 place-items-center rounded-full bg-[#ff6a00] text-white">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
                <circle cx="12" cy="9.5" r="2.4" />
              </svg>
            </span>
            Starting with Pondicherry
          </p>

          <p data-c-p className="mt-5 max-w-md text-lg leading-relaxed text-[#0b2233]/80">{text}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href={href} className="gb-cta group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-[linear-gradient(110deg,#0a3a7a,#15504f)] py-2 pl-6 pr-2 text-sm font-extrabold uppercase tracking-wide text-white shadow-[0_18px_36px_-14px_rgba(10,58,122,0.75)] transition-transform duration-500 hover:-translate-y-1">
              <span aria-hidden className="gb-cta-shine pointer-events-none absolute inset-y-0 left-0 w-1/3" />
              <span className="relative">{cta}</span>
              <span className="relative grid h-9 w-9 place-items-center rounded-full bg-[#ff6a00] text-white transition-transform duration-500 group-hover:translate-x-1 group-hover:-rotate-45">→</span>
            </Link>
            {links?.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="group/l inline-flex items-center gap-2 rounded-full border border-[#0a3a7a]/15 bg-white py-2 pl-2 pr-4 text-sm font-bold text-[#0a3a7a] shadow-[0_10px_24px_-16px_rgba(10,58,122,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#ff6a00]/50">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-[#f1f5fb] transition-transform duration-500 group-hover/l:rotate-[-8deg] group-hover/l:scale-110">
                  {l.icon === "play" ? <PlayStoreIcon className="h-4 w-4" /> : <GlobeIcon className="h-4 w-4 text-[#15504f]" />}
                </span>
                {l.label}
                <span aria-hidden className="text-[#0a3a7a]/40 transition-all duration-300 group-hover/l:translate-x-0.5 group-hover/l:-translate-y-0.5 group-hover/l:text-[#ff6a00]">↗</span>
              </a>
            ))}
          </div>
        </div>

        {/* laptop on a sunlit disc: the website scrolls inside the screen, chips orbit it */}
        <div data-gb-stage className="relative mx-auto w-full max-w-[48rem]">
          <span aria-hidden className="gb-sun absolute left-1/2 top-1/2 aspect-square w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full" />
          <span aria-hidden className="absolute left-1/2 top-1/2 aspect-square w-[104%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#15504f]/10" />
          <span aria-hidden className="gb-spin absolute left-1/2 top-1/2 aspect-square w-[80%] rounded-full border border-dashed border-[#ff6a00]/30" />

          {/* travel route + pins */}
          <svg aria-hidden viewBox="0 0 600 600" className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible" fill="none">
            <path data-gb-route d="M40 520 C 140 420, 60 300, 180 250 S 380 300, 420 170 S 560 90, 580 40" stroke="#ff6a00" strokeWidth="3" strokeLinecap="round" strokeDasharray="1" strokeDashoffset="0" pathLength={1} opacity=".55" />
            <path d="M40 520 C 140 420, 60 300, 180 250 S 380 300, 420 170 S 560 90, 580 40" stroke="#ff6a00" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 12" opacity=".25" />
            <circle r="7" fill="#ff6a00" className="gb-traveller">
              <animateMotion dur="7s" repeatCount="indefinite" path="M40 520 C 140 420, 60 300, 180 250 S 380 300, 420 170 S 560 90, 580 40" />
            </circle>
          </svg>
          {[
            { x: "1%", y: "99%", c: "#15504f", k: 0 },
            { x: "70%", y: "28%", c: "#0a3a7a", k: 1 },
            { x: "96.5%", y: "6.5%", c: "#ff6a00", k: 2 },
          ].map((p) => (
            <span key={p.k} aria-hidden className="gb-pin absolute z-20" style={{ left: p.x, top: p.y, ["--k" as string]: p.k }}>
              <svg viewBox="0 0 24 30" className="h-9 w-7 drop-shadow-[0_8px_8px_rgba(0,0,0,0.25)]">
                <path d="M12 29s-10-9-10-17a10 10 0 0 1 20 0c0 8-10 17-10 17z" fill={p.c} />
                <circle cx="12" cy="12" r="4" fill="#fff" />
              </svg>
              <span className="gb-pin-ripple absolute bottom-0 left-1/2 h-2 w-6 -translate-x-1/2 translate-y-1/2 rounded-[50%]" style={{ background: p.c }} />
            </span>
          ))}

          <div data-gb-tilt className="gb-tilt relative z-10 px-1 py-4 sm:px-3">
            <GobytDevices web={web} shots={shots} />
          </div>

          {GB_CHIPS.map((c, i) => (
            <span key={c.label} aria-hidden className={`gb-chip absolute z-20 ${c.pos}`} style={{ ["--k" as string]: i }}>
              <span className="gb-chip-in flex items-center gap-2 rounded-full border border-white bg-white/95 py-1.5 pl-1.5 pr-3.5 text-[0.8rem] font-bold text-[#0b2233] shadow-[0_16px_30px_-14px_rgba(10,58,122,0.5)]">
                <span className="grid h-7 w-7 place-items-center rounded-full text-white" style={{ background: c.c }}>
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d={c.d} />
                  </svg>
                </span>
                {c.label}
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Google Play mark (the four-colour play triangle) */
export function PlayStoreIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 26" className={className} aria-hidden>
      <path d="M1.2 0.6 13.3 12.9 1.1 25.3C0.6 25 0.3 24.4 0.3 23.7V2.2C0.3 1.5 0.6 0.9 1.2 0.6Z" fill="#00d7fe" />
      <path d="M17.4 8.8 13.3 12.9 1.2 0.6c.3-.2.8-.2 1.3.1l14.9 8.1Z" fill="#32bb3f" />
      <path d="M17.4 17 2.5 25.2c-.5.3-1 .3-1.4.1L13.3 12.9 17.4 17Z" fill="#f7333f" />
      <path d="M22.2 11.5c1.1.6 1.1 2.2 0 2.8L17.4 17l-4.1-4.1 4.1-4.1 4.8 2.7Z" fill="#ffd400" />
    </svg>
  );
}

function GlobeIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" />
    </svg>
  );
}

/** GoByt's brand ramp across a word: teal → navy → lighthouse orange */
function gbTone(t: number) {
  const stops: [number, number, number][] = [
    [21, 80, 79],
    [10, 58, 122],
    [255, 106, 0],
  ];
  const s = t * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(s));
  const f = s - i;
  const [a, b] = [stops[i], stops[i + 1]];
  return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * f)).join(" ")})`;
}

/* ──────────────────────────────────────────────────────────────
   LetterWall — opposing marquees behind the card. Each line is one
   word, looped so the gaps stay even, sliding left and right.
   ────────────────────────────────────────────────────────────── */
function Ribbon({ word, reverse, duration, color }: { word: string; reverse: boolean; duration: number; color: string }) {
  const half = (id: string) =>
    Array.from({ length: 16 }, (_, k) => (
      <span key={`${id}-${k}`} className="inline-flex shrink-0 items-center gap-5 pr-5 sm:gap-7 sm:pr-7">
        <span className="font-display text-[clamp(0.95rem,1.55vw,1.3rem)] font-semibold uppercase leading-none" style={{ color, letterSpacing: "0.16em" }}>
          {word}
        </span>
        <span aria-hidden className="h-1 w-1 shrink-0 rounded-full" style={{ background: color, opacity: 0.75 }} />
      </span>
    ));
  return (
    <div className="overflow-hidden">
      <div className={`marquee-track items-center${reverse ? " rev" : ""}`} data-mq-pace="0.5" style={{ animationDuration: `${duration}s` }}>
        <div className="flex">{half("a")}</div>
        <div className="flex" aria-hidden>{half("b")}</div>
      </div>
    </div>
  );
}

export function LetterWall({ rows, title, sub, stamp }: { rows: string[]; title: string; sub: string; stamp?: string }) {
  return (
    <section data-nolift className="relative my-8 overflow-hidden bg-[#06190e] px-4 py-10 sm:py-12">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(22,101,52,0.45),transparent_62%)]" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 flex flex-col justify-between py-3"
        style={{ WebkitMaskImage: "linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent)", maskImage: "linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent)" }}
      >
        {rows.map((r, i) => (
          <Ribbon key={r + i} word={r} reverse={i % 2 === 1} duration={48 + (i % 4) * 10} color={i % 2 ? "#c6f5d4" : "#ffe9a3"} />
        ))}
      </div>
      <div className="relative z-10 mx-auto w-full max-w-md">
        <div data-reveal>
          {/* the card floats gently; a green-gold ring travels round it and a light sweeps across now and then */}
          <div className="lw-card group relative overflow-hidden rounded-[1.4rem] bg-[linear-gradient(150deg,#fbfaf4_0%,#f1f0e8_60%,#fdf6dc_100%)] p-6 text-[#06190e] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] sm:p-8">
            <span aria-hidden className="founder-ring pointer-events-none absolute inset-0 z-10 rounded-[inherit]" />
            <span aria-hidden className="lw-shine pointer-events-none absolute inset-y-0 left-0 w-1/3" />
            <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(234,179,8,0.25),transparent_70%)] transition-transform duration-700 group-hover:scale-150" />
            {stamp && <p className="relative font-mono text-[0.7rem] uppercase tracking-[0.3em] text-[#15803d]">{stamp}</p>}
            <h3 className={`relative font-display text-2xl leading-[1.05] sm:text-3xl ${stamp ? "mt-3" : ""}`}>{title}</h3>
            <span aria-hidden className="lw-rule relative mt-4 block h-[3px] w-20 origin-left rounded-full bg-gradient-to-r from-[#16a34a] to-[#eab308]" />
            <p className="relative mt-4 text-sm text-[#3f5a4a]">{sub}</p>
            <Link href={contactHref({ message: `I'd like to start a project. ${title}` })} className="group/b relative mt-6 inline-flex items-center gap-3 rounded-full bg-[#06190e] py-2 pl-5 pr-2 text-sm font-bold text-[#fde68a] shadow-[0_14px_28px_-14px_rgba(6,25,14,0.9)] transition-transform duration-500 hover:-translate-y-0.5">
              Start a project
              <span aria-hidden className="grid h-8 w-8 place-items-center rounded-full bg-[#fde68a] text-[#06190e] transition-transform duration-500 group-hover/b:translate-x-1 group-hover/b:-rotate-45">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   ClientReel — a pinned horizontal reel of big client cards. The cards glide sideways as you scroll,
   turn and scale toward the centre, and the whole section tints to the card in focus.
   ────────────────────────────────────────────────────────────── */
const REEL_TONES: [string, string, string][] = [
  ["#e3f8ec", "#a7f3d0", "#065f46"],
  ["#fff6d8", "#fde68a", "#78350f"],
  ["#e4f9ef", "#86efac", "#14532d"],
  ["#e0f7f4", "#99f6e4", "#134e4a"],
  ["#f0fbd8", "#d9f99d", "#365314"],
  ["#fff3cf", "#fcd34d", "#713f12"],
  ["#e5f7ea", "#bbf7d0", "#14532d"],
  ["#e2f8f1", "#a7f3d0", "#064e3b"],
  ["#fdf6c8", "#fde047", "#713f12"],
];

/** A client logo hanging on the wall: wire and nail, gold frame, cream mat, white picture area. */
function LogoFrame({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative">
      <svg aria-hidden viewBox="0 0 160 40" className="absolute -top-9 left-1/2 h-10 w-40 -translate-x-1/2" fill="none">
        <path d="M22 40 L80 8 L138 40" stroke="#a8761a" strokeWidth="2" strokeLinecap="round" />
        <circle cx="80" cy="7" r="5" fill="#8a6414" />
        <circle cx="78.5" cy="5.5" r="1.8" fill="#f6dc8a" />
      </svg>
      <div className="rounded-[6px] bg-[linear-gradient(145deg,#fbe9a8_0%,#d9ad3f_38%,#a97a1c_62%,#f1d27c_100%)] p-[10px] shadow-[0_34px_46px_-22px_rgba(0,0,0,0.55),0_2px_0_rgba(255,255,255,0.6)_inset]">
        <div className="rounded-[3px] bg-[#fffaf0] p-[10px] shadow-[inset_0_0_0_1px_rgba(138,100,20,0.35),inset_0_6px_14px_rgba(0,0,0,0.12)]">
          <div className="relative aspect-[16/10] bg-white shadow-[inset_0_0_14px_rgba(0,0,0,0.08)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={alt} className="absolute inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] object-contain" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ClientReel({ clients }: { clients: Client[] }) {
  const sec = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = sec.current;
    if (!root) return;
    let mm: gsap.MatchMedia | undefined;
    let dead = false;
    const id = window.setTimeout(() => {
    if (dead) return;
    mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const track = root.querySelector<HTMLElement>("[data-rl-track]")!;
      const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-rl-card]"));
      const plates = Array.from(root.querySelectorAll<HTMLElement>("[data-rl-plate]"));
      const counter = root.querySelector<HTMLElement>("[data-rl-now]");
      const bar = root.querySelector<HTMLElement>("[data-rl-bar]");
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
      let current = -1;
      // Card positions are measured once (and again whenever ScrollTrigger refreshes), never during the scroll: reading
      // getBoundingClientRect for every card on every frame forced a layout each time, which is what made a long reel stutter.
      let centers: number[] = [];
      const live: boolean[] = cards.map(() => false);
      const st = cards.map(() => ({ rot: NaN, sc: NaN, f: NaN, px: NaN }));
      const measure = () => {
        centers = cards.map((c) => c.offsetLeft + c.offsetWidth / 2);
      };
      measure();
      const paint = () => {
        const vw = window.innerWidth;
        const tx = Number(gsap.getProperty(track, "x")) || 0;
        let best = 0;
        let bestD = 1e9;
        cards.forEach((c, i) => {
          const off = (centers[i] + tx - vw / 2) / vw; // -1 .. 1, 0 = centred
          const a = Math.abs(off);
          if (a < bestD) {
            bestD = a;
            best = i;
          }
          if (a > 1.15) {
            // far off screen: nothing to draw, and no layer kept for it
            if (live[i]) {
              live[i] = false;
              c.style.willChange = "auto";
            }
            return;
          }
          if (!live[i]) {
            live[i] = true;
            c.style.willChange = "transform";
          }
          // plain style writes (no tween objects), and only when the value really moved: one frame of scroll should cost almost nothing
          const rot = Math.round(off * -16 * 20) / 20;
          const sc = Math.round((1 - Math.min(0.2, a * 0.2)) * 500) / 500;
          const f = Math.round(Math.max(0, 1 - a * 2.4) * 40) / 40;
          if (rot !== st[i].rot || sc !== st[i].sc) {
            st[i].rot = rot;
            st[i].sc = sc;
            c.style.transform = `perspective(1200px) rotateY(${rot}deg) scale(${sc})`;
          }
          if (f !== st[i].f) {
            st[i].f = f;
            c.style.setProperty("--f", String(f));
          }
          const px = Math.round(off * 70);
          if (px !== st[i].px) {
            st[i].px = px;
            plates[i].style.transform = `translate3d(${px}px,0,0)`;
          }
        });
        if (best !== current) {
          current = best;
          if (counter) counter.textContent = String(best + 1).padStart(2, "0");
          gsap.to(root, { backgroundColor: REEL_TONES[best % REEL_TONES.length][0], duration: 0.7, ease: "power2.out", overwrite: "auto" });
        }
      };
      gsap.set(root, { backgroundColor: REEL_TONES[0][0] });
      const tween = gsap.to(track, {
        x: () => {
          measure();
          return -dist();
        },
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${dist() + window.innerHeight * 0.5}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          fastScrollEnd: true,
          invalidateOnRefresh: true,
          onEnter: () => hintSkip(root),
          onEnterBack: () => hintSkip(root),
          onUpdate: (self) => {
            if (bar) bar.style.transform = `scaleX(${self.progress.toFixed(3)})`;
            paint();
          },
        },
      });
      paint();
      return () => {
        tween.kill();
        gsap.set(root, { clearProps: "backgroundColor" });
      };
    });
    }, 220);
    return () => {
      dead = true;
      window.clearTimeout(id);
      mm?.revert();
    };
  }, [clients.length]);

  return (
    <div data-pin-wrap>
      {/* pinned below: React hides this wrapper when the page is kept in the background; GSAP's pin-spacer stays inside it */}
      <section ref={sec} data-nolift className="relative overflow-hidden bg-[#e3f8ec]">
        {/* desktop: pinned reel */}
        <SkipBars target={sec} topClass="min-[768px]:pl-[46%]" />
        <div className="hidden h-screen flex-col justify-center md:flex">
          <div className="mx-auto mb-8 flex w-full max-w-7xl items-end justify-between gap-6 px-6 pt-20">
            <div>
              <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-[#15803d]">Everyone we have worked with</p>
              <h2 className="font-display text-[clamp(2.2rem,4.6vw,4.2rem)] leading-[1] text-[#0a2417]">Clients who trust us</h2>
            </div>
            <div className="text-right font-mono text-xs uppercase tracking-[0.3em] text-[#0a2417]/70">
              <span data-rl-now className="font-display text-5xl normal-case tracking-normal text-[#0a2417]">01</span> / {String(clients.length).padStart(2, "0")}
              <span className="mt-3 block h-[3px] w-40 overflow-hidden rounded bg-[#0a2417]/15">
                <span data-rl-bar className="block h-full origin-left bg-gradient-to-r from-[#14532d] to-[#eab308]" style={{ transform: "scaleX(0)" }} />
              </span>
            </div>
          </div>
          <div data-rl-track className="flex w-max items-center gap-8 px-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] pb-10">
            {clients.map((c, i) => {
              const t = REEL_TONES[i % REEL_TONES.length];
              return (
                <article key={c.name} data-rl-card className="rl-card relative flex h-[clamp(26rem,calc(100vh-13rem),35rem)] w-[min(40rem,64vw)] shrink-0 flex-col overflow-hidden rounded-[2rem] border border-white/70 p-7 shadow-[0_40px_80px_-40px_rgba(20,83,45,0.55)]" style={{ background: `linear-gradient(145deg, #ffffff 0%, ${t[0]} 40%, ${t[1]} 100%)`, color: t[2] }}>
                  <span aria-hidden className="pointer-events-none absolute -bottom-16 -right-6 font-display text-[18rem] font-bold leading-none opacity-[0.1]">{String(i + 1).padStart(2, "0")}</span>
                  <span aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border-2 border-current opacity-10" />
                  <span aria-hidden className="pointer-events-none absolute -right-8 -top-8 h-44 w-44 rounded-full border border-current opacity-10" />
                  <span className="absolute right-7 top-6 z-10 font-mono text-xs font-bold uppercase tracking-[0.25em] opacity-70">{String(i + 1).padStart(2, "0")} / {String(clients.length).padStart(2, "0")}</span>
                  {/* the client logo hangs on the wall like a framed picture */}
                  <div className="rl-logo relative flex min-h-0 flex-1 items-center justify-center pb-3 pt-11">
                  <div data-rl-plate className="relative w-[min(20rem,60%,42vh)]">
                    <LogoFrame src={c.logo} alt={c.name} />
                  </div>
                  </div>
                  <div className="rl-copy relative shrink-0">
                    <div className="rl-det mb-2 flex flex-wrap items-center gap-2">
                      <span className="inline-block rounded-full px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.18em] " style={{ background: "rgba(255,255,255,0.7)" }}>{c.sector}</span>
                      {c.status && <span className="inline-block rounded-full bg-[#14532d] px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-white">{c.status}</span>}
                    </div>
                    <h3 className="rl-name font-display text-[clamp(1.7rem,2.8vw,2.6rem)] leading-[1.05]">{c.name}</h3>
                    <p className="rl-det rl-note mt-2 line-clamp-3 max-w-xl text-[0.95rem] font-medium leading-relaxed">{c.note ?? "Delivered by Netkathir."}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* mobile / reduced motion: a simple stack */}
        <div className="space-y-4 px-4 py-14 md:hidden">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#15803d]">Everyone we have worked with</p>
          <h2 data-split className="font-display text-[clamp(2rem,8vw,3rem)] leading-none text-[#0a2417]">Clients who trust us</h2>
          {clients.map((c, i) => {
            const t = REEL_TONES[i % REEL_TONES.length];
            return (
              <div key={c.name} data-reveal className="rounded-3xl p-5 shadow-sm" style={{ background: `linear-gradient(145deg,#fff,${t[0]} 45%,${t[1]})`, color: t[2] }}>
                <div className="mx-auto mb-2 mt-9 w-[min(15rem,78%)]">
                  <LogoFrame src={c.logo} alt={c.name} />
                </div>
                <span className="mt-5 inline-block rounded-full bg-white/70 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.16em]">{c.sector}{c.status ? ` · ${c.status}` : ""}</span>
                <h3 className="mt-2 font-display text-2xl">{c.name}</h3>
                <p className="mt-1 text-sm opacity-80">{c.note ?? "Delivered by Netkathir."}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
