"use client";
import "./cinema.css";

import { useCallback, useEffect, useRef, useState } from "react";
import { Great_Vibes } from "next/font/google";
import gsap from "gsap";
import { introInSeason, introSeen, rememberIntro } from "@/lib/consent";
import type { StageState } from "./stage3d";
import { createPortal2D, type PortalState } from "./aiPortal";

const script = Great_Vibes({ weight: "400", subsets: ["latin"], variable: "--font-script", preload: false });

declare global {
  interface Window {
    __nkIntro?: "playing" | "done";
  }
}

const YEARS = Array.from({ length: 12 }, (_, i) => 2015 + i);
const NOTE: [string, boolean][] = [
  ["Eleven years", true],
  [" of building AI-powered software and digital solutions, serving clients across ", false],
  ["eight countries,", true],
  [" with heartfelt gratitude to every partner and team member on this journey.", false],
];
const LOGO = "/images/brand/netkathir-logo-hd-1100.webp";
/** the page behind the film is drawn again (see html.nk-film in globals.css) */
const uncover = () => document.documentElement.classList.remove("nk-film");

/**
 * The anniversary film (≈21 s, skippable):
 *  1. closed velvet under a follow spot, the years running 2015 → 2026,
 *  2. the curtains draw back and tie, the logo is written in by light, a solid gold 11 turns into place,
 *  3. everything breaks into a neural network that the camera flies through, opening onto the home page.
 * It plays by itself on the first visit (`auto`, see IntroFirstVisit) and again from the Home page button (IntroLauncher).
 * The rest of the site waits for the nk:intro-reveal and nk:intro-done events.
 * Dev aid: ?introAt=9 holds the film at that second.
 */
export default function CinemaIntro({ onClose, auto = false }: { onClose: () => void; auto?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const glEl = useRef<HTMLCanvasElement>(null);
  const aiEl = useRef<HTMLCanvasElement>(null);
  const logoEl = useRef<HTMLImageElement>(null);
  const slotEl = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const closed = useRef(false);
  const [flat, setFlat] = useState(false); // no WebGL: gold lettering stands in for the 3D 11

  const finish = useCallback(() => {
    if (closed.current) return;
    closed.current = true;
    if (auto) rememberIntro();
    tl.current?.kill();
    uncover();
    window.__nkIntro = "done";
    document.documentElement.style.overflow = "";
    window.dispatchEvent(new Event("nk:intro-reveal"));
    window.dispatchEvent(new Event("nk:intro-done"));
    onClose();
  }, [auto, onClose]);

  const skip = useCallback(() => {
    tl.current?.pause();
    uncover();
    gsap.to(root.current, { opacity: 0, duration: 0.45, ease: "power2.out", onComplete: finish });
    window.dispatchEvent(new Event("nk:intro-reveal"));
  }, [finish]);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    if (auto && !query.has("introAt") && (!introInSeason() || introSeen() || document.documentElement.classList.contains("nk-intro-seen") || window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      window.__nkIntro = "done";
      window.dispatchEvent(new Event("nk:intro-done"));
      onClose();
      return;
    }
    const el = root.current!;
    closed.current = false;
    window.__nkIntro = "playing";
    window.dispatchEvent(new CustomEvent("nk:menu", { detail: true })); // hold the smooth scroll while the film covers the page
    document.documentElement.style.overflow = "hidden";
    document.documentElement.classList.add("nk-film");
    gsap.ticker.lagSmoothing(0);

    const stage: StageState = { light: 0, spot: 0, open: 0, eleven: 0, sweep: 0, confetti: 0, fade: 0 };
    const portal: PortalState = { veil: 0, gather: 0, warp: 0, iris: 0 };
    let dead = false;
    let gl: ReturnType<typeof import("./stage3d").createStage> | null = null;
    const stageReady = import("./stage3d")
      .then(async (m) => {
        if (dead || closed.current) return;
        gl = m.createStage(glEl.current!, stage, () => slotEl.current);
        await gl.warm();
      })
      .catch(() => setFlat(true)); // no WebGL, or the file did not arrive
    const ai = createPortal2D(aiEl.current!, portal, el);

    // a device that cannot keep up gets a softer 3D picture instead of a stuttering one
    let frames = 0;
    let spent = 0;
    const tick = (_: number, ms: number) => {
      const dt = Math.min(0.05, ms / 1000);
      if (gl && tl.current?.isActive() && tl.current.time() < 6.4) {
        spent += Math.min(ms, 100);
        if (++frames === 30) {
          if (spent / frames > 20) gl.soften();
          frames = spent = 0;
        }
      }
      if (stage.fade < 0.999) gl?.render(dt);
      ai.render(dt);
    };
    gsap.ticker.add(tick);
    const onResize = () => {
      gl?.resize();
      ai.resize();
    };
    window.addEventListener("resize", onResize);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && skip();
    window.addEventListener("keydown", onKey);

    const ctx = gsap.context(() => {
      const t = gsap.timeline({ paused: true, onComplete: finish });
      tl.current = t;

      // ---- 1. closed curtain: the years run past under the spot
      t.to(stage, { light: 0.34, duration: 1.1, ease: "power2.out" }, 0)
        .to(stage, { spot: 1, duration: 1.2, ease: "power2.inOut" }, 0.15)
        .fromTo(".ci-years", { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.9, ease: "power3.out" }, 0.35)
        .fromTo(".ci-reel", { yPercent: 0 }, { yPercent: -(100 * (YEARS.length - 1)) / YEARS.length, duration: 2.7, ease: "power3.inOut" }, 1.0)
        .fromTo(".ci-rail i", { scaleX: 0 }, { scaleX: 1, duration: 2.7, ease: "power3.inOut" }, 1.0)
        .fromTo(".ci-cap-a", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6 }, 0.6)
        .to(".ci-cap-a", { opacity: 0, duration: 0.35 }, 2.7)
        .fromTo(".ci-cap-b", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6 }, 3.3)
        .to(".ci-years", { opacity: 0, scale: 1.35, duration: 0.75, ease: "power2.in" }, 4.25);

      // ---- 2. the curtains draw back onto the celebration
      t.to(stage, { open: 1, duration: 3.4, ease: "sine.inOut" }, 4.7)
        .to(stage, { light: 1, duration: 1.8, ease: "power2.inOut" }, 4.7)
        .fromTo(".ci-stage", { scale: 1.12 }, { scale: 1, duration: 4, ease: "power2.out" }, 4.7)
        .fromTo(".ci-beam", { opacity: 0, rotate: (i: number) => (i ? -32 : 32) }, { opacity: 1, rotate: (i: number) => (i ? -17 : 17), duration: 2.4, ease: "power2.out" }, 5.1)
        .fromTo(".ci-logo", { "--rv": 0 }, { "--rv": 1, duration: 1.7, ease: "power1.inOut" }, 5.7)
        .fromTo(".ci-scan", { opacity: 0 }, { opacity: 1, duration: 0.25, yoyo: true, repeat: 1, repeatDelay: 1.2 }, 5.7)
        .fromTo(".ci-cele", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }, 6.7)
        .fromTo(".ci-rule", { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "power3.inOut" }, 6.8)
        .to(stage, { eleven: 1, duration: 2, ease: "power3.out" }, 7.0)
        .fromTo(".ci-flat11", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.2, ease: "power3.out" }, 7.0)
        .to(stage, { confetti: 1, duration: 1.4 }, 7.6)
        .fromTo(".ci-th", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, 7.9)
        .fromTo(".ci-year", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.65, ease: "power2.out" }, 7.9)
        .fromTo(".ci-anni", { opacity: 0, scaleX: 1.14 }, { opacity: 1, scaleX: 1, duration: 1.2, ease: "power3.out" }, 8.4)
        .fromTo(stage, { sweep: 0 }, { sweep: 1, duration: 1.5, ease: "power1.inOut", immediateRender: false }, 8.9)
        .fromTo(".ci-band", { clipPath: "inset(0 50% 0 50%)" }, { clipPath: "inset(0 0% 0 0%)", duration: 0.9, ease: "power3.inOut" }, 9.1)
        .fromTo(".ci-note", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1, ease: "power3.out" }, 9.6);

      // ---- 3. into the network, and through it to the home page
      const X = 16.6; // the anniversary poster stays until here, long enough to read
      t.call(() => ai.seed(logoEl.current, slotEl.current), undefined, X)
        .to(".ci-stage", { opacity: 0, scale: 1.08, duration: 0.8, ease: "power2.in" }, X + 0.05)
        .set(".ci-stage", { visibility: "hidden" }, X + 0.9)
        .to(portal, { veil: 1, duration: 0.9, ease: "power2.inOut" }, X + 0.05)
        .to(stage, { fade: 1, duration: 0.7, ease: "power2.in" }, X + 0.05)
        .set(".ci-gl", { opacity: 0 }, X + 0.8)
        .fromTo(portal, { gather: 0 }, { gather: 1, duration: 1.6, ease: "power1.inOut", immediateRender: false }, X + 0.1)
        .fromTo(".ci-ai", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5 }, X + 1.2)
        .fromTo(".ci-ai i", { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: "power1.inOut" }, X + 1.3)
        .to(".ci-ai", { opacity: 0, scale: 1.3, duration: 0.4, ease: "power2.in" }, X + 2.45)
        .to(portal, { warp: 1, duration: 1.2, ease: "power1.in" }, X + 2.35)
        .call(
          () => {
            uncover();
            window.dispatchEvent(new Event("nk:intro-reveal"));
          },
          undefined,
          X + 2.7,
        )
        .to(".ci-skip", { opacity: 0, duration: 0.3 }, X + 2.8)
        .set(el, { backgroundColor: "transparent" }, X + 2.9)
        .set(".ci-base", { opacity: 0 }, X + 2.9)
        .to(portal, { iris: 1, duration: 1.15, ease: "power1.inOut" }, X + 2.95);
    }, root);

    let safety = 0;
    const at = query.get("introAt");
    let started = false;
    const start = () => {
      if (started || dead || closed.current) return;
      started = true;
      window.clearTimeout(safety);
      const loader = el.querySelector(".ci-loader");
      gsap.to(loader, { opacity: 0, duration: 0.4, onComplete: () => void gsap.set(loader, { display: "none" }) });
      if (at) tl.current?.pause().time(Number(at));
      else tl.current?.play(0);
    };
    safety = window.setTimeout(start, 9000); // never hold the visitor longer than this
    Promise.all([stageReady, document.fonts?.ready, logoEl.current?.decode().catch(() => undefined), new Promise((r) => setTimeout(r, 700))]).then(start);

    return () => {
      dead = true;
      window.clearTimeout(safety);
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
      ctx.revert();
      gl?.dispose();
      el.style.maskImage = "";
      uncover();
      document.documentElement.style.overflow = "";
      if (!closed.current) {
        window.__nkIntro = "done";
        window.dispatchEvent(new Event("nk:intro-done"));
      }
    };
  }, [auto, finish, skip, onClose]);

  return (
    <div ref={root} data-nk-intro={auto ? "auto" : "replay"} data-flat={flat ? "" : undefined} className={`ci ${script.variable}`} role="dialog" aria-label="Netkathir Technologies, eleventh year anniversary">
      <div className="ci-base" aria-hidden />

      {/* the celebration, behind the curtains */}
      <div className="ci-stage">
        <span className="ci-beam ci-beam-l" aria-hidden />
        <span className="ci-beam ci-beam-r" aria-hidden />
        <span className="ci-floor" aria-hidden />

        <div className="ci-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={logoEl} src={LOGO} srcSet={`/images/brand/netkathir-logo-hd-640.webp 640w, ${LOGO} 1100w`} sizes="(orientation: portrait) 75vw, 28rem" loading="lazy" alt="Netkathir Technologies" width={1100} height={451} />
          <span className="ci-scan" aria-hidden />
        </div>
        <p className="ci-cele">
          <span className="ci-rule ci-rule-l" aria-hidden />
          <span className="ci-script">Celebrating</span>
          <span className="ci-rule ci-rule-r" aria-hidden />
        </p>
        <div className="ci-row">
          <div ref={slotEl} className="ci-slot">
            {flat && <span className="ci-flat11">11</span>}
            <sup className="ci-th">th</sup>
          </div>
          <span className="ci-year">
            <span className="ci-script">Year</span>
          </span>
        </div>
        <h2 className="ci-anni">Anniversary</h2>
        <p className="ci-band">A journey of excellence continues</p>
        <p className="ci-note">
          {NOTE.map(([text, strong]) => (strong ? <strong key={text}>{text}</strong> : <span key={text}>{text}</span>))}
        </p>
      </div>

      <canvas ref={glEl} className="ci-gl" aria-hidden />

      {/* the years, over the closed curtain */}
      <div className="ci-years" aria-hidden>
        <p className="ci-cap">
          <span className="ci-cap-a">Where it began</span>
          <span className="ci-cap-b">Over a decade of excellence</span>
        </p>
        <div className="ci-window">
          <div className="ci-reel">
            {YEARS.map((y) => (
              <span key={y}>{y}</span>
            ))}
          </div>
        </div>
        <span className="ci-rail">
          <i />
        </span>
      </div>

      <canvas ref={aiEl} className="ci-net" aria-hidden />
      <p className="ci-ai" aria-hidden>
        Our next chapter begins
        <span>
          <i />
        </span>
      </p>

      <div className="ci-loader">
        <span />
      </div>

      <button type="button" onClick={skip} className="ci-skip" aria-label="Skip the introduction">
        Skip <span aria-hidden>→</span>
      </button>
    </div>
  );
}
