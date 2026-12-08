"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SkipBars, hintSkip } from "@/components/Flight";
import type { Client } from "@/lib/data";

gsap.registerPlugin(ScrollTrigger);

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

/** Client logo in a gold hanging frame. */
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

/**
 * Classic pinned horizontal reel: big opaque cards glide sideways with a light rotateY toward centre.
 * Sized up for large screens so the card fills the stage instead of floating in empty space.
 */
export default function ClientRolodex({ clients }: { clients: Client[] }) {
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
            const off = (centers[i] + tx - vw / 2) / vw;
            const a = Math.abs(off);
            if (a < bestD) {
              bestD = a;
              best = i;
            }
            if (a > 1.15) {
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
            const rot = Math.round(off * -16 * 20) / 20;
            const sc = Math.round((1 - Math.min(0.18, a * 0.18)) * 500) / 500;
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
            end: () => `+=${dist() + window.innerHeight * 0.45}`,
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
      <section ref={sec} data-nolift className="relative overflow-hidden bg-[#e3f8ec]">
        <SkipBars target={sec} topClass="min-[768px]:pl-[46%]" />
        <div className="hidden h-svh flex-col justify-center md:flex">
          <div className="mx-auto flex w-full max-w-7xl shrink-0 items-end justify-between gap-4 px-6 pb-5 pt-20">
            <div className="min-w-0">
              <p className="mb-2 font-mono text-xs uppercase tracking-[0.3em] text-[#15803d]">Everyone we have worked with</p>
              <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] leading-[1.02] text-[#0a2417]">Clients who trust us</h2>
            </div>
            <div className="shrink-0 text-right font-mono text-xs uppercase tracking-[0.3em] text-[#0a2417]/70">
              <span data-rl-now className="font-display text-4xl normal-case tracking-normal text-[#0a2417]">01</span> / {String(clients.length).padStart(2, "0")}
              <span className="mt-2 block h-[3px] w-36 overflow-hidden rounded bg-[#0a2417]/15">
                <span data-rl-bar className="block h-full origin-left bg-gradient-to-r from-[#14532d] to-[#eab308]" style={{ transform: "scaleX(0)" }} />
              </span>
            </div>
          </div>

          <div className="relative shrink-0 overflow-hidden pb-8">
            <div data-rl-track className="flex w-max items-stretch gap-5 px-[max(1.5rem,calc((100vw-36rem)/2))] lg:gap-6 lg:px-[max(2rem,calc((100vw-40rem)/2))]">
              {clients.map((c, i) => {
                const t = REEL_TONES[i % REEL_TONES.length];
                return (
                  <article
                    key={c.name}
                    data-rl-card
                    className="rl-card relative flex h-[min(26rem,58vh)] w-[min(32rem,72vw)] shrink-0 flex-col overflow-hidden rounded-[1.5rem] border border-white/80 bg-white p-5 shadow-[0_32px_64px_-36px_rgba(20,83,45,0.55)] lg:h-[min(28rem,56vh)] lg:w-[min(36rem,58vw)] lg:rounded-[1.75rem] lg:p-6"
                    style={{
                      background: `linear-gradient(145deg, #ffffff 0%, #ffffff 32%, ${t[0]} 70%, ${t[1]} 100%)`,
                      color: t[2],
                      ["--f" as string]: i === 0 ? "1" : "0",
                    }}
                  >
                    <span aria-hidden className="pointer-events-none absolute -bottom-10 -right-4 font-display text-[9rem] font-bold leading-none text-[#0a2417]/[0.08] lg:text-[11rem]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full border-2 border-current opacity-10" />
                    <span className="absolute right-5 top-4 z-10 font-mono text-[0.65rem] font-bold uppercase tracking-[0.22em] text-[#0a2417]/55">
                      {String(i + 1).padStart(2, "0")} / {String(clients.length).padStart(2, "0")}
                    </span>
                    <div className="rl-logo relative flex min-h-0 flex-1 items-center justify-center pb-1 pt-8">
                      <div data-rl-plate className="relative w-[min(16rem,58%,34vh)] lg:w-[min(17.5rem,55%,36vh)]">
                        <LogoFrame src={c.logo} alt={c.name} />
                      </div>
                    </div>
                    <div className="rl-copy relative shrink-0">
                      <div className="rl-det mb-1.5 flex flex-wrap items-center gap-1.5">
                        <span className="inline-block rounded-full bg-white/85 px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-[#0a2417]">{c.sector}</span>
                        {c.status && <span className="inline-block rounded-full bg-[#14532d] px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-white">{c.status}</span>}
                      </div>
                      <h3 className="rl-name font-display text-[clamp(1.55rem,2.4vw,2.15rem)] leading-[1.08] text-[#0a2417]">{c.name}</h3>
                      <p className="rl-det rl-note mt-1.5 line-clamp-2 max-w-xl text-[0.9rem] font-medium leading-snug text-[#0a2417]/75 lg:text-[0.95rem]">{c.note ?? "Delivered by Netkathir."}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-4 px-4 py-14 md:hidden">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#15803d]">Everyone we have worked with</p>
          <h2 data-split className="font-display text-[clamp(2rem,8vw,3rem)] leading-none text-[#0a2417]">
            Clients who trust us
          </h2>
          {clients.map((c, i) => {
            const t = REEL_TONES[i % REEL_TONES.length];
            return (
              <div key={c.name} data-reveal className="rounded-3xl bg-white p-5 shadow-sm" style={{ background: `linear-gradient(145deg,#fff,${t[0]} 45%,${t[1]})`, color: t[2] }}>
                <div className="mx-auto mb-2 mt-9 w-[min(15rem,78%)]">
                  <LogoFrame src={c.logo} alt={c.name} />
                </div>
                <span className="mt-5 inline-block rounded-full bg-white/70 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.16em]">
                  {c.sector}
                  {c.status ? ` · ${c.status}` : ""}
                </span>
                <h3 className="mt-2 font-display text-2xl text-[#0a2417]">{c.name}</h3>
                <p className="mt-1 text-sm text-[#0a2417]/80">{c.note ?? "Delivered by Netkathir."}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
