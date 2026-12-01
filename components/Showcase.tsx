"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { AREA_SERVICE, contactHref } from "@/lib/contactLink";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* ──────────────────────────────────────────────────────────────
   ServiceReveal — a tile that grows into a full panel as you scroll,
   then each service area opens in turn with its offering details.
   ────────────────────────────────────────────────────────────── */
export type Area = { name: string; blurb: string; items: string[]; tags: string[]; image: string; bg: string; ink: string; accent: string; focus?: string };

export function ServiceReveal({ areas }: { areas: Area[] }) {
  const sec = useRef<HTMLElement>(null);
  const goTo = useRef<(i: number) => void>(() => {});

  useEffect(() => {
    const root = sec.current;
    if (!root) return;
    let mm: gsap.MatchMedia | undefined;
    let dead = false;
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
      const orbs = q("[data-sr-orb]");
      const rows = q("[data-sr-row]");
      const head = one("[data-sr-head]");
      const h1 = one("[data-sr-h1]");
      const h2 = one("[data-sr-h2]");
      const kicker = one("[data-sr-kick]");
      const n = groups.length;
      const E = 0.17; // opening: the small tile grows into the full panel
      const F = 0.05; // closing: the panel settles away
      const seg = (1 - E - F) / n;
      const rgba = (hex: string, a: number) => {
        const h = hex.replace("#", "");
        return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${a})`;
      };
      const ORB_X = [[0, 70, 25, 85], [0, -60, -20, -75]];
      const ORB_Y = [[0, 35, 75, 15], [0, -40, -10, -60]];
      void head;

      gsap.set(panel, { transformPerspective: 1500, transformOrigin: "50% 70%" });
      gsap.set(groups, { autoAlpha: 0 });
      gsap.set(imgs, { clipPath: "inset(100% 0% 0% 0%)", scale: 1, x: 0, y: 0, xPercent: 0, yPercent: 0, transformOrigin: "50% 50%" });
      gsap.set(chips, { autoAlpha: 0, y: 40, scale: 0.9 });
      gsap.set(fills, { scaleX: 0 });
      gsap.set(wipes, { clipPath: "circle(0% at 78% 55%)" });
      gsap.set(orbs[0], { "--orb": rgba(areas[0].accent, 0.34) });
      gsap.set(orbs[1], { "--orb": rgba(areas[0].accent, 0.22) });
      groups.forEach((g) => {
        gsap.set(g.querySelectorAll("[data-sr-a]"), { y: 40, autoAlpha: 0 });
        gsap.set(g.querySelectorAll("[data-sr-x]"), { x: -34, autoAlpha: 0 });
        gsap.set(g.querySelectorAll("[data-sr-t]"), { scale: 0.7, autoAlpha: 0 });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${n * 1700 + 900}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          fastScrollEnd: true,
          invalidateOnRefresh: true,
        },
      });
      tl.to({}, { duration: 1 }, 0); // fixes total length at 1

      // opening: the headline splits apart, the giant outlined words slide, and the tile swings up into the panel
      tl.to(kicker, { autoAlpha: 0, y: -30, duration: E * 0.5, ease: "none" }, 0);
      tl.to(h1, { xPercent: -32, scale: 1.12, autoAlpha: 0, ease: "power2.in", duration: E * 0.85 }, 0.005);
      tl.to(h2, { xPercent: 32, scale: 1.12, autoAlpha: 0, ease: "power2.in", duration: E * 0.85 }, 0.005);
      tl.fromTo(rows[0], { xPercent: 6 }, { xPercent: -30, ease: "none", duration: E }, 0);
      tl.fromTo(rows[1], { xPercent: -30 }, { xPercent: 6, ease: "none", duration: E }, 0);
      tl.to(rows, { autoAlpha: 0, duration: E * 0.5, ease: "none" }, E * 0.5);
      tl.fromTo(panel, { clipPath: "inset(36% 30% 8% 30% round 3rem)", scale: 0.9, rotateX: 14 }, { clipPath: "inset(0% 0% 0% 0% round 1.75rem)", scale: 1, rotateX: 0, ease: "power2.inOut", duration: E }, 0);

      groups.forEach((g, i) => {
        const s = E + i * seg;
        const a = g.querySelectorAll("[data-sr-a]");
        const xs = g.querySelectorAll("[data-sr-x]");
        const ts = g.querySelectorAll("[data-sr-t]");
        tl.to(panel, { "--sr-ink": areas[i].ink, duration: 0.03, ease: "none" }, s);
        // the next colour ripples out from the picture and floods the panel
        if (i > 0) tl.to(wipes[i - 1], { clipPath: "circle(150% at 78% 55%)", duration: 0.075, ease: "power2.inOut" }, s - 0.012);
        // two soft lights drift to new corners and take the step's accent colour
        tl.to(orbs[0], { "--orb": rgba(areas[i].accent, 0.34), xPercent: ORB_X[0][i], yPercent: ORB_Y[0][i], duration: 0.09, ease: "power2.inOut" }, s - 0.01);
        tl.to(orbs[1], { "--orb": rgba(areas[i].accent, 0.22), xPercent: ORB_X[1][i], yPercent: ORB_Y[1][i], duration: 0.09, ease: "power2.inOut" }, s - 0.01);
        // picture wipes up over the previous one and stays framed on the subject
        tl.to(imgs[i], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.055, ease: "power2.inOut" }, s);
        tl.to(chips[i], { autoAlpha: 1, y: 0, scale: 1, duration: 0.05, ease: "back.out(1.6)" }, s + 0.03);
        // text arrives piece by piece; the giant ghost number slides through behind it
        tl.to(g, { autoAlpha: 1, duration: 0.01 }, s);
        tl.to(a, { y: 0, autoAlpha: 1, stagger: 0.012, duration: 0.05, ease: "power3.out" }, s + 0.012);
        tl.to(xs, { x: 0, autoAlpha: 1, stagger: 0.01, duration: 0.05, ease: "power3.out" }, s + 0.03);
        tl.to(ts, { scale: 1, autoAlpha: 1, stagger: 0.008, duration: 0.04, ease: "back.out(2)" }, s + 0.06);
        tl.to(fills[i], { scaleX: 1, duration: seg, ease: "none" }, s);
        if (i < n - 1) {
          const o = s + seg - 0.045;
          tl.to(xs, { x: 30, autoAlpha: 0, stagger: 0.004, duration: 0.03, ease: "power2.in" }, o);
          tl.to(a, { y: -30, autoAlpha: 0, stagger: 0.004, duration: 0.035, ease: "power2.in" }, o);
          tl.to(ts, { scale: 0.7, autoAlpha: 0, duration: 0.03 }, o);
          tl.to(chips[i], { autoAlpha: 0, y: -30, duration: 0.03 }, o);
          tl.to(g, { autoAlpha: 0, duration: 0.005 }, s + seg - 0.006);
        }
      });

      // closing: the panel eases back into a rounded card before the page carries on
      tl.to(panel, { scale: 0.94, clipPath: "inset(3% 5% 3% 5% round 3rem)", ease: "power2.in", duration: F }, 1 - F);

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
    });
    }, 220);
    return () => {
      dead = true;
      window.clearTimeout(id);
      mm?.revert();
    };
  }, [areas]);

  return (
    <section ref={sec} data-nolift className="relative bg-white">
      {/* desktop: pinned expanding panel */}
      <div className="relative hidden h-screen items-center justify-center overflow-hidden px-3 md:flex">
        {/* giant outlined words that slide past behind the small tile */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[6vh] z-0 flex flex-col gap-3 overflow-hidden">
          <div data-sr-row className="whitespace-nowrap font-display text-[clamp(6rem,15vw,14rem)] leading-[0.9] text-transparent [-webkit-text-stroke:2px_rgba(21,128,61,0.2)]">AI &amp; GenAI · Enterprise · Cloud · DevOps · Transformation · AI &amp; GenAI · Enterprise</div>
          <div data-sr-row className="whitespace-nowrap font-display text-[clamp(6rem,15vw,14rem)] leading-[0.9] text-[rgba(21,128,61,0.1)]">Strategy · Build · Automate · Scale · Secure · Support · Strategy · Build · Automate</div>
        </div>
        <div data-sr-head className="pointer-events-none absolute inset-x-0 top-[12vh] z-10 text-center">
          <p data-sr-kick className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-[#15803d]">What we offer</p>
          <h2 className="font-display text-[clamp(2.4rem,5.6vw,5rem)] leading-[1] text-[#0a2417]">
            <span data-sr-h1 className="block">Twenty-one capabilities.</span>
            <span data-sr-h2 className="block">Four disciplines</span>
          </h2>
        </div>
        <div data-sr-panel className="relative mt-16 h-[calc(100vh-7rem)] w-full max-w-[84rem] overflow-hidden" style={{ backgroundColor: areas[0].bg, clipPath: "inset(36% 30% 8% 30% round 3rem)", ["--sr-ink" as string]: areas[0].ink, color: "var(--sr-ink)" }}>
          {/* colour ripples (one per step after the first) and two drifting lights */}
          {areas.slice(1).map((a) => (
            <div key={a.name} data-sr-wipe aria-hidden className="absolute inset-0" style={{ background: a.bg }} />
          ))}
          <div data-sr-orb aria-hidden className="pointer-events-none absolute -left-[10%] -top-[28%] h-[34rem] w-[34rem] rounded-full" style={{ background: "radial-gradient(circle, var(--orb), transparent 66%)" }} />
          <div data-sr-orb aria-hidden className="pointer-events-none absolute -bottom-[34%] left-[34%] h-[30rem] w-[30rem] rounded-full" style={{ background: "radial-gradient(circle, var(--orb), transparent 66%)" }} />
          {/* right: pictures wipe over each other */}
          <div className="absolute inset-y-0 right-0 w-[40%] overflow-hidden">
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
              <li key={a.name} data-sr-i data-on="0" className="group min-w-0 flex-1 opacity-45 transition-opacity duration-500 hover:opacity-90 data-[on='1']:opacity-100">
                <button type="button" onClick={() => goTo.current(i)} aria-label={`Go to ${a.name}`} className="block w-full cursor-pointer pointer-events-auto text-left">
                  <span className="block truncate font-mono text-[0.62rem] font-bold uppercase tracking-widest">0{i + 1} · {a.name.split(" ")[0]}</span>
                  <span className="relative mt-2 block h-[3px] overflow-hidden rounded bg-current/20 transition-all group-hover:h-[5px]">
                    <span data-sr-fill className="absolute inset-0 origin-left rounded bg-current" />
                  </span>
                </button>
              </li>
            ))}
          </ol>

          {/* content */}
          <div className="absolute bottom-0 left-0 top-16 w-[60%]">
            {areas.map((a) => (
              <div key={a.name} data-sr-g className="absolute inset-0 flex flex-col justify-center px-8 pt-10 lg:px-12" style={{ color: a.ink }}>
                <p data-sr-a className="relative font-mono text-xs uppercase tracking-[0.3em]" style={{ color: a.accent }}>{a.items.length} services</p>
                <h3 data-sr-a className="relative mt-3 font-display text-[clamp(2rem,3.9vw,3.6rem)] leading-[0.98]">{a.name}</h3>
                <p data-sr-a className="relative mt-3 max-w-md text-[0.95rem] opacity-75">{a.blurb}</p>
                <ul className="relative mt-6 grid max-w-xl grid-cols-1 gap-x-8 gap-y-1.5 xl:grid-cols-2">
                  {a.items.map((s) => (
                    <li key={s} data-sr-x className="flex items-start gap-2 text-[0.88rem] leading-snug">
                      <span className="mt-[0.4rem] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: a.accent }} />
                      {s.replace(/ \(.*\)/, "")}
                    </li>
                  ))}
                </ul>
                <div className="relative mt-6 flex flex-wrap gap-2">
                  {a.tags.map((t) => (
                    <span key={t} data-sr-t className="rounded-full border px-3 py-1 text-xs font-semibold" style={{ borderColor: `${a.ink}33`, background: "rgba(255,255,255,.55)", color: a.ink === "#ecfdf5" ? "#052e16" : a.ink }}>{t}</span>
                  ))}
                </div>
                <Link data-sr-a href={contactHref({ service: AREA_SERVICE[a.name], message: `I'd like to discuss your ${a.name} services.` })} className="btn btn-solid relative mt-7 w-fit">Discuss this →</Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* mobile / reduced motion: simple stacked cards */}
      <div className="space-y-5 px-4 py-14 md:hidden">
        <h2 data-split className="font-display text-[clamp(2rem,8vw,3rem)] leading-none text-[#0a2417]">Twenty-one capabilities. Four disciplines</h2>
        {areas.map((a, i) => (
          <div key={a.name} data-reveal className="overflow-hidden rounded-3xl border border-[#14532d]/10 shadow-sm" style={{ background: a.bg, color: a.ink }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.image} alt="" className="h-40 w-full object-cover object-center" />
            <div className="p-5">
              <p className="font-mono text-xs" style={{ color: a.accent }}>0{i + 1} · {a.items.length} services</p>
              <h3 className="mt-1 font-display text-2xl">{a.name}</h3>
              <p className="mt-2 text-sm opacity-75">{a.blurb}</p>
              <ul className="mt-3 space-y-1 text-sm">
                {a.items.map((s) => (
                  <li key={s} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: a.accent }} />{s.replace(/ \(.*\)/, "")}</li>
                ))}
              </ul>
              <div className="mt-3 flex flex-wrap gap-2">
                {a.tags.map((t) => (
                  <span key={t} className="rounded-full border px-3 py-1 text-xs font-semibold" style={{ borderColor: `${a.ink}33`, background: "rgba(255,255,255,.55)", color: a.ink === "#ecfdf5" ? "#052e16" : a.ink }}>{t}</span>
                ))}
              </div>
              <Link href={contactHref({ service: AREA_SERVICE[a.name], message: `I'd like to discuss your ${a.name} services.` })} className="btn btn-solid mt-5">Discuss this →</Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
   Collage — editorial product story: dome edge, big headline, tall hero
   image with smaller pictures floating at different scroll speeds.
   ────────────────────────────────────────────────────────────── */
export function Collage({ tag, lines, text, cta, href, main, floats, mark }: { tag: string; lines: [string, string, string]; text: string; cta: string; href: string; main: string; floats: [string, string]; mark?: string }) {
  const sec = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = sec.current;
    if (!root) return;
    let mm: gsap.MatchMedia | undefined;
    let dead = false;
    const id = window.setTimeout(() => {
    if (dead) return;
    mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const st = (trigger: Element) => ({ trigger, start: "top bottom", end: "bottom top", scrub: true });
      const enter = (trigger: Element, start = "top 80%", end = "top 25%") => ({ trigger, start, end, scrub: true });
      const q = (x: string) => root.querySelector<HTMLElement>(x);
      const m = q("[data-c-main]");
      const a = q("[data-c-a]");
      const b = q("[data-c-b]");

      // dome edge: small rise only — a big y-offset after a pin release felt like the scroll skipped
      gsap.fromTo(root, { y: 28 }, { y: 0, ease: "none", scrollTrigger: { trigger: root, start: "top 100%", end: "top 55%", scrub: true } });

      // the contour lines draw themselves, then drift
      root.querySelectorAll<SVGPathElement>("[data-c-topo] path").forEach((p, i) => {
        gsap.fromTo(p, { strokeDasharray: 2400, strokeDashoffset: 2400 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: root, start: "top 90%", end: `top ${20 - i * 4}%`, scrub: 0.8 } });
      });
      gsap.fromTo(q("[data-c-topo]"), { yPercent: 8 }, { yPercent: -8, ease: "none", scrollTrigger: st(root) });

      // headline: letters rise out of a mask, line by line, tied to the scroll
      root.querySelectorAll<HTMLElement>("[data-c-line]").forEach((line, i) => {
        const chs = line.querySelectorAll("[data-c-ch]");
        gsap.fromTo(chs, { yPercent: 118, rotateX: -75, opacity: 0, transformPerspective: 700 }, { yPercent: 0, rotateX: 0, opacity: 1, stagger: 0.04, ease: "none", scrollTrigger: enter(root, `top ${78 - i * 6}%`, `top ${34 - i * 6}%`) });
      });
      gsap.fromTo(q("[data-c-tag]"), { x: -40, opacity: 0 }, { x: 0, opacity: 1, ease: "none", scrollTrigger: enter(root, "top 80%", "top 50%") });
      const para = q("[data-c-p]");
      if (para) {
        para.innerHTML = (para.textContent ?? "").split(/\s+/).map((w) => `<span style="opacity:.15">${w}</span>`).join(" ");
        gsap.to(para.querySelectorAll("span"), { opacity: 1, stagger: 0.12, ease: "none", scrollTrigger: { trigger: para, start: "top 85%", end: "bottom 50%", scrub: true } });
      }
      gsap.fromTo(q("[data-c-cta]"), { y: 40, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, ease: "none", scrollTrigger: enter(root, "top 40%", "top 5%") });

      // the screens stay whole — a clip or a long drift was cutting the app off
      [m, a, b].forEach((el, i) => {
        if (!el) return;
        gsap.set(el, { clipPath: "none", y: 0, rotate: 0 });
        gsap.fromTo(el, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, ease: "none", scrollTrigger: enter(root, `top ${88 - i * 4}%`, `top ${62 - i * 4}%`) });
      });
    });
    }, 220);
    return () => {
      dead = true;
      window.clearTimeout(id);
      mm?.revert();
    };
  }, []);

  return (
    <section ref={sec} data-nolift className="relative z-10 -mt-10 overflow-hidden bg-[#f5f4ec] pb-16 pt-20 md:pt-28" style={{ borderRadius: "50% 50% 0 0 / 6rem 6rem 0 0" }}>
      <svg data-c-topo aria-hidden className="pointer-events-none absolute inset-0 h-[115%] w-full opacity-60" viewBox="0 0 1200 800" fill="none" preserveAspectRatio="none">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M-50 ${120 + i * 120} C 200 ${40 + i * 120}, 380 ${260 + i * 110}, 620 ${150 + i * 120} S 1000 ${60 + i * 110}, 1260 ${180 + i * 120}`} stroke="#14532d" strokeOpacity=".09" strokeWidth="1.3" />
        ))}
      </svg>
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-[1fr_1fr]">
        <div className="relative z-10">
          <p data-c-tag className="mb-5 inline-flex items-center gap-2.5 rounded-full border-2 border-[#16a34a] bg-gradient-to-r from-[#ecfccb] via-white to-[#fef3c7] px-4 py-2 shadow-[0_16px_34px_-14px_rgba(22,163,74,0.85)]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#84cc16] shadow-[0_0_0_4px_rgba(132,204,22,0.45)]" />
            <span className="font-mono text-xs font-extrabold uppercase tracking-[0.22em] text-[#166534]">{tag.split(" · ")[0]}</span>
            {tag.includes(" · ") && (
              <>
                <span className="text-lg font-black text-[#ca8a04]">·</span>
                <span className="bg-gradient-to-r from-[#0e7490] via-[#16a34a] to-[#d97706] bg-clip-text font-display text-2xl font-extrabold tracking-tight text-transparent">{tag.split(" · ")[1]}</span>
              </>
            )}
          </p>
          <h2 className="font-display text-[clamp(3rem,7.4vw,6.6rem)] leading-[0.98] tracking-[-0.02em] text-[#10241a]">
            {lines.map((ln, li) => (
              <span key={li} data-c-line className="block overflow-hidden pb-[0.14em]">
                {ln.split("").map((ch, k) => (
                  <span key={k} data-c-ch className="inline-block" style={{ color: li === 2 ? `hsl(${150 - (k / Math.max(1, ln.length - 1)) * 105} ${62 + (k % 2) * 4}% ${30 + (k / Math.max(1, ln.length - 1)) * 18}%)` : undefined }}>
                    {ch === " " ? " " : ch}
                  </span>
                ))}
              </span>
            ))}
          </h2>
          <p data-c-p className="mt-8 max-w-md text-lg leading-relaxed text-[#10241a]/80">{text}</p>
          <Link data-c-cta href={href} className="mt-8 inline-flex items-center gap-2 rounded-md bg-[#d4f63a] px-5 py-3 text-sm font-extrabold uppercase tracking-wide text-[#10241a] shadow-[0_14px_30px_-14px_rgba(132,204,22,0.9)] transition-transform hover:-translate-y-1">
            {cta} <span aria-hidden>→</span>
          </Link>
        </div>
        <div className="relative mx-auto w-full max-w-xl">
          {mark && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mark} alt="GoByt" className="mb-4 h-12 w-auto rounded-xl border-2 border-[#16a34a] bg-white px-2.5 py-1.5 shadow-[0_16px_32px_-14px_rgba(22,101,52,0.7)] sm:h-14" />
          )}
          <div className="flex items-end justify-center gap-4 sm:gap-5">
            <div data-c-b className="w-[30%] overflow-hidden rounded-[1.4rem] border-4 border-[#15803d] bg-white p-1 shadow-[0_26px_44px_-16px_rgba(6,40,20,0.7),0_0_0_6px_#d9f99d]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={floats[1]} alt="GoByt itinerary" className="block h-auto w-full rounded-[1rem]" />
            </div>
            <div data-c-main className="relative z-10 w-[36%] overflow-hidden rounded-[1.6rem] border-4 border-[#14532d] bg-white p-1 shadow-[0_32px_54px_-16px_rgba(6,40,20,0.75),0_0_0_7px_#fde68a]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={main} alt="GoByt explore" className="block h-auto w-full rounded-[1.15rem]" />
            </div>
            <div data-c-a className="w-[30%] overflow-hidden rounded-[1.4rem] border-4 border-[#0e7490] bg-white p-1 shadow-[0_26px_44px_-16px_rgba(6,40,20,0.7),0_0_0_6px_#a5f3fc]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={floats[0]} alt="GoByt place" className="block h-auto w-full rounded-[1rem]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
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
      <div className={`marquee-track items-center${reverse ? " rev" : ""}`} style={{ animationDuration: `${duration}s` }}>
        <div className="flex">{half("a")}</div>
        <div className="flex" aria-hidden>{half("b")}</div>
      </div>
    </div>
  );
}

export function LetterWall({ rows, title, sub, stamp }: { rows: string[]; title: string; sub: string; stamp: string }) {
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
        <div data-reveal className="rounded-sm bg-[#efefea] p-6 text-[#06190e] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] sm:p-8">
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.3em] text-[#15803d]">{stamp}</p>
          <h3 className="mt-3 font-display text-2xl leading-[1.05] sm:text-3xl">{title}</h3>
          <p className="mt-3 text-sm text-[#3f5a4a]">{sub}</p>
          <Link href={contactHref({ message: `I'd like to start a project. ${title}` })} className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#06190e] px-5 py-2.5 text-sm font-bold text-[#fde68a]">Start a project <span aria-hidden>→</span></Link>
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
const SECTORS: Record<string, string> = {
  "MedConnect AI": "Healthcare · AI",
  HEB: "Bookings · AWS IoT door access",
  "Auroville Learning": "Education",
  WhyScience: "Education",
  "Meena Fiberglas Industries": "Manufacturing",
  APPGM: "Portal · Malaysia",
};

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

export function ClientReel({ clients, notes }: { clients: { name: string; logo: string }[]; notes: Record<string, string> }) {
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
      const paint = () => {
        const vw = window.innerWidth;
        let best = 0;
        let bestD = 1e9;
        cards.forEach((c, i) => {
          const r = c.getBoundingClientRect();
          const off = (r.left + r.width / 2 - vw / 2) / vw; // -1 .. 1, 0 = centred
          const a = Math.abs(off);
          gsap.set(c, { rotateY: off * -16, scale: 1 - Math.min(0.2, a * 0.2), opacity: 1 - Math.min(0.55, a * 0.6), transformPerspective: 1200 });
          gsap.set(plates[i], { x: off * 70 });
          if (a < bestD) {
            bestD = a;
            best = i;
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
        x: () => -dist(),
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
    <section ref={sec} data-nolift className="relative overflow-hidden bg-[#e3f8ec]">
      {/* desktop: pinned reel */}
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
              <article key={c.name} data-rl-card className="relative flex h-[min(32rem,64vh)] w-[min(44rem,66vw)] shrink-0 flex-col justify-between overflow-hidden rounded-[2rem] border border-white/70 p-8 shadow-[0_40px_80px_-40px_rgba(20,83,45,0.55)] will-change-transform" style={{ background: `linear-gradient(145deg, #ffffff 0%, ${t[0]} 40%, ${t[1]} 100%)`, color: t[2] }}>
                <span aria-hidden className="pointer-events-none absolute -bottom-16 -right-6 font-display text-[18rem] font-bold leading-none opacity-[0.1]">{String(i + 1).padStart(2, "0")}</span>
                <span aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border-2 border-current opacity-10" />
                <span aria-hidden className="pointer-events-none absolute -right-8 -top-8 h-44 w-44 rounded-full border border-current opacity-10" />
                <span className="absolute right-7 top-6 z-10 font-mono text-xs font-bold uppercase tracking-[0.25em] opacity-70">{String(i + 1).padStart(2, "0")} / {String(clients.length).padStart(2, "0")}</span>
                {/* the client logo hangs on the wall like a framed picture */}
                <div className="relative flex flex-1 items-center justify-center pb-4 pt-12">
                <div data-rl-plate className="relative w-[min(18rem,54%)]">
                  <LogoFrame src={c.logo} alt={c.name} />
                </div>
                </div>
                <div className="relative">
                  {SECTORS[c.name] && <span className="mb-3 inline-block rounded-full bg-white/70 px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.18em]">{SECTORS[c.name]}</span>}
                  <h3 className="font-display text-[clamp(2rem,3.6vw,3.3rem)] leading-[1.02]">{c.name}</h3>
                  <p className="mt-2 line-clamp-2 max-w-md text-[0.95rem] leading-snug opacity-80">{notes[c.name] ?? "Delivered by Netkathir."}</p>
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
              <h3 className="mt-5 font-display text-2xl">{c.name}</h3>
              <p className="mt-1 text-sm opacity-80">{notes[c.name] ?? "Delivered by Netkathir."}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
