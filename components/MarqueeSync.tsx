"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Measures each scrolling band (`.marquee-track`) so the loop distance is exact pixels, then runs that glide with the
 * Web Animations API. Safari never applies a CSS variable inside a keyframe `transform`, and it never starts an
 * animation that was paused before its first frame, so the logo band sat still there. Pixel keyframes avoid both.
 * Bands off screen, and a hovered logo band, pause.
 */
export default function MarqueeSync() {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tracks = new Set<HTMLElement>();
    const anims = new WeakMap<HTMLElement, Animation>();
    const owner = new Map<Element, HTMLElement>();
    const hovering = new WeakSet<HTMLElement>();
    let hoverHost: Element | null = null;

    const visible = (t: HTMLElement) => {
      const r = t.getBoundingClientRect();
      return r.bottom > -120 && r.top < window.innerHeight + 120 && r.width > 0;
    };
    const syncPlay = (t: HTMLElement) => {
      const anim = anims.get(t);
      if (!anim) return;
      if (hovering.has(t) || !visible(t)) anim.pause();
      else anim.play();
    };
    const apply = (t: HTMLElement) => {
      const half = t.firstElementChild as HTMLElement | null;
      if (!half) return;
      const w = half.getBoundingClientRect().width;
      if (w < 50) return;
      if (!t.dataset.mqDur) t.dataset.mqDur = String(parseFloat(getComputedStyle(t).animationDuration) || 40);
      const base = parseFloat(t.dataset.mqDur);
      const pace = Math.min(1, Math.max(0.45, parseFloat(t.dataset.mqPace || "1") || 1));
      const speed = Math.min(140, Math.max(55, w / base)) * pace;
      const durMs = (w / speed) * 1000;
      const prev = anims.get(t);
      let progress = 0;
      if (prev) {
        const d = (prev.effect as KeyframeEffect | null)?.getComputedTiming().duration;
        if (typeof d === "number" && d > 0 && typeof prev.currentTime === "number") progress = (prev.currentTime % d) / d;
        prev.cancel();
      }
      const end = `translate3d(${-w}px,0,0)`;
      const start = "translate3d(0,0,0)";
      // Name only: the shorthand would wipe the duration React set. Safari's frozen keyframes stay unused.
      t.style.animationName = "none";
      const anim = t.animate(
        t.classList.contains("rev")
          ? [{ transform: end }, { transform: start }]
          : [{ transform: start }, { transform: end }],
        { duration: durMs, iterations: Infinity, easing: "linear" }
      );
      anim.currentTime = progress * durMs;
      anims.set(t, anim);
      t.dataset.mq = "1";
      t.style.setProperty("--mq-w", `${w}px`);
      syncPlay(t);
    };

    const ro = new ResizeObserver((es) => es.forEach((e) => {
      const t = owner.get(e.target);
      if (t) apply(t);
    }));
    const io = new IntersectionObserver(() => {
      tracks.forEach(syncPlay);
    }, { rootMargin: "120px" });

    const scan = () => {
      document.querySelectorAll<HTMLElement>(".marquee-track").forEach((t) => {
        if (tracks.has(t)) return;
        tracks.add(t);
        const half = t.firstElementChild;
        if (half) {
          owner.set(half, t);
          ro.observe(half);
        }
        io.observe(t);
        apply(t);
      });
    };

    const canHover = window.matchMedia("(hover: hover)").matches;
    const release = (host: Element) => {
      host.querySelectorAll<HTMLElement>(".marquee-track").forEach((t) => {
        hovering.delete(t);
        syncPlay(t);
      });
    };
    const over = (e: Event) => {
      if (!canHover) return;
      const host = (e.target as Element | null)?.closest?.(".mq-hover-pause") ?? null;
      if (host === hoverHost) return;
      if (hoverHost) release(hoverHost);
      hoverHost = host;
      if (!host) return;
      host.querySelectorAll<HTMLElement>(".marquee-track").forEach((t) => {
        hovering.add(t);
        anims.get(t)?.pause();
      });
    };
    const out = (e: PointerEvent) => {
      if (!canHover || !hoverHost) return;
      const to = e.relatedTarget;
      if (to instanceof Node && hoverHost.contains(to)) return;
      release(hoverHost);
      hoverHost = null;
    };
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerout", out);

    const ids = [150, 700, 2000].map((ms) => window.setTimeout(scan, ms));
    // a band that could not be measured still runs, and is restarted: Safari drops an animation that began paused
    ids.push(window.setTimeout(() => tracks.forEach((t) => {
      if (anims.has(t)) return;
      t.dataset.mq = "1";
      t.style.animationName = "none";
      void t.offsetWidth;
      t.style.animationName = "";
      t.style.animationPlayState = "running";
    }), 2600));

    return () => {
      ids.forEach((id) => window.clearTimeout(id));
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      tracks.forEach((t) => anims.get(t)?.cancel());
    };
  }, [path]);
  return null;
}
