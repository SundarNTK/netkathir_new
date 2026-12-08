"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { IntroState } from "./IntroScene";
import { createFx, type FxFlags } from "@/lib/introFx";
import { introSeen, rememberIntro } from "@/lib/consent";

const IntroScene = dynamic(() => import("./IntroScene"), { ssr: false });

declare global {
  interface Window {
    __nkIntro?: "playing" | "done";
  }
}

/** The whole anniversary note, shown in one go. `true` marks the phrases that get the gold highlight. */
const NOTE: [string, boolean][] = [
  ["Eleven years", true],
  [" of building AI-powered software and digital solutions, serving clients across ", false],
  ["eight countries,", true],
  [" with heartfelt gratitude to every partner and team member on this journey.", false],
];
const NOTE_WORDS = NOTE.flatMap(([text, hl]) => text.split(" ").filter(Boolean).map((w) => ({ w, hl })));

const markIntroSeen = rememberIntro;
const fxFlags = (): FxFlags => ({ bokeh: false, morph: 0, morphOut: 0 });
const YEARS = Array.from({ length: 12 }, (_, i) => 2015 + i); // 2015 … 2026: the last page torn is 2025, which reveals 2026

// a laurel wreath: each side is a curved stem with pairs of pointed leaves, bigger at the bottom, smaller at the tips
const LEAVES = [-1, 1].flatMap((side) =>
  Array.from({ length: 12 }, (_, n) => {
    const ang = 160 - n * 11.4; // degrees clockwise from the top
    const a = (ang * Math.PI) / 180;
    const r = 80;
    const head = side * (ang - 90); // direction of growth along the stem
    const size = 1.12 - n * 0.045;
    return { x: 100 + side * Math.sin(a) * r, y: 100 - Math.cos(a) * r, head, size, side, n };
  })
).flatMap((l) => [
  { ...l, rot: l.head + l.side * 28, tone: 0, key: `${l.side}o${l.n}` }, // outer leaf
  { ...l, rot: l.head - l.side * 40, size: l.size * 0.82, tone: 1, key: `${l.side}i${l.n}` }, // inner leaf
]);
const stemPath = (side: number) => {
  const pt = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${(100 + side * Math.sin(a) * 80).toFixed(2)} ${(100 - Math.cos(a) * 80).toFixed(2)}`;
  };
  return `M ${pt(166)} A 80 80 0 0 ${side > 0 ? 0 : 1} ${pt(22)}`;
};
const STARS = [
  [8, 18, 14], [92, 12, 18], [4, 62, 10], [96, 58, 12], [18, 92, 12], [84, 90, 16], [50, -6, 12], [50, 104, 10],
];

function canRender3D() {
  try {
    const c = document.createElement("canvas");
    if (!(c.getContext("webgl2") || c.getContext("webgl"))) return false;
    const nav = navigator as Navigator & { deviceMemory?: number };
    if ((nav.hardwareConcurrency ?? 8) <= 2 || (nav.deviceMemory ?? 8) <= 2) return false; // very weak devices get the static logo
    return true;
  } catch {
    return false;
  }
}

/**
 * Netkathir opening (≈10 s, skippable):
 *  1. a calendar page turns 2015 → 2026,
 *  2. the real logo appears as a physical 3D object, with the "11 · YEARS OF EXCELLENCE" lockup and message,
 *  3. the 3D scene dissolves and the site is revealed.
 * It plays by itself on the first visit (`auto`, see IntroFirstVisit) and again from the Home page button (see IntroLauncher). One timeline drives everything, the 3D scene mounts only while it is needed,
 * and weak devices get a static logo.
 */
export default function Intro({ onClose, auto = false }: { onClose: () => void; auto?: boolean }) {
  const [gl, setGl] = useState(true);
  const [sceneOn, setSceneOn] = useState(false);
  const [logoRun, setLogoRun] = useState(false); // the 3D logo canvas only renders while the logo is on screen
  const root = useRef<HTMLDivElement>(null);
  const barEl = useRef<HTMLSpanElement>(null);
  const sheetEls = useRef<(HTMLDivElement | null)[]>([]);
  const cardEl = useRef<HTMLDivElement>(null);
  const curEl = useRef<HTMLSpanElement>(null);
  const [state] = useState<IntroState>(() => ({ logo: 0, burst: 0, year: 0, turn: 0, dive: 0, bump: 0, pop: 0, glow: 0, tx: 0, ty: 0, tw: 0, fin: 0 }));
  const tl = useRef<gsap.core.Timeline | null>(null);
  const gate = useRef({ ready: false, waiting: false, timer: 0 });
  const closed = useRef(false);
  const ldBar = useRef<HTMLSpanElement>(null);
  const fxEl = useRef<HTMLCanvasElement>(null);
  const bigEl = useRef<HTMLSpanElement>(null);

  const resume = useCallback(() => {
    const g = gate.current;
    if (!g.waiting) return;
    g.waiting = false;
    window.clearTimeout(g.timer);
    tl.current?.resume();
  }, []);
  const readyWaiter = useRef<(() => void) | null>(null);
  const onReady = useCallback(() => {
    gate.current.ready = true;
    readyWaiter.current?.();
    resume();
  }, [resume]);

  const dismiss = useCallback(() => {
    if (closed.current) return;
    closed.current = true;
    markIntroSeen(); // finished or skipped: don't show it again on refresh
    window.clearTimeout(gate.current.timer);
    tl.current?.kill();
    window.__nkIntro = "done";
    document.documentElement.style.overflow = "";
    window.dispatchEvent(new Event("nk:intro-reveal"));
    window.dispatchEvent(new Event("nk:intro-done"));
    setSceneOn(false);
    setLogoRun(false);
    onClose();
  }, [onClose]);

  useEffect(() => {
    // on its own it only plays for a first visit, and never with reduced motion (?introAt is a dev aid that always plays)
    if (auto && !new URLSearchParams(window.location.search).has("introAt") && (introSeen() || window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      window.__nkIntro = "done";
      window.dispatchEvent(new Event("nk:intro-done"));
      onClose();
      return;
    }
    const use3D = canRender3D();
    if (!use3D) {
      setGl(false);
      gate.current.ready = true;
    }
    closed.current = false;
    window.__nkIntro = "playing";
    window.dispatchEvent(new CustomEvent("nk:menu", { detail: true })); // hold the smooth scroll while the film covers the page
    // Default lag smoothing freezes a timeline through a long frame, which is the tear "sticking" then jumping.
    gsap.ticker.lagSmoothing(0);
    document.documentElement.style.overflow = "hidden";
    const compact = window.matchMedia("(max-width: 640px)").matches;

    const fl = fxFlags();
    let engine: ReturnType<typeof createFx> | null = null;
    let fxTick: ((time: number, dt: number) => void) | null = null;
    if (fxEl.current) {
      engine = createFx(fxEl.current, fl);
      const e = engine;
      fxTick = (_t: number, dt: number) => e.tick(dt / 1000);
      gsap.ticker.add(fxTick);
      window.addEventListener("resize", e.resize);
    }

    const ctx = gsap.context(() => {
      const t = gsap.timeline({ paused: true, onComplete: dismiss }); // starts only after the loader has finished
      tl.current = t;
      const cur = curEl.current!;
      const sheets = sheetEls.current.filter(Boolean) as HTMLDivElement[];
      cur.textContent = "2015";
      gsap.set(sheets, { opacity: 0 });
      gsap.set(".i-night, .i-big, .i-cap, .i-big-halo", { opacity: 0 });

      // ---- 1. calendar: the page turns from 2015 to 2026
      // The card itself fades in only after the loader is gone (see the loader below). The first tear waits
      // until that rise has finished, so the entrance and the peel never share a frame.
      t.fromTo(".i-cal", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", force3D: true }, 0)
        .fromTo(".i-track", { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.25);
      // a different, shuffled heading for each year so the rockets scatter to every side
      const headings = Array.from({ length: YEARS.length - 1 }, (_, k) => (k * 360) / (YEARS.length - 1) + (Math.random() - 0.5) * 24).sort(() => Math.random() - 0.5);
      // tear, step out beside the card, fold into a rocket, then launch. The steps are back to back
      // and never share the transform, which is what made the old rockets freeze on the calendar.
      const TEAR = 0.18;
      const OUT = 0.62;
      const FOLD = 0.42;
      const HOVER = 0.14;
      const GLIDE = 1.12;
      const FLIGHT = TEAR + OUT + FOLD + HOVER + GLIDE;
      const gap = 0.36;
      let at = 0.85;
      for (let i = 1; i < YEARS.length; i++) {
        const from = String(YEARS[i - 1]);
        const to = String(YEARS[i]);
        const item = sheets[i % sheets.length];
        const paper = item.querySelector(".nk-paper") as HTMLElement;
        const word = paper.querySelector(".nk-word") as HTMLElement;
        const sheet = paper.querySelector(".nk-sheet") as HTMLElement;
        const plane = paper.querySelector(".nk-plane") as HTMLElement;
        // 0° = up, clockwise. The rocket leaves along that heading.
        const a = headings[i - 1];
        const rad = (a * Math.PI) / 180;
        const card = (cardEl.current as HTMLElement).getBoundingClientRect();
        const px = Math.sin(rad) * (card.width / 2 + 128);
        const py = -Math.cos(rad) * (card.height / 2 + 128);
        const far = Math.hypot(window.innerWidth, window.innerHeight) * 0.72 + 240;
        const tx = px + Math.sin(rad) * far;
        const ty = py - Math.cos(rad) * far;
        const tilt = (Math.random() - 0.5) * 24;
        const launch = at + TEAR + OUT + FOLD + HOVER;
        t.call(() => {
          word.textContent = from;
          cur.textContent = to;
        }, undefined, at)
          .set(item, { opacity: 1 }, at)
          .set(paper, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, opacity: 1, force3D: true, transformOrigin: "50% 50%" }, at)
          .set(sheet, { opacity: 1 }, at)
          .set(word, { opacity: 1 }, at)
          .set(plane, { opacity: 0 }, at)
          .to(paper, { y: 14, rotation: -5, duration: TEAR, ease: "power1.in", force3D: true }, at)
          .to(paper, { x: px, y: py, rotation: tilt, scaleX: 0.86, scaleY: 0.86, duration: OUT, ease: "power2.out", force3D: true }, at + TEAR)
          .to(word, { opacity: 0, duration: 0.26, ease: "power1.out" }, at + TEAR + OUT * 0.45)
          .to(paper, { scaleX: 0.42, scaleY: 0.74, rotation: a, duration: FOLD, ease: "power1.inOut", force3D: true }, at + TEAR + OUT)
          .to(sheet, { opacity: 0, duration: 0.28, ease: "power1.inOut" }, at + TEAR + OUT)
          .to(plane, { opacity: 1, duration: 0.28, ease: "power1.inOut" }, at + TEAR + OUT)
          .to(paper, { y: py - 12, duration: HOVER, ease: "sine.inOut" }, at + TEAR + OUT + FOLD)
          .to(paper, { x: tx, y: ty, scaleX: 0.48, scaleY: 0.48, duration: GLIDE, ease: "power2.in", force3D: true }, launch)
          .set(item, { opacity: 0 }, at + FLIGHT)
          .to(barEl.current, { width: `${(i / (YEARS.length - 1)) * 100}%`, duration: gap, ease: "none" }, at);
        at += gap;
      }
      // Night begins as the last rocket is leaving, so 2026 does not sit on the plain card.
      const FL = at + (FLIGHT - gap) - 0.22;
      t.to(".i-night", { opacity: 1, duration: 0.62, ease: "power2.inOut" }, FL)
        .call(() => { fl.bokeh = true; }, undefined, FL + 0.08)
        .to(".i-track", { opacity: 0, duration: 0.45, ease: "power2.out" }, FL + 0.05)
        // a shadow or a filter animated every frame repaints the card and freezes the scene behind it
        .set(".i-cal", { boxShadow: "0 50px 120px -30px rgba(0,0,0,0.8), 0 0 0 1px rgba(246,220,138,0.4), 0 0 90px -10px rgba(250,204,21,0.35)" }, FL + 0.05)
        .set(cur, { filter: "drop-shadow(0 0 18px rgba(250,204,21,0.95)) drop-shadow(0 0 42px rgba(246,220,138,0.75))" }, FL + 0.05)
        .fromTo(".i-cal-glow", { opacity: 0, scale: 0.84 }, { opacity: 1, scale: 1.06, duration: 0.7, ease: "power2.out" }, FL + 0.05)
        .fromTo(".i-shine", { xPercent: -130 }, { xPercent: 130, duration: 0.8, ease: "power2.inOut" }, FL + 0.12);

      // sample the calendar year before it lifts, so the gold leaves those exact letters
      const D = FL + 0.68;
      t.call(() => {
        fl.morph = 0;
        fl.morphOut = 0;
        if (engine && bigEl.current) engine.formText(cur, bigEl.current);
      }, undefined, FL + 0.18)
        .to(cur, { opacity: 0, duration: 0.28, ease: "power1.in" }, D)
        .to(".i-cal", { opacity: 0, scale: 0.97, duration: 0.45, ease: "power2.out" }, D)
        .to(".i-cal-glow", { opacity: 0, scale: 0.8, duration: 0.45, ease: "power2.in" }, D)
        .to(fl, { morph: 1, duration: 1.75, ease: "power2.out" }, D);

      // solid gold arrives as the light locks into the year, the same hand-off as the original reveal
      const M = D + 1.05;
      // the WebGL logo compiles after the year is on screen, so it never shares the GPU with the reveal
      if (use3D) t.call(() => setSceneOn(true), undefined, M + 0.5);
      t.fromTo(".i-big", { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out" }, M)
        .to(fl, { morphOut: 1, duration: 0.65, ease: "power1.in" }, M + 0.08)
        .fromTo(".i-big-shine", { backgroundPosition: "160% 0" }, { backgroundPosition: "-60% 0", duration: 0.85, ease: "power2.inOut" }, M + 0.12)
        .fromTo(".i-big-halo", { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.55, ease: "power2.out" }, M)
        .set(".i-cap", { letterSpacing: compact ? "0.22em" : "0.42em" }, M + 0.22)
        .fromTo(".i-cap", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, M + 0.22)
        .fromTo(".i-cap-rule", { scaleX: 0 }, { scaleX: 1, duration: 0.55, ease: "power3.inOut" }, M + 0.3)
        .to(".i-big-wrap", { scale: 1.02, duration: 1.7, ease: "none" }, M);

      const calEnd = M + 2.05;
      t.to(".i-big-wrap", { opacity: 0, y: -16, duration: 0.6, ease: "power2.in" }, calEnd - 0.1)
        .call(() => { fl.bokeh = false; fl.kill = true; }, undefined, calEnd + 0.6)
        .to(".i-track, .i-cal-glow", { opacity: 0, duration: 0.3 }, calEnd)
        .to(".i-night", { opacity: 0, duration: 0.8, ease: "power2.inOut" }, calEnd + 0.05)
        // wait here only if the 3D logo is not built yet (never longer than 3.5 s)
        .call(
          () => {
            const g = gate.current;
            if (g.ready || !use3D) return;
            g.waiting = true;
            t.pause();
            g.timer = window.setTimeout(resume, 3500);
          },
          undefined,
          calEnd
        );

      // ---- 2. the 3D logo + anniversary lockup
      const L = calEnd + 0.4;
      t.call(() => setLogoRun(true), undefined, L - 0.15);
      t.fromTo(".i-scene", { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out" }, L)
        .to(state, { logo: 1, duration: 1.7, ease: "power2.out" }, L)
        .fromTo(".i-fallback", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1, ease: "power2.out" }, L)
        .fromTo(".i-eleven", { opacity: 0, scale: 0.55, rotate: -10 }, { opacity: 1, scale: 1, rotate: 0, duration: 1.3, ease: "back.out(1.5)" }, L + 1.0)
        .fromTo(".i-stem", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.0, ease: "power2.inOut" }, L + 1.15)
        .fromTo(".i-wl", { scale: 0, opacity: 0, transformOrigin: "50% 100%" }, { scale: 1, opacity: 1, duration: 0.55, ease: "back.out(2.2)", stagger: { each: 0.018, from: "start" } }, L + 1.45)
        .fromTo(".i-star", { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: "back.out(3)", stagger: 0.08 }, L + 1.5)
        .fromTo(".i-rule", { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "power3.inOut" }, L + 1.35)
        .set(".i-label", { letterSpacing: compact ? "0.18em" : "0.44em" }, L + 1.5)
        .fromTo(".i-label", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }, L + 1.5)
        // the whole anniversary note arrives at once: a glass card rises in, then its words resolve together with a quick ripple
        .fromTo(".i-msg", { opacity: 0, y: 18, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: "power3.out" }, L + 1.9)
        .fromTo(".i-msg-bar", { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: "power3.inOut" }, L + 2.1)
        .fromTo(".i-w", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", stagger: 0.028 }, L + 2.2)
        .fromTo(".i-msg-shine", { xPercent: -140 }, { xPercent: 140, duration: 1.3, ease: "power2.inOut" }, L + 3.3);

      // ---- 3. dissolve the logo scene and reveal the site
      const X = L + 8.4;
      t.to(".i-content, .i-fallback", { opacity: 0, y: -14, duration: 0.6, ease: "power2.in" }, X)
        .to(state, { burst: 1, duration: 0.7, ease: "power2.in" }, X)
        .to(".i-scene", { opacity: 0, duration: 0.5, ease: "power2.in" }, X + 0.15)
        .call(() => setSceneOn(false), undefined, X + 0.75) // free the GPU
        .add(() => window.dispatchEvent(new Event("nk:intro-reveal")), X + 0.5)
        .to(root.current, { opacity: 0, duration: 0.9, ease: "power2.inOut" }, X + 0.55);
    }, root);

    // dev aid: /?introAt=6.5 freezes the intro at that moment (used to check the layout)
    const at = new URLSearchParams(window.location.search).get("introAt");
    let cancelled = false;
    let dead = false;
    let rafOuter = 0;
    let rafInner = 0;
    let holdId = 0;
    let safetyId = 0;
    let warmOuter = 0;
    let warmInner = 0;
    let barLock = false;
    let paint = () => {};
    if (at) {
      gate.current.ready = true;
      gsap.set(".ld", { autoAlpha: 0 });
      gsap.set(".i-cal", { opacity: 1, force3D: true });
      setSceneOn(true);
      tl.current?.pause().time(Number(at));
    } else {
      // ---- loader: wait until the page is genuinely ready, then play the intro on a warm, idle main thread
      const prog = { v: 0 };
      let done = 0;
      const tasks: Promise<unknown>[] = [];
      const track = (p: Promise<unknown>) => {
        tasks.push(p.catch(() => undefined).then(() => (done += 1)));
      };
      track(document.fonts?.ready ?? Promise.resolve());
      track(
        document.readyState === "complete"
          ? Promise.resolve()
          : new Promise((res) => window.addEventListener("load", res, { once: true }))
      );
      ["/images/brand/netkathir-logo-hd-640.webp", "/images/brand/netkathir-icon.webp"].forEach((src) =>
        track(
          new Promise((res) => {
            const im = new Image();
            im.onload = im.onerror = () => res(null);
            im.src = src;
          })
        )
      );
      if (use3D) {
        // Download the logo scene while the bar is filling. It is not mounted until the pages have left,
        // so shader compile does not hitch the tear. The gate before the logo still waits if it is late.
        track(import("./IntroScene").then(() => null, () => null));
      }
      const started = performance.now();
      paint = () => {
        if (barLock) return;
        const target = Math.min(done / Math.max(1, tasks.length), 0.97);
        prog.v += (target - prog.v) * 0.12;
        if (ldBar.current) ldBar.current.style.transform = `scaleX(${prog.v.toFixed(3)})`;
      };
      gsap.ticker.add(paint);
      // Rasterise each flying sheet while the loader is still opaque, one per frame, then hide them again.
      // Doing all nine in one frame was a long task, and leaving them visible is how the calendar showed early.
      const warmSheets = (done: () => void) => {
        const cal = root.current?.querySelector(".i-cal") as HTMLElement | null;
        if (cal) gsap.set(cal, { opacity: 1, force3D: true });
        const items = sheetEls.current.filter(Boolean) as HTMLDivElement[];
        let i = 0;
        const step = () => {
          if (dead || closed.current) return;
          const item = items[i++];
          if (item) {
            gsap.set(item, { opacity: 1 });
            const paper = item.querySelector(".nk-paper");
            if (paper) gsap.set(paper, { force3D: true, x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 });
          }
          if (i < items.length) requestAnimationFrame(step);
          else requestAnimationFrame(() => {
            if (dead || closed.current) return;
            gsap.set(items, { opacity: 0 });
            if (cal) gsap.set(cal, { opacity: 0, y: 22 });
            done();
          });
        };
        step();
      };
      const finish = () => {
        if (cancelled || closed.current) return;
        cancelled = true;
        barLock = true;
        gsap.ticker.remove(paint);
        gsap.to(prog, {
          v: 1,
          duration: 0.5,
          ease: "power2.out",
          onUpdate: () => {
            if (ldBar.current) ldBar.current.style.transform = `scaleX(${Math.min(1, prog.v).toFixed(3)})`;
          },
          onComplete: () => {
            if (closed.current) return;
            if (ldBar.current) ldBar.current.style.transform = "scaleX(1)";
            // the bar stays full, on its own, before anything else is allowed on screen
            warmSheets(() => {
              if (closed.current) return;
              holdId = window.setTimeout(() => {
                if (closed.current) return;
                gsap.to(".ld", {
                  opacity: 0,
                  duration: 0.4,
                  ease: "power1.inOut",
                  onComplete: () => {
                    gsap.set(".ld", { display: "none" });
                    if (closed.current) return;
                    warmOuter = requestAnimationFrame(() => {
                      warmInner = requestAnimationFrame(() => {
                        if (!closed.current) tl.current?.play();
                      });
                    });
                  },
                });
              }, 520);
            });
          },
        });
      };
      // The bar is not allowed to finish before the page, fonts and the logo chunk have actually loaded.
      const MIN_LOAD = 1600;
      Promise.all(tasks).then(() => {
        holdId = window.setTimeout(() => {
          if (!cancelled) finish();
        }, Math.max(0, MIN_LOAD - (performance.now() - started)));
      });
      safetyId = window.setTimeout(finish, 9000); // never hold the visitor longer than this
    }

    return () => {
      cancelled = true;
      dead = true;
      barLock = true;
      gsap.ticker.remove(paint);
      cancelAnimationFrame(rafOuter);
      cancelAnimationFrame(rafInner);
      cancelAnimationFrame(warmOuter);
      cancelAnimationFrame(warmInner);
      window.clearTimeout(holdId);
      window.clearTimeout(safetyId);
      if (fxTick) gsap.ticker.remove(fxTick);
      if (engine) {
        window.removeEventListener("resize", engine.resize);
        engine.clear();
      }
      window.clearTimeout(gate.current.timer);
      ctx.revert();
      document.documentElement.style.overflow = "";
      // left the page mid-film (browser back): release everything that was waiting for it
      if (!closed.current) {
        window.__nkIntro = "done";
        window.dispatchEvent(new Event("nk:intro-done"));
      }
    };
  }, [state, dismiss, resume, auto, onClose]);

  return (
    <div ref={root} data-nk-intro={auto ? "auto" : "replay"} className="fixed inset-0 z-[120] overflow-hidden bg-[#f6faf6] text-ink" role="dialog" aria-label="Netkathir Technologies, eleven years">
      {/* loader: shown until the page, fonts, images and 3D are ready */}
      <div className="ld absolute inset-0 z-[80] flex flex-col items-center justify-center bg-[#f6faf6] px-6">
        <div className="pointer-events-none absolute inset-0 [background:radial-gradient(ellipse_55%_45%_at_50%_42%,rgba(34,150,80,0.18),transparent_70%),radial-gradient(ellipse_60%_40%_at_50%_100%,rgba(217,185,106,0.22),transparent_70%)]" />
        <div className="ld-logo relative w-[min(19rem,68vw)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/brand/netkathir-logo-hd-640.webp" alt="Netkathir Technologies" width={640} height={262} className="w-full animate-[ld-breathe_2.4s_ease-in-out_infinite]" />
        </div>
        <div className="relative mt-9 w-[min(14rem,56vw)]">
          <span className="block h-[3px] overflow-hidden rounded-full bg-[#14532d]/12">
            <span ref={ldBar} style={{ transform: "scaleX(0)" }} className="block h-full origin-left rounded-full bg-gradient-to-r from-[#14532d] via-[#22a559] to-[#eab308]" />
          </span>
          <p className="mt-3 text-center font-mono text-[0.68rem] uppercase tracking-[0.34em] text-[#14532d]/65">Loading</p>
        </div>
      </div>

      {/* atmosphere: soft green light, champagne warmth — plain gradients, no dots, no circles */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 55% at 50% 24%, rgba(34,150,80,0.16), transparent 70%), radial-gradient(ellipse 70% 50% at 50% 100%, rgba(217,185,106,0.22), transparent 70%), radial-gradient(ellipse 45% 40% at 8% 90%, rgba(22,163,74,0.08), transparent 70%), #f6faf6",
        }}
      />

      {/* night sky for the 2026 celebration: deep emerald to black, a faint haze low down */}
      <div
        className="i-night pointer-events-none absolute inset-0 opacity-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 38%, #0d3a24 0%, #061a11 50%, #020806 100%), #020806",
        }}
      >
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(0deg,rgba(201,162,77,0.14),transparent)]" />
      </div>

      {/* 1 — calendar page */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 max-sm:pb-24">
        <div className="i-cal-glow pointer-events-none absolute h-[min(30rem,86vw)] w-[min(30rem,86vw)] rounded-full bg-[radial-gradient(circle,rgba(250,204,21,0.45),rgba(34,197,94,0.25)_45%,transparent_70%)] opacity-0" />
        <div ref={cardEl} className="i-cal relative z-40 w-[min(22rem,82vw)] rounded-[1.4rem] border border-white bg-white shadow-[0_40px_80px_-30px_rgba(20,83,45,0.45),0_2px_0_rgba(255,255,255,0.9)_inset] opacity-0">
          <div className="relative flex h-11 items-center justify-center rounded-t-[1.3rem] bg-gradient-to-r from-[#14532d] via-[#1f7a43] to-[#2f8f4e]">
            <span className="absolute left-6 top-2 h-3 w-3 rounded-full bg-[#f6faf6] shadow-inner" />
            <span className="absolute right-6 top-2 h-3 w-3 rounded-full bg-[#f6faf6] shadow-inner" />
            <span className="font-display text-[0.68rem] font-semibold uppercase tracking-[0.5em] text-white/90">Netkathir</span>
          </div>
          <div className="i-cal-year relative flex h-[clamp(7.2rem,min(24vh,24vw),11rem)] items-center justify-center rounded-b-[1.3rem] bg-white">
            <span ref={curEl} className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(180deg,#14532d_0%,#1f7a43_55%,#c9a24d_115%)] bg-clip-text font-display text-[clamp(4.6rem,min(17vh,19vw),8rem)] font-light leading-none tracking-[-0.05em] text-transparent tabular-nums [backface-visibility:hidden]">
              2015
            </span>
            <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-b-[1.3rem]"><span className="i-shine absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/80 to-transparent" /></span>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} ref={(el) => { sheetEls.current[n] = el; }} className="pointer-events-none absolute inset-0 z-10 opacity-0">
                <div className="nk-paper absolute inset-0 will-change-transform [backface-visibility:hidden]">
                  <div className="nk-sheet absolute inset-0 flex items-center justify-center rounded-b-[1.3rem] bg-white shadow-[0_14px_30px_-8px_rgba(20,83,45,0.35)]">
                    <span className="nk-word font-display text-[clamp(4.6rem,min(17vh,19vw),8rem)] font-light leading-none tracking-[-0.05em] text-[#1f7a43] tabular-nums">2015</span>
                  </div>
                  {/* the paper plane (nose up): shaded half, crease, lit half */}
                  <svg className="nk-plane absolute inset-0 h-full w-full opacity-0 " viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                    <polygon points="46,14 50,0 50,74 0,94" fill="#dbe4f0" />
                    <polygon points="50,0 54,14 100,94 50,74" fill="#ffffff" />
                    <line x1="50" y1="0" x2="50" y2="74" stroke="#9fb0c8" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="i-track relative z-0 mt-6 flex w-[min(18rem,70vw)] items-center gap-3 opacity-0">
          <span className="font-mono text-[0.62rem] tracking-[0.16em] text-[#14532d]/55">2015</span>
          <span className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-[#14532d]/12">
            <span ref={barEl} className="absolute inset-y-0 left-0 w-0 rounded-full bg-gradient-to-r from-[#1f7a43] to-[#c9a24d]" />
          </span>
          <span className="font-mono text-[0.62rem] tracking-[0.16em] text-[#c9a24d]">2026</span>
        </div>
      </div>

      {/* the monumental 2026 the particles rebuild: solid metallic gold, a light sweep, an anamorphic flare */}
      <div className="i-big-wrap pointer-events-none absolute inset-0 z-[35] flex will-change-transform flex-col items-center justify-center px-4">
        <span aria-hidden className="i-big-halo absolute h-[min(46rem,120vw)] w-[min(46rem,120vw)] rounded-full opacity-0 bg-[radial-gradient(circle,rgba(250,204,21,0.22),rgba(34,150,80,0.12)_45%,transparent_70%)]" />
        <div className="relative -translate-y-[2vh]">
          <span
            ref={bigEl}
            className="i-big relative block will-change-[transform,opacity] font-display text-[clamp(6rem,min(30vw,40vh),24rem)] font-semibold leading-none tracking-[-0.04em] tabular-nums opacity-0"
            style={{
              backgroundImage: "linear-gradient(180deg,#fff7dc 0%,#f6dc8a 28%,#d4a944 50%,#8a6414 68%,#c9a24d 84%,#f6dc8a 100%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              filter: "drop-shadow(0 0 30px rgba(250,204,21,0.35)) drop-shadow(0 20px 40px rgba(0,0,0,0.6))",
            }}
          >
            2026
          </span>
          {/* light sweeping across the metal */}
          <span
            aria-hidden
            className="i-big-shine pointer-events-none absolute inset-0 block font-display text-[clamp(6rem,min(30vw,40vh),24rem)] font-semibold leading-none tracking-[-0.04em] tabular-nums"
            style={{
              backgroundImage: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.95) 50%, transparent 60%)",
              backgroundSize: "250% 100%",
              backgroundPosition: "160% 0",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            2026
          </span>
        </div>
        <div className="mt-[clamp(0.6rem,2vh,1.4rem)] flex items-center gap-4">
          <span className="i-cap-rule h-px w-10 origin-right scale-x-0 bg-gradient-to-l from-[#d4a944] to-transparent sm:w-20" />
          <span className="i-cap whitespace-nowrap font-mono text-[0.85rem] font-semibold uppercase text-[#f6dc8a] opacity-0 sm:text-[1.15rem]">Eleven years and counting</span>
          <span className="i-cap-rule h-px w-10 origin-left scale-x-0 bg-gradient-to-r from-[#d4a944] to-transparent sm:w-20" />
        </div>
      </div>

      {/* 2 — 3D logo (mounted only while needed) or the static logo on weak devices */}
      {gl ? (
        // the wrapper always exists (the timeline targets it); the heavy 3D scene inside mounts only while needed
        <div className="i-scene absolute inset-0 opacity-0">{sceneOn && <IntroScene state={state} onReady={onReady} run={logoRun} />}</div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/images/brand/netkathir-logo-hd-1100.webp" alt="Netkathir Technologies" width={1100} height={451} className="i-fallback absolute left-1/2 top-[21%] w-[min(34rem,78vw)] -translate-x-1/2 -translate-y-1/2 opacity-0 drop-shadow-[0_18px_30px_rgba(20,83,45,0.25)]" />
      )}

      <div className="i-content pointer-events-none absolute inset-x-0 top-[40%] flex flex-col items-center px-6 text-center max-sm:top-[35%] [@media(max-height:700px)]:top-[36%] [@media(max-height:700px)_and_(max-width:639px)]:top-[32%]">
        <div className="i-eleven relative grid h-[clamp(7.4rem,min(25vh,46vw),13.4rem)] w-[clamp(7.4rem,min(25vh,46vw),13.4rem)] place-items-center opacity-0 [@media(max-height:700px)]:h-[7.4rem] [@media(max-height:700px)]:w-[7.4rem]">
          {/* slow rotating light rays */}
          <span aria-hidden className="absolute -inset-[70%] rounded-full opacity-80" style={{ background: "repeating-conic-gradient(from 0deg, rgba(234,179,8,0.34) 0deg 3.5deg, transparent 3.5deg 15deg)", WebkitMaskImage: "radial-gradient(circle, #000 14%, transparent 62%)", maskImage: "radial-gradient(circle, #000 14%, transparent 62%)" }} />
          <span aria-hidden className="absolute -inset-[18%] rounded-full bg-[radial-gradient(circle,rgba(250,204,21,0.34),rgba(34,150,80,0.14)_55%,transparent_72%)]" />
          {/* gold rings, laurel wreath and a ring of lettering that turns */}
          <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            <defs>
              <linearGradient id="in-gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#f6dc8a" />
                <stop offset="0.5" stopColor="#c9a24d" />
                <stop offset="1" stopColor="#8a6414" />
              </linearGradient>
              <linearGradient id="in-leaf" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0" stopColor="#14532d" />
                <stop offset="0.55" stopColor="#2f9e57" />
                <stop offset="1" stopColor="#8be0a2" />
              </linearGradient>
              <linearGradient id="in-leaf2" x1="1" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor="#0f3d22" />
                <stop offset="0.55" stopColor="#237a45" />
                <stop offset="1" stopColor="#6fcf8d" />
              </linearGradient>
              <path id="in-ring" d="M100,100 m-98,0 a98,98 0 1,1 196,0 a98,98 0 1,1 -196,0" />
            </defs>
            <circle cx="100" cy="100" r="70" fill="rgba(255,255,255,0.78)" stroke="url(#in-gold)" strokeWidth="3" />
            <circle cx="100" cy="100" r="64" fill="none" stroke="url(#in-gold)" strokeWidth="0.9" strokeDasharray="1.5 3.2" />
            <g className="origin-center [animation:nk-spin_38s_linear_infinite] [will-change:transform]" style={{ transformOrigin: "100px 100px" }}>
              <text fontSize="8.2" fontWeight="700" letterSpacing="3.2" fill="#9a6f12" fontFamily="var(--font-display), sans-serif">
                <textPath href="#in-ring">ELEVEN YEARS · ONE TEAM · ELEVEN YEARS · ONE TEAM · ELEVEN YEARS ·</textPath>
              </text>
            </g>
            {[-1, 1].map((side) => (
              <path key={side} className="i-stem" d={stemPath(side)} pathLength={1} stroke="#2f6b3a" strokeWidth="1.8" strokeLinecap="round" fill="none" strokeDasharray="1" strokeDashoffset="1" />
            ))}
            {LEAVES.map((l) => (
              <g key={l.key} transform={`translate(${l.x.toFixed(2)} ${l.y.toFixed(2)}) rotate(${l.rot.toFixed(1)}) scale(${l.size.toFixed(3)})`}>
                <g className="i-wl">
                  <g>
                    <path d="M0 0 C5 -5 8.4 -13 0 -25 C-8.4 -13 -5 -5 0 0Z" fill={l.tone ? "url(#in-leaf2)" : "url(#in-leaf)"} stroke="#14532d" strokeWidth="0.35" strokeOpacity="0.55" />
                    <path d="M0 -1 L0 -21" stroke="rgba(255,255,255,0.5)" strokeWidth="0.55" strokeLinecap="round" />
                    <path d="M0 -6 L3 -10 M0 -6 L-3 -10 M0 -11 L2.6 -15 M0 -11 L-2.6 -15 M0 -16 L1.7 -19 M0 -16 L-1.7 -19" stroke="rgba(255,255,255,0.28)" strokeWidth="0.35" fill="none" />
                  </g>
                </g>
              </g>
            ))}
            {/* gold berries at the stem tips and a bow where the branches meet */}
            {[-1, 1].map((side) => (
              <circle key={`b${side}`} className="i-wl" cx={100 + side * 30} cy={26} r="2.6" fill="url(#in-gold)" stroke="#8a6414" strokeWidth="0.4" />
            ))}
            <g transform="translate(100 182)" className="i-wl">
              <path d="M0 0 C-10 -7 -17 -2 -14 5 C-10 9 -3 4 0 0Z M0 0 C10 -7 17 -2 14 5 C10 9 3 4 0 0Z" fill="url(#in-gold)" stroke="#8a6414" strokeWidth="0.5" />
              <path d="M0 0 L-6 12 L-2 10 L0 14 L2 10 L6 12Z" fill="url(#in-gold)" stroke="#8a6414" strokeWidth="0.4" />
              <circle r="2.4" fill="#f6dc8a" stroke="#8a6414" strokeWidth="0.4" />
            </g>
          </svg>
          {STARS.map(([x, y, sz], k) => (
            <span key={k} aria-hidden className="i-star absolute text-[#e6b422]" style={{ left: `${x}%`, top: `${y}%`, width: sz, height: sz }}>
              <svg viewBox="0 0 20 20" className="h-full w-full" fill="currentColor"><path d="M10 0l2.2 7.8L20 10l-7.8 2.2L10 20l-2.2-7.8L0 10l7.8-2.2z" /></svg>
            </span>
          ))}
          <span className="relative block overflow-hidden px-1">
            <span className="block bg-[linear-gradient(180deg,#14532d_0%,#1f7a43_44%,#c9a24d_100%)] bg-clip-text font-display text-[clamp(3.4rem,min(11.5vh,10vw),6.6rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-transparent [filter:drop-shadow(0_1px_0_rgba(255,255,255,0.9))_drop-shadow(0_8px_12px_rgba(20,83,45,0.25))]">11</span>
          </span>
        </div>
        <div className="mt-[clamp(0.9rem,2.8vh,1.8rem)] flex w-full max-w-[calc(100vw-3rem)] items-center justify-center gap-3 sm:gap-6">
          <span className="i-rule h-px w-6 shrink-0 origin-right scale-x-0 bg-gradient-to-l from-[#c9a24d] to-transparent sm:w-16" />
          <span className="i-label whitespace-nowrap rounded-full bg-[linear-gradient(100deg,#f3dc8f,#d9b254_50%,#f3dc8f)] px-4 py-1.5 font-display text-[0.62rem] font-bold uppercase text-[#3a2a05] opacity-0 shadow-[0_8px_18px_-8px_rgba(154,111,18,0.7)] sm:text-[0.78rem]">Years of Excellence</span>
          <span className="i-rule h-px w-6 shrink-0 origin-left scale-x-0 bg-gradient-to-r from-[#c9a24d] to-transparent sm:w-16" />
        </div>
        {/* the anniversary note: one short paragraph on a glass card, gold on the key phrases */}
        <div className="i-msg relative mt-[clamp(1.2rem,3.8vh,2.4rem)] w-full max-w-[min(54rem,100%)] overflow-hidden rounded-[1.4rem] border border-white bg-white/75 px-5 pb-4 pt-5 opacity-0 shadow-[0_24px_60px_-30px_rgba(20,83,45,0.55),0_0_0_1px_rgba(201,162,77,0.22)] sm:px-8 sm:pb-5 sm:pt-6 [@media(max-height:700px)]:px-4 [@media(max-height:700px)]:pb-3 [@media(max-height:700px)]:pt-4">
          <span aria-hidden className="i-msg-bar absolute inset-x-8 top-0 h-[3px] origin-center rounded-b bg-gradient-to-r from-transparent via-[#d4a944] to-transparent" />
          <span aria-hidden className="i-msg-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/80 to-transparent" />
          <p className="relative text-balance font-display text-[clamp(1rem,min(2.5vh,4vw),1.3rem)] font-medium leading-[1.55] tracking-[-0.01em] text-[#14532d] [@media(max-height:700px)]:text-[0.98rem] [@media(max-height:700px)]:leading-[1.45]">
            {NOTE_WORDS.map(({ w, hl }, k) => (
              <span
                key={k}
                className={`i-w mr-[0.27em] inline-block opacity-0 last:mr-0 ${hl ? "font-semibold bg-[linear-gradient(100deg,#9a6f12,#d4a944_55%,#8a6414)] bg-clip-text text-transparent" : ""}`}
              >
                {w}
              </span>
            ))}
          </p>
        </div>
      </div>

      {/* celebration canvas (fireworks + gold glitter, drawn behind the calendar card) */}
      <canvas ref={fxEl} aria-hidden className="i-fx pointer-events-none absolute inset-0 z-[30] h-full w-full" />

      <button
        onClick={dismiss}
        className="group absolute right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-[90] flex items-center gap-2 rounded-full bg-[#14532d] px-5 py-2.5 text-[0.75rem] font-bold uppercase tracking-[0.24em] text-white shadow-[0_10px_28px_-8px_rgba(20,83,45,0.7)] transition-all duration-300 hover:bg-[#166534] hover:shadow-[0_14px_34px_-8px_rgba(20,83,45,0.85)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a] sm:right-8 sm:bottom-8 [@media(min-width:640px)_and_(max-height:700px)]:bottom-auto [@media(min-width:640px)_and_(max-height:700px)]:top-4"
        aria-label="Skip the introduction"
      >
        Skip
        <span className="inline-block transition-transform duration-300 group-hover:translate-x-1" aria-hidden>→</span>
      </button>
    </div>
  );
}
