"use client";

import { startTransition, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { startFlow } from "./ecoFlow";

/**
 * The AI technology ecosystem for the preview hero: the reference render (a glass brain on a layered platform, linked to cloud, database,
 * security, search, gears and infrastructure pads) with a light animation layer drawn exactly over its objects (viewBox = the image's own
 * 1672×941 pixels): light travelling the connecting lines, glowing nodes, counter-rotating rings, a pulsing brain and shield, and a few
 * floating glass cubes. Everything animates with transforms, opacity and stroke offsets; there is no WebGL and no blur filter, so it is
 * light on every browser. It pauses off screen, follows the pointer with a very small tilt on desktops, and is still under reduced motion.
 */
const W = 1672;
const H = 941;

const NODES: [number, number, string][] = [
  [330, 272, "#22c55e"],
  [1268, 268, "#06b6d4"],
  [480, 340, "#22c55e"],
  [1108, 338, "#06b6d4"],
  [290, 563, "#06b6d4"],
  [590, 584, "#22c55e"],
  [1040, 580, "#06b6d4"],
  [1332, 640, "#22c55e"],
  [688, 409, "#22c55e"],
  [945, 408, "#22c55e"],
  [812, 445, "#06b6d4"],
];
const CUBES: [number, number, number, number][] = [
  [690, 78, 1, 0],
  [1190, 112, 0.9, 1.6],
  [1612, 612, 1.1, 3.1],
  [128, 858, 1, 0.8],
  [1012, 906, 0.9, 2.3],
  [60, 262, 0.9, 3.9],
];
const TWINKLE: [number, number][] = [
  [560, 110],
  [1010, 120],
  [1180, 470],
  [450, 470],
  [260, 640],
  [1480, 700],
  [900, 700],
  [1330, 140],
  [380, 800],
  [1560, 480],
];

// a small neural lattice inside the glass cylinder, around the brain
const LATTICE: [number, number][] = [
  [745, 300], [785, 268], [840, 262], [885, 290], [905, 335], [880, 380],
  [830, 398], [775, 385], [740, 345], [815, 320], [780, 335], [850, 345],
];
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 0],
  [9, 10], [9, 11], [9, 2], [9, 6], [10, 0], [10, 7], [11, 3], [11, 5], [9, 1], [10, 8], [11, 4],
];
// data tokens that rise out of the platform through the glass: text, x, seconds, offset
const TOKENS: [string, number, number, number][] = [
  ["•", 700, 5.6, 0], ["•", 760, 7.4, 1.4], ["•", 850, 6.2, 2.6], ["•", 925, 8, 0.8], ["•", 800, 6.8, 3.6], ["•", 880, 7.2, 4.4], ["•", 735, 6, 5.2],
];
// light dots on the infrastructure blocks
const BLOCK_DOTS: [number, number][] = [[1160, 712], [1198, 702], [1236, 722], [1272, 708], [1212, 744], [1176, 740], [1252, 750]];


// each cut-out object of the render: the sprite plus the light effects that belong to it, in the same full-picture coordinates
const LAYERS: Record<string, { x: number; y: number; w: number; h: number }> = {
  cloud: { x: 140, y: 54, w: 255, h: 193 },
  db: { x: 1276, y: 50, w: 165, h: 215 },
  shield: { x: 1358, y: 388, w: 149, h: 199 },
  mag: { x: 297, y: 598, w: 233, h: 169 },
  hub: { x: 792, y: 98, w: 103, h: 99 },
  brain: { x: 709, y: 236, w: 237, h: 189 },
  srv: { x: 132, y: 369, w: 179, h: 192 },
  blk: { x: 1127, y: 637, w: 182, h: 157 },
  g1: { x: 746, y: 726, w: 91, h: 63 },
  g2: { x: 741, y: 760, w: 93, h: 67 },
  g3: { x: 797, y: 756, w: 79, h: 63 },
};
const sprite = (name: string) => {
  const l = LAYERS[name];
  return { left: `${(l.x / W) * 100}%`, top: `${(l.y / H) * 100}%`, width: `${(l.w / W) * 100}%` };
};

function Obj({ name, children }: { name: string; children?: ReactNode }) {
  const l = LAYERS[name];
  return (
    <div className={`eco-obj eco-obj-${name}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/images/hero/eco/${name}.webp`} alt="" width={l.w} height={l.h} decoding="async" draggable={false} className="absolute block h-auto select-none" style={sprite(name)} />
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" fill="none">
        {children}
      </svg>
    </div>
  );
}

function Gear({ name }: { name: string }) {
  const l = LAYERS[name];
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/images/hero/eco/${name}.webp`} alt="" width={l.w} height={l.h} decoding="async" draggable={false} className={`eco-gear eco-${name} absolute block h-auto select-none`} style={sprite(name)} />;
}

function CubeFloat({ x, y, s, d }: { x: number; y: number; s: number; d: number }) {
  const w = (24 * s * 1.7 * 100) / W;
  return (
    <div className="eco-cube" style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, width: `${w}%`, animationDelay: `${-d}s` }}>
      <svg viewBox="-12 -12 24 24" className="block h-auto w-full" fill="none">
        <path d="M0 -10 L10 -5 L0 0 L-10 -5Z" fill="#ffffff" stroke="#ffffff" strokeOpacity=".9" />
        <path d="M-10 -5 L0 0 L0 10 L-10 5Z" fill="#c9f7e3" fillOpacity=".92" stroke="#ffffff" strokeOpacity=".8" />
        <path d="M10 -5 L0 0 L0 10 L10 5Z" fill="#bff3f6" fillOpacity=".92" stroke="#ffffff" strokeOpacity=".8" />
        <path d="M0 -10 L10 -5 L0 0 L-10 -5Z M0 0 V10" stroke="#10b981" strokeOpacity=".45" strokeWidth=".8" />
      </svg>
    </div>
  );
}


/** the rings round the platform, drawn twice (back half under the objects, front half over them) so they pass behind the glass dome and the brain */
function Rings() {
  return (
    <>
      {/* glassy glow on the rims: wide, soft bands of green and light blue under the crisp rings */}
      <g className="eco-rimglow">
        <ellipse cx="820" cy="472" rx="326" ry="128" stroke="#34d399" strokeOpacity=".1" strokeWidth="26" />
        <ellipse cx="820" cy="472" rx="326" ry="128" stroke="#6ee7b7" strokeOpacity=".16" strokeWidth="12" />
        <ellipse cx="820" cy="505" rx="300" ry="116" stroke="#22d3ee" strokeOpacity=".1" strokeWidth="26" />
        <ellipse cx="820" cy="505" rx="300" ry="116" stroke="#67e8f9" strokeOpacity=".18" strokeWidth="12" />
      </g>
      {/* the platform: rings turning in opposite directions, with a bright arc of light running round each */}
      <g className="eco-rings">
        <ellipse className="eco-dash-a" cx="820" cy="472" rx="326" ry="128" stroke="#34d399" strokeOpacity=".55" strokeWidth="2" strokeDasharray="8 16" />
        <ellipse className="eco-dash-b" cx="820" cy="505" rx="300" ry="116" stroke="#22d3ee" strokeOpacity=".5" strokeWidth="2" strokeDasharray="4 12" />
        <ellipse className="eco-arc-a" cx="820" cy="472" rx="326" ry="128" stroke="#ecfdf5" strokeWidth="9" strokeLinecap="round" strokeOpacity=".28" pathLength={1000} />
        <ellipse className="eco-arc-a" cx="820" cy="472" rx="326" ry="128" stroke="#10b981" strokeWidth="3.4" strokeLinecap="round" pathLength={1000} />
        <ellipse className="eco-arc-b" cx="820" cy="505" rx="300" ry="116" stroke="#ecfeff" strokeWidth="9" strokeLinecap="round" strokeOpacity=".28" pathLength={1000} />
        <ellipse className="eco-arc-b" cx="820" cy="505" rx="300" ry="116" stroke="#06b6d4" strokeWidth="3.4" strokeLinecap="round" pathLength={1000} />
      </g>
      <ellipse className="eco-breathe" cx="820" cy="488" rx="255" ry="92" stroke="#22c55e" strokeWidth="5" strokeOpacity=".5" />
    </>
  );
}

/** comets and particles orbiting the brain: the half of each orbit that lies behind the brain is drawn under it */
function Orbiters() {
  return (
    <>
      {/* comets orbiting the brain */}
      {[0, 1, 2].map((i) => (
        <g key={i} className="eco-signal">
          <circle r="11" fill="url(#eco-p)" opacity=".9" />
          <circle r="3.4" fill="#10b981" />
          <animateMotion dur={`${6.5 + i * 1.2}s`} begin={`${-i * 2.2}s`} repeatCount="indefinite" path="M680 340 a135 52 0 1 0 270 0 a135 52 0 1 0 -270 0" />
        </g>
      ))}
      {/* tiny particles circling the brain */}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} className="eco-signal">
          <circle r="3.2" fill="#ffffff" stroke="#2dd4bf" strokeWidth="1.2" />
          <animateMotion dur={`${9 + i * 1.7}s`} begin={`${-i * 2.3}s`} repeatCount="indefinite" path={i % 2 ? "M690 330 a125 70 0 1 1 250 0 a125 70 0 1 1 -250 0" : "M700 325 a115 40 0 1 0 230 0 a115 40 0 1 0 -230 0"} />
        </g>
      ))}
    </>
  );
}

/** the parts of the ecosystem, named from what Netkathir really builds (see the Services page); each gets a hover/focus label */
const HOT: { k: string; x: number; y: number; w: number; h: number; side: "top" | "bottom" | "left" | "right"; t: string; d: string; tags: string[] }[] = [
  { k: "brain", x: 827, y: 310, w: 240, h: 200, side: "bottom", t: "AI & GenAI", d: "Agents, RAG and LLMs wired into your own data.", tags: ["GenAI", "Agents", "RAG"] },
  { k: "cloud", x: 275, y: 165, w: 250, h: 190, side: "right", t: "Cloud & DevOps", d: "AWS, Azure and GCP, shipped with Kubernetes and CI/CD.", tags: ["AWS", "Azure", "GCP"] },
  { k: "db", x: 1358, y: 175, w: 190, h: 230, side: "left", t: "Data & Vector DB", d: "Your data made searchable and ready for AI.", tags: ["Vector DB", "RAG"] },
  { k: "shield", x: 1428, y: 490, w: 180, h: 230, side: "left", t: "Security", d: "ISO 27001 certified practices, built into delivery.", tags: ["ISO 27001"] },
  { k: "mag", x: 440, y: 665, w: 250, h: 200, side: "right", t: "AI Search & Analysis", d: "RAG search, soil and crop analysis over your data.", tags: ["RAG", "Soil", "Crop"] },
  { k: "srv", x: 220, y: 470, w: 190, h: 200, side: "right", t: "Infrastructure", d: "Kubernetes, OKD, Docker and AWS IoT, run for you.", tags: ["Kubernetes", "OKD", "Docker"] },
  { k: "blk", x: 1215, y: 735, w: 210, h: 160, side: "top", t: "Enterprise Software", d: ".NET, Java, React, Angular and Flutter products.", tags: ["HRMS", "ERP", "Mobile"] },
  { k: "gears", x: 800, y: 790, w: 140, h: 100, side: "top", t: "Automation", d: "n8n and LangGraph workflows that run the routine work.", tags: ["n8n", "LangGraph"] },
  { k: "hub", x: 842, y: 150, w: 130, h: 110, side: "bottom", t: "Integrations", d: "APIs that join your systems and tools end to end.", tags: ["APIs", "Systems"] },
];

/** keeps a hover card inside the artwork: measures it against the artwork's box and nudges it (CSS vars --sx / --sy) when it would spill out */
function fitTip(btn: HTMLElement, box: HTMLElement) {
  const tip = btn.querySelector<HTMLElement>(".eco-tip");
  if (!tip) return;
  tip.style.setProperty("--sx", "0px");
  tip.style.setProperty("--sy", "0px");
  const t = tip.getBoundingClientRect();
  const b = box.getBoundingClientRect();
  const m = 6;
  let dx = 0;
  let dy = 0;
  if (t.left < b.left + m) dx = b.left + m - t.left;
  else if (t.right > b.right - m) dx = b.right - m - t.right;
  if (t.top < b.top + m) dy = b.top + m - t.top;
  else if (t.bottom > b.bottom - m) dy = b.bottom - m - t.bottom;
  tip.style.setProperty("--sx", `${Math.round(dx)}px`);
  tip.style.setProperty("--sy", `${Math.round(dy)}px`);
}

/** the order the intro tour visits the parts: the AI core first, then round the platform */
const TOUR = ["brain", "cloud", "hub", "db", "shield", "blk", "gears", "mag", "srv"];
const TOUR_MS = 1500; // how long each card stays up

export default function EcosystemArt({ className = "" }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const flowRef = useRef<HTMLCanvasElement>(null);
  const uid = useId().replace(/:/g, ""); // the artwork is drawn twice (phone and desktop): ids must be unique
  // The page arrives with just the base picture. The moving layers are built only for the copy actually on screen
  // (phone or desktop), in a transition so React can yield to scrolling and taps while it does.
  const [live, setLive] = useState(false);
  useEffect(() => {
    const check = () => {
      if (!root.current?.getClientRects().length) return;
      window.removeEventListener("resize", check);
      startTransition(() => setLive(true));
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el || !live) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      el.dataset.calm = "1";
      el.querySelectorAll("svg").forEach((v) => v.pauseAnimations());
      return;
    }
    const shown = () => el.offsetParent !== null;
    let flow: ReturnType<typeof startFlow> | null = null;
    let revealed = false;
    const buildFlow = () => {
      if (flow || !flowRef.current || !shown()) return;
      flow = startFlow(flowRef.current);
      if (revealed) flow?.reveal();
    };
    buildFlow();
    // the grand opening, on every full page load (hard refresh or a typed URL), not when moving between pages: it waits for the welcome intro, then the scene wakes up from the centre outward
    const html = document.documentElement;
    const timers: number[] = [];
    if (html.classList.contains("nk-eco-first")) {
      el.dataset.reveal = "wait";
      let started = false;
      // every picture is decoded before the scene opens, so no object pops in half-drawn
      const decoded = Promise.all(Array.from(el.querySelectorAll("img")).map((i) => (i.decode ? i.decode() : Promise.resolve()).catch(() => {})));
      const go = () => {
        if (started) return;
        started = true;
        el.dataset.reveal = "play";
        html.dataset.ecoReveal = "play"; // the preview hero's text enters on the same cue
        revealed = true;
        flow?.reveal();
        timers.push(
          window.setTimeout(() => {
            el.dataset.reveal = "done";
            html.classList.remove("nk-eco-first");
          }, 6000)
        );
      };
      // start the moment the page is actually on screen: after the welcome intro and once the "Now opening" curtain starts to lift
      const ready = () => window.__nkIntro !== "playing" && (window as unknown as { __nkLoaderOff?: boolean }).__nkLoaderOff === true;
      const poll = window.setInterval(() => {
        if (ready()) {
          window.clearInterval(poll);
          html.dataset.ecoReveal = "play"; // the text never waits for the pictures
          const cap = new Promise((r) => timers.push(window.setTimeout(r, 1800)));
          Promise.race([decoded, cap]).then(go);
        }
      }, 60);
      timers.push(poll);
      timers.push(window.setTimeout(go, 3200));
    }
    // run only while on screen and the tab is visible
    let on = true;
    let scrolling = false;
    let scrollEnd = 0;
    let bandShown = false; // the client logo band is on screen
    const sync = () => {
      const run = on && !bandShown && !document.hidden && !scrolling && window.__nkIntro !== "playing";
      if (run) buildFlow();
      el.dataset.run = run ? "1" : "0";
      flow?.setActive(run);
      el.querySelectorAll("svg").forEach((v) => v.pauseAnimations()); // matches the CSS rule that rests the SVG loops
    };
    const io = new IntersectionObserver(
      (es) => {
        on = es.some((e) => e.isIntersecting && e.intersectionRatio >= 0.25); // a mostly scrolled-away artwork stands still
        sync();
      },
      { threshold: [0, 0.1, 0.25, 0.4] }
    );
    io.observe(el);
    // painting this artwork and sliding the logo band at the same time drops frames, so while the band is
    // really showing (half of it, not just a sliver at the fold) the artwork rests and the band stays smooth
    const band = document.querySelector(".mq-hover-pause");
    const bandIo = new IntersectionObserver(
      ([e]) => {
        bandShown = e.intersectionRatio >= 0.5;
        sync();
      },
      { threshold: [0, 0.5] }
    );
    if (band) bandIo.observe(band);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("nk:intro-done", sync);
    // while the page is being scrolled the artwork holds still (its canvas and SVG would otherwise compete with the scroll for every frame)
    const onScroll = () => {
      if (!on) return;
      if (!scrolling) {
        scrolling = true;
        sync();
      }
      window.clearTimeout(scrollEnd);
      scrollEnd = window.setTimeout(() => {
        scrolling = false;
        sync();
      }, 180);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    sync();

    return () => {
      flow?.destroy();
      timers.forEach((id) => { window.clearTimeout(id); window.clearInterval(id); });
      io.disconnect();
      bandIo.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(scrollEnd);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("nk:intro-done", sync);
    };
  }, [live]);

  // keep every hover card inside the picture (matters on phones, where the picture is narrow)
  useEffect(() => {
    const el = root.current;
    if (!el || !live) return;
    const on = (e: Event) => {
      const b = (e.target as Element | null)?.closest?.<HTMLElement>(".eco-hs");
      if (b) fitTip(b, el);
    };
    el.addEventListener("pointerover", on, { passive: true });
    el.addEventListener("focusin", on);
    // touch screens keep a tapped card "hovered" while the page moves: close it on scroll, allow it again on the next tap
    const touch = window.matchMedia("(hover: none)").matches;
    const shut = () => {
      if (!el.dataset.shut) el.dataset.shut = "1";
      (el.querySelector(".eco-hs:focus") as HTMLElement | null)?.blur();
    };
    const reopen = () => delete el.dataset.shut;
    if (touch) {
      window.addEventListener("scroll", shut, { passive: true });
      el.addEventListener("click", reopen);
    }
    return () => {
      window.removeEventListener("scroll", shut);
      el.removeEventListener("click", reopen);
      el.removeEventListener("pointerover", on);
      el.removeEventListener("focusin", on);
    };
  }, [live]);

  // Intro tour: right after the opening of a full page load, each part shows its hover card in turn (once). Phones skip it. Any hover, tap or focus ends it.
  useEffect(() => {
    const el = root.current;
    if (!el || !live || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(max-width: 1023px)").matches) return; // the auto cards cover the picture on a phone
    const html = document.documentElement;
    if (!html.classList.contains("nk-eco-first")) return; // only on a fresh load, like the opening
    const btns = TOUR.map((k) => el.querySelector<HTMLElement>(`.eco-hs[data-k="${k}"]`)).filter((b): b is HTMLElement => !!b);
    const timers: number[] = [];
    let stopped = false;
    let started = false;
    const clear = () => btns.forEach((b) => b.removeAttribute("data-tour"));
    const stop = () => {
      stopped = true;
      timers.forEach((id) => { window.clearTimeout(id); window.clearInterval(id); });
      clear();
    };
    // A cursor resting over the artwork after a refresh makes the browser fire a synthetic "enter" with no real movement, so hover alone must
    // not end the tour: it ends when the pointer really moves (more than a few px) over a part, or on a tap / keyboard focus.
    let anchor: { x: number; y: number } | null = null;
    const onMove = (e: PointerEvent) => {
      if (stopped || !(e.target as Element | null)?.closest?.(".eco-hs")) return;
      if (!anchor) {
        anchor = { x: e.clientX, y: e.clientY };
        return;
      }
      if (Math.hypot(e.clientX - anchor.x, e.clientY - anchor.y) > 8) stop();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    btns.forEach((b) => {
      b.addEventListener("pointerdown", stop, { once: true });
      b.addEventListener("focus", stop, { once: true });
    });
    const run = () => {
      let i = 0;
      const step = () => {
        if (stopped) return;
        clear();
        if (i >= btns.length) return;
        const cur = btns[i++];
        fitTip(cur, el);
        cur.setAttribute("data-tour", "1");
        timers.push(window.setTimeout(step, TOUR_MS));
      };
      step();
    };
    // wait until this copy is on screen (the phone and desktop copies share the page) and the opening has finished
    const io = new IntersectionObserver(
      (es) => {
        if (started || stopped || !es.some((e) => e.isIntersecting && e.intersectionRatio >= 0.2) || el.offsetParent === null) return;
        started = true;
        const t0 = performance.now();
        let playAt = 0;
        io.disconnect();
        // start as soon as the artwork's opening begins to play (not after it has fully finished): the scene is already waking up by then
        const wait = window.setInterval(() => {
          const r = el.dataset.reveal;
          if (!(r === "play" || r === "done" || !html.classList.contains("nk-eco-first"))) return;
          if (window.__nkIntro === "playing") return; // the welcome intro covers the page: the cards would play unseen
          // the cards describe parts of the picture: wait until every picture has loaded and the objects have finished dropping into place
          const imgs = Array.from(el.querySelectorAll("img"));
          const loaded = imgs.length > 0 && imgs.every((im) => im.complete && im.naturalWidth > 0);
          if (r === "play" && playAt === 0) playAt = performance.now();
          const settled = r === "done" || !html.classList.contains("nk-eco-first") || (playAt > 0 && performance.now() - playAt > 2800);
          if (!loaded || !settled) {
            if (performance.now() - t0 > 25000) stop();
            return;
          }
          window.clearInterval(wait);
          timers.push(window.setTimeout(run, 500));
        }, 100);
        timers.push(wait);
      },
      { threshold: [0.2] }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      stop();
    };
  }, [live]);

  return (
    <div ref={root} data-run="1" className={`eco relative ${className}`}>
      <div className="eco-tilt" aria-hidden>
        <div className="eco-float">
          <div className="eco-stage">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero/ai-ecosystem-base-1000.webp"
              srcSet="/images/hero/ai-ecosystem-base-720.webp 720w, /images/hero/ai-ecosystem-base-1000.webp 1000w, /images/hero/ai-ecosystem-base-1280.webp 1280w, /images/hero/ai-ecosystem-base.webp 1672w"
              sizes="(min-width: 1024px) 60vw, min(100vw - 3rem, 34rem)"
              alt=""
              width={W}
              height={H}
              fetchPriority="high"
              decoding="async"
              className="eco-base block h-auto w-full select-none"
              draggable={false}
            />
            {live && (
            <>
            <svg viewBox={`0 0 ${W} ${H}`} className="eco-shadows pointer-events-none absolute inset-0 h-full w-full" fill="none">
              <defs>
                <radialGradient id="eco-shd">
                  <stop offset="0" stopColor="#06483a" stopOpacity="0.55" />
                  <stop offset="1" stopColor="#06483a" stopOpacity="0" />
                </radialGradient>
              </defs>
              {([["cloud", 300, 238, 108, 24], ["hub", 842, 190, 56, 12], ["db", 1358, 266, 88, 21], ["shield", 1425, 588, 74, 17], ["mag", 430, 752, 120, 24], ["srv", 220, 552, 88, 19], ["blk", 1215, 782, 96, 21]] as const).map(([n, x, y, rx, ry]) => (
                <ellipse key={n} className={`eco-sh eco-sh-${n}`} cx={x} cy={y} rx={rx} ry={ry} fill="url(#eco-shd)" />
              ))}
            </svg>
            <svg viewBox={`0 0 ${W} ${H}`} className="eco-land pointer-events-none absolute inset-0 h-full w-full" fill="none">
              {([[300, 240, 0.0], [842, 192, 0.0], [1358, 266, 0.0], [1425, 590, 0.0], [1215, 784, 0.0], [800, 792, 0.0], [430, 754, 0.0], [220, 554, 0.0], [820, 446, 0.0]] as const).map(([x, y], i) => (
                <ellipse key={i} cx={x} cy={y} rx="74" ry="20" stroke={i % 2 ? "#22d3ee" : "#34d399"} strokeWidth="3" style={{ ["--d" as string]: `${[1.55, 1.75, 1.95, 2.15, 2.35, 2.55, 2.75, 2.95, 1.2][i]}s` }} />
              ))}
            </svg>
            <svg viewBox={`0 0 ${W} ${H}`} className="eco-over pointer-events-none absolute inset-0 h-full w-full" fill="none">
              <defs>
                <clipPath id="eco-back-orbit"><rect x="0" y="0" width={W} height="336" /></clipPath>
                <clipPath id="eco-front-orbit"><rect x="0" y="336" width={W} height={H - 336} /></clipPath>
                <clipPath id="eco-back-ring"><rect x="0" y="0" width={W} height="488" /></clipPath>
                <clipPath id="eco-front-ring"><rect x="0" y="488" width={W} height={H - 488} /></clipPath>
                {/* what stands in front of the back half of every ring: the upper disc and the glass column. Whatever is behind them is hidden, as it would be in life */}
                <mask id={`eocc${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
                  <rect x="0" y="0" width={W} height={H} fill="#fff" />
                  <path d="M605 440 a210 78 0 0 1 420 0 V472 a210 78 0 0 1 -420 0 Z" fill="#000" />
                  <rect x="672" y="240" width="290" height="210" fill="#000" />
                </mask>
                <clipPath id="eco-out-platform"><path clipRule="evenodd" d={`M0 0H${W}V${H}H0Z M1150 470 a330 132 0 1 0 -660 0 a330 132 0 1 0 660 0Z`} /></clipPath>
              </defs>
              <defs>
                <radialGradient id="eco-glow-g">
                  <stop offset="0" stopColor="#34d399" stopOpacity="0.42" />
                  <stop offset="0.6" stopColor="#6ee7b7" stopOpacity="0.16" />
                  <stop offset="1" stopColor="#6ee7b7" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="eco-glow-c">
                  <stop offset="0" stopColor="#22d3ee" stopOpacity="0.4" />
                  <stop offset="0.6" stopColor="#67e8f9" stopOpacity="0.15" />
                  <stop offset="1" stopColor="#67e8f9" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse className="eco-glow-a" cx="820" cy="430" rx="400" ry="150" fill="url(#eco-glow-g)" />
              <ellipse className="eco-glow-b" cx="820" cy="510" rx="470" ry="165" fill="url(#eco-glow-c)" />
              <g clipPath="url(#eco-back-ring)"><g mask={`url(#eocc${uid})`}><Rings /></g></g>
              <g clipPath="url(#eco-out-platform)">
{/* sonar: soft rings spreading across the floor from the platform, like the AI thinking */}
{[0, 1, 2].map((i) => (
  <ellipse key={i} className="eco-sonar" cx="820" cy="520" rx="350" ry="140" stroke="#34d399" strokeWidth="2.4" style={{ animationDelay: `${-i * 1.7}s` }} />
))}
              </g>
              <g clipPath="url(#eco-back-orbit)"><Orbiters /></g>
            </svg>
            <canvas ref={flowRef} className="pointer-events-none absolute inset-0 h-full w-full" />
            <Obj name="hub">
              <ellipse className="eco-hub-ring" cx="842" cy="180" rx="58" ry="15" stroke="#34d399" strokeWidth="2.4" />
              <ellipse className="eco-hub-ring" cx="842" cy="180" rx="58" ry="15" stroke="#22d3ee" strokeWidth="2" style={{ animationDelay: "-1.4s" }} />
              <ellipse className="eco-dash-a" cx="842" cy="148" rx="64" ry="24" stroke="#22d3ee" strokeOpacity=".7" strokeWidth="1.8" strokeDasharray="4 10" />
              {[0, 1].map((i) => (
                <g key={i} className="eco-signal">
                  <circle r="9" fill="url(#eco-p)" />
                  <circle r="3.4" fill="#ffffff" stroke="#10b981" strokeWidth="1.4" />
                  <animateMotion dur={`${5.5 + i * 1.6}s`} begin={`${-i * 2.8}s`} repeatCount="indefinite" path="M778 148 a64 24 0 1 0 128 0 a64 24 0 1 0 -128 0" />
                </g>
              ))}
            </Obj>
            <Obj name="cloud">
      {/* cloud: its outline breathes */}
      <ellipse className="eco-shield" cx="330" cy="215" rx="125" ry="82" fill="url(#eco-shield)" style={{ animationDelay: "-2s" }} />
      {/* cloud: a stream of data rising into it */}
      {[250, 296, 340].map((x, i) => (
        <circle key={x} className="eco-up" cx={x} cy="250" r="5" fill="#22c55e" stroke="#ffffff" strokeWidth="1.6" style={{ animationDelay: `${-i * 0.9}s` }} />
      ))}
            </Obj>
            <Obj name="db">
      {/* database: its three rings light up in turn, bottom to top */}
      {[216, 180, 144].map((y, i) => (
        <path key={y} className="eco-dbring" d={`M1287 ${y} a70 17 0 0 0 140 0`} stroke="#22d3ee" strokeWidth="3" strokeLinecap="round" style={{ animationDelay: `${-i * 0.45}s` }} />
      ))}
      {/* database: a line of light travelling up through the stack, and dots circling it */}
      <g clipPath="url(#eco-db)">
        <rect className="eco-dbscan" x="1280" y="120" width="156" height="10" fill="url(#eco-scanfill)" />
      </g>
      {[0, 1].map((i) => (
        <g key={i} className="eco-signal">
          <circle r="3.4" fill="#67e8f9" stroke="#ffffff" strokeWidth="1.2" />
          <animateMotion dur={`${7 + i * 2}s`} begin={`${-i * 3.5}s`} repeatCount="indefinite" path="M1285 190 a72 22 0 1 0 144 0 a72 22 0 1 0 -144 0" />
        </g>
      ))}
            </Obj>
            <Obj name="shield">
      {/* the shield: a glow, and now and then the check lights up */}
      <ellipse className="eco-shield" cx="1424" cy="505" rx="92" ry="104" fill="url(#eco-shield)" />
      <path className="eco-check" d="M1398 494 L1412 508 L1440 480" stroke="#f0fdf4" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" pathLength={100} />
      {/* shield: a reflection gliding across the glass, and a protection pulse */}
      <g clipPath="url(#eco-shieldclip)">
        <rect className="eco-glint eco-glint-s" x="1350" y="410" width="30" height="210" fill="url(#eco-glintfill)" transform="skewX(-16)" />
      </g>
            </Obj>
            <Obj name="srv">
              <ellipse className="eco-shield" cx="215" cy="470" rx="82" ry="66" fill="url(#eco-shield)" style={{ animationDelay: "-1.4s" }} />
              {[0, 1, 2, 3].map((l) => (
                [0, 1, 2].map((k) => (
                  <circle key={`${l}-${k}`} className="eco-flicker" cx={196 + k * 17 + l * 6} cy={430 + l * 24 + k * 5} r="3.2" fill={k % 2 ? "#67e8f9" : "#34d399"} stroke="#ffffff" strokeWidth="1" style={{ animationDelay: `${-(l * 0.9 + k * 0.45)}s`, animationDuration: "2.6s" }} />
                ))
              ))}
            </Obj>
            <Obj name="blk">
              {BLOCK_DOTS.map(([x, y], i) => (
              <circle key={i} className="eco-flicker" cx={x} cy={y} r="5.5" fill="#67e8f9" stroke="#ffffff" strokeWidth="1.4" style={{ animationDelay: `${-i * 0.67}s` }} />
            ))}
            </Obj>
            <Obj name="brain" />
            <Obj name="mag">
      {/* search: a scanner sweeping the lens */}
      <circle className="eco-spin eco-spin-a" cx="455" cy="668" r="62" stroke="#06b6d4" strokeWidth="2.4" strokeDasharray="10 14" style={{ transformOrigin: "455px 668px" }} />
      <g className="eco-spin eco-spin-b" style={{ transformOrigin: "455px 668px" }}>
        <path d="M455 668 L515 668" stroke="url(#eco-sweep)" strokeWidth="5" strokeLinecap="round" />
      </g>
      {/* search: a glint crossing the lens and a bright dot circling its rim */}
      <g clipPath="url(#eco-lens)">
        <rect className="eco-glint" x="380" y="590" width="26" height="160" fill="url(#eco-glintfill)" transform="skewX(-20)" />
      </g>
      <circle className="eco-lensglow" cx="455" cy="668" r="58" stroke="#22c55e" strokeWidth="5" />
      <g className="eco-signal">
        <circle r="4.4" fill="#ffffff" stroke="#22c55e" strokeWidth="1.6" />
        <animateMotion dur="6s" repeatCount="indefinite" path="M393 668 a62 62 0 1 1 124 0 a62 62 0 1 1 -124 0" />
      </g>
            </Obj>
            <div className="eco-gears absolute inset-0">
              <Gear name="g1" />
              <Gear name="g2" />
              <Gear name="g3" />
            </div>
              <svg viewBox={`0 0 ${W} ${H}`} className="eco-over pointer-events-none absolute inset-0 h-full w-full" fill="none">
            <defs>
              <radialGradient id="eco-p">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset="0.35" stopColor="#a7f3d0" />
                <stop offset="1" stopColor="#34d399" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="eco-shield">
                <stop offset="0" stopColor="#bbf7d0" stopOpacity="0.9" />
                <stop offset="1" stopColor="#4ade80" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="eco-streak" x1="0" x2="1">
                <stop offset="0" stopColor="#34d399" stopOpacity="0" />
                <stop offset="1" stopColor="#d1fae5" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id="eco-sweep" x1="0" x2="1">
                <stop offset="0" stopColor="#06b6d4" stopOpacity="0" />
                <stop offset="1" stopColor="#22d3ee" />
              </linearGradient>
              <radialGradient id="eco-node">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset="0.4" stopColor="#67e8f9" stopOpacity="0.8" />
                <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="eco-scanfill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#5eead4" stopOpacity="0" />
                <stop offset="0.5" stopColor="#99f6e4" stopOpacity="0.75" />
                <stop offset="1" stopColor="#5eead4" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="eco-glintfill" x1="0" x2="1">
                <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.85" />
                <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
              <clipPath id="eco-glass"><ellipse cx="818" cy="335" rx="104" ry="108" /></clipPath>
              <clipPath id="eco-db"><rect x="1285" y="120" width="145" height="125" rx="40" /></clipPath>
              <clipPath id="eco-lens"><circle cx="455" cy="668" r="56" /></clipPath>
              <clipPath id="eco-shieldclip"><path d="M1424 415 L1490 440 L1485 520 Q1470 575 1424 598 Q1378 575 1363 520 L1358 440Z" /></clipPath>
            </defs>

            <g clipPath="url(#eco-front-ring)"><Rings /></g>
            <g clipPath="url(#eco-front-orbit)"><Orbiters /></g>
            {/* the glass brain: a soft pulse of light inside the enclosure */}

            {/* nodes that pulse in turn */}
            {NODES.map(([x, y, c], i) => (
              <g key={i} transform={`translate(${x} ${y})`}>
                <circle className="eco-node" r="19" fill="url(#eco-node)" style={{ animationDelay: `${-i * 0.55}s` }} />
                <circle r="3.4" fill={c} fillOpacity=".9" />
              </g>
            ))}

            {/* the neural lattice inside the glass: it flickers like synapses firing */}
            <g transform="translate(827 332) scale(1.2) translate(-827 -332)">
            <g className="eco-lattice">
              {EDGES.map(([a2, b2], i) => (
                <line key={i} className="eco-edge" x1={LATTICE[a2][0]} y1={LATTICE[a2][1]} x2={LATTICE[b2][0]} y2={LATTICE[b2][1]} stroke="#2dd4bf" strokeWidth="1.3" style={{ animationDelay: `${-((i * 0.37) % 4.2)}s` }} />
              ))}
              {LATTICE.map(([x, y], i) => (
                <circle key={i} className="eco-syn" cx={x} cy={y} r="4" fill="#ffffff" stroke="#14b8a6" strokeWidth="1.4" style={{ animationDelay: `${-i * 0.43}s` }} />
              ))}
            </g>
            {/* sparks racing round the lattice */}
            {[0, 1, 2].map((i) => (
              <g key={i} className="eco-signal" opacity="0">
                <circle r="7" fill="url(#eco-p)" />
                <circle r="2.6" fill="#0d9488" />
                <animateMotion dur={`${2.6 + i * 0.5}s`} begin={`${i * 0.9}s`} repeatCount="indefinite" path="M745 300 L785 268 L840 262 L885 290 L905 335 L880 380 L830 398 L775 385 L740 345 Z" />
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.9;1" dur={`${2.6 + i * 0.5}s`} begin={`${i * 0.9}s`} repeatCount="indefinite" />
              </g>
            ))}
            </g>
            {/* data tokens rising out of the platform */}
            {TOKENS.map(([t, x, dur, d], i) => (
              <text key={i} className="eco-token" x={x} y="540" fontSize="22" fontWeight="700" fill="#059669" style={{ animationDuration: `${dur}s`, animationDelay: `${-d}s` }}>
                {t}
              </text>
            ))}

            {/* objects with a life of their own */}
            {/* gears: a ring turning round them */}
            <circle className="eco-spin eco-spin-c" cx="800" cy="788" r="52" stroke="#10b981" strokeWidth="2.4" strokeDasharray="6 10" style={{ transformOrigin: "800px 788px" }} />
            {/* holographic scan: a band of light sweeping down through the glass, clipped to the enclosure */}
            <g clipPath="url(#eco-glass)">
              <rect className="eco-scan" x="720" y="250" width="200" height="26" fill="url(#eco-scanfill)" />
            </g>
            <ellipse className="eco-sonar eco-sonar-s" cx="1424" cy="520" rx="110" ry="46" stroke="#22c55e" strokeWidth="2" />
            {/* gears: a soft glow that swells as they turn */}
            <ellipse className="eco-shield" cx="800" cy="788" rx="62" ry="46" fill="url(#eco-shield)" style={{ animationDelay: "-3s" }} />

            {TWINKLE.map(([x, y], i) => (
              <circle key={i} className="eco-twinkle" cx={x} cy={y} r="3.2" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.2" style={{ animationDelay: `${-i * 0.7}s` }} />
            ))}
            </svg>
            {/* a few glass cubes, floating slowly: each is its own small layer moved by the compositor, so the float is smooth (moving SVG parts are repainted every frame and shimmer) */}
            <div className="eco-cubes pointer-events-none absolute inset-0">
              {CUBES.map(([x, y, s, d], i) => (
                <CubeFloat key={i} x={x} y={y} s={s} d={d} />
              ))}
            </div>
            </>
            )}
          </div>
        </div>
      </div>
      {live && (
      <div className="eco-hot" role="group" aria-label="The Netkathir technology ecosystem">
        {HOT.map((h) => (
          <button
            key={h.k}
            type="button"
            className="eco-hs"
            data-side={h.side}
            data-k={h.k}
            style={{ left: `${((h.x - h.w / 2) / W) * 100}%`, top: `${((h.y - h.h / 2) / H) * 100}%`, width: `${(h.w / W) * 100}%`, height: `${(h.h / H) * 100}%` }}
          >
            <span aria-hidden className="eco-hs-ring" />
            <span className="eco-tip">
              <b>{h.t}</b>
              <span>{h.d}</span>
              <span className="eco-tip-tags">
                {h.tags.map((t) => (
                  <i key={t}>{t}</i>
                ))}
              </span>
            </span>
          </button>
        ))}
      </div>
      )}
    </div>
  );
}
