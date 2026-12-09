"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { NAV } from "@/lib/data";

gsap.registerPlugin(ScrollTrigger);

/** Lenis ignores scrollTo(0) when its target is already 0, even if the window is still on a lower section. */
function forceTop(l: Lenis | null) {
  const y = () => window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
  if (l && l.targetScroll <= 0 && y() > 1) l.targetScroll = 1;
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  if (l) l.scrollTo(0, { immediate: true, force: true });
  if (y() > 1 && l) {
    l.targetScroll = 1;
    l.scrollTo(0, { immediate: true, force: true });
  }
}

/** Scroll is at the top, or the page title is actually in view (a transformed title at scroll 0 still counts). */
function heroOnScreen() {
  if ((window.scrollY || document.documentElement.scrollTop || 0) < 2) return true;
  const h1 = document.querySelector("main h1");
  if (!h1) return false;
  const top = h1.getBoundingClientRect().top;
  return top > -80 && top < window.innerHeight * 0.92;
}

/**
 * Global motion layer: smooth scroll, custom cursor, page transitions,
 * and declarative scroll animations driven by data-* attributes:
 *  data-split          -> headline reveals word by word
 *  data-reveal         -> fade/rise on enter (data-delay optional)
 *  data-stagger        -> children rise one by one
 *  data-count="n"      -> animated number (data-suffix optional)
 *  data-parallax="n"   -> vertical parallax speed
 *  data-highlight      -> words light up as you scroll
 *  data-tilt           -> 3D mouse tilt
 *  data-magnetic       -> element is pulled toward the cursor
 */
export default function Effects() {
  const path = usePathname();
  const router = useRouter();
  const pathRef = useRef(path);
  useEffect(() => {
    pathRef.current = path;
  }, [path]);
  const curtain = useRef<HTMLDivElement>(null);
  const label = NAV.find((n) => n.href === path)?.label ?? "Netkathir";
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  // Let the first screen paint before Lenis and the scroll animations start. The motion itself is unchanged.
  const [motionOn, setMotionOn] = useState(false);
  useEffect(() => {
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setMotionOn(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, []);

  // Calm pass: decorative loops inside <main> play once. Done per animation here, because the equivalent CSS
  // selector (every element, checked against ~15 ancestor class patterns) made each style recalc very expensive.
  useEffect(() => {
    const keep =
      '.marquee-track, [class*="spin"], .cb-live, [data-keep-anim], [class*="pa-"], [class*="ps-"], [class*="pc-"], [class*="gb-"], [class*="lgx-"], [class*="eco-"], [class*="nf-"], [class*="wm-"], [class*="map-"]';
    const cap = (a: Animation) => {
      if (!(a instanceof CSSAnimation)) return;
      const fx = a.effect as KeyframeEffect | null;
      const el = fx?.target;
      if (!fx || !el || !el.closest("main") || el.closest(keep)) return;
      if ((fx.getTiming().iterations ?? 1) > 1) fx.updateTiming({ iterations: 1 });
    };
    const onStart = (e: AnimationEvent) => {
      const el = e.target as Element;
      for (const a of el.getAnimations({ subtree: true })) {
        if ((a as CSSAnimation).animationName === e.animationName && (a.effect as KeyframeEffect)?.target === el) cap(a);
      }
    };
    document.getAnimations().forEach(cap);
    document.addEventListener("animationstart", onStart, true);
    return () => document.removeEventListener("animationstart", onStart, true);
  }, []);

  // Smooth scroll (held while the anniversary intro plays)
  useEffect(() => {
    if (!motionOn) return;
    // Slightly softer wheel + lower lerp so pinned ScrollTriggers (FlyAnywhere, FlightJourney, …)
    // don't get overshot when Lenis is still coasting after the pin releases.
    // Wheel governor for pinned sections: a hard trackpad flick (or a spun wheel) used to carry the page straight through
    // a pinned section, so its cards / list items never had time to show. While the scroll is heading into or through a pin,
    // wheel input is paused whenever the page is already more than MAX_LEAD px behind where the visitor asked it to be.
    // Gentle scrolling never reaches that limit, and everywhere else on the page nothing is throttled.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    ScrollTrigger.config({ ignoreMobileResize: true });
    // Phones and tablets scroll natively (Lenis only smooths a wheel or trackpad), so they skip its frame loop altogether.
    if (window.matchMedia("(pointer: coarse)").matches && !window.matchMedia("(any-pointer: fine)").matches) return;
    // Safari (desktop too) scrolls natively: its own smooth scrolling runs on the compositor, while a JS-driven smooth scroll
    // moves the page from the main thread, and the two disagree on every frame, which makes sticky/pinned sections vibrate.
    if (document.documentElement.classList.contains("nk-webkit")) return;
    // Keep a pinned scene from being flicked past, but never by throwing wheel ticks away.
    // Dropped ticks are what made Firefox (big line-sized deltas) and the pinned pages in Chrome stutter.
    const MAX_LEAD = 900;
    const lenis: Lenis = new Lenis({
      lerp: 0.26,
      wheelMultiplier: 1.15,
      touchMultiplier: 1,
      // Touch screens keep the browser's own momentum scrolling. Lenis' synced touch fights iOS Safari's address bar and
      // rubber-band, which is where the phone stutter / freezes came from; native touch scrolling is the smoothest there.
      syncTouch: false,
      virtualScroll: (data) => {
        const { deltaY, event } = data;
        if (!event.type.includes("wheel") || event.ctrlKey || !deltaY) return true;
        const cur = lenis.animatedScroll;
        const lead = lenis.targetScroll - cur;
        const dir = Math.sign(deltaY);
        if (lead !== 0 && Math.sign(lead) !== dir) return true;
        const ahead = Math.abs(lead);
        if (ahead < MAX_LEAD) return true;
        const lo = Math.min(cur, lenis.targetScroll);
        const hi = Math.max(cur, lenis.targetScroll);
        const near = ScrollTrigger.getAll().some((t) => t.pin && lo <= t.end && hi >= t.start - window.innerHeight);
        if (!near) return true;
        data.deltaY = dir * Math.min(Math.abs(deltaY), Math.max(16, MAX_LEAD - ahead));
        return true;
      },
    });
    lenisRef.current = lenis;
    (window as unknown as { __nkLenis?: Lenis }).__nkLenis = lenis;
    if (window.__nkIntro === "playing") lenis.stop();
    const resume = () => lenis.start();
    window.addEventListener("nk:intro-done", resume);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    const smooth = () => gsap.ticker.lagSmoothing(0);
    if (window.__nkIntro === "playing") window.addEventListener("nk:intro-done", smooth, { once: true });
    else smooth();
    // Keep Lenis's measured page height in sync whenever ScrollTrigger remasures pins/spacers.
    const onRefresh = () => {
      // resize() jumps the smoothed position. Skip it while a gesture is in progress; autoResize still tracks height.
      if (lenis.isScrolling === true) return;
      lenis.resize();
    };
    ScrollTrigger.addEventListener("refresh", onRefresh);
    const onMenu = (e: Event) => {
      const open = (e as CustomEvent<boolean>).detail;
      if (open) lenis.stop();
      else if (window.__nkIntro !== "playing") lenis.start();
    };
    window.addEventListener("nk:menu", onMenu);
    return () => {
      window.removeEventListener("nk:menu", onMenu);
      window.removeEventListener("nk:intro-done", resume);
      window.removeEventListener("nk:intro-done", smooth);
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      gsap.ticker.remove(tick);
      delete (window as unknown as { __nkLenis?: Lenis }).__nkLenis;
      lenis.destroy();
    };
  }, [motionOn]);

  // Sections that are off screen stop running their looping CSS animations (hundreds of them on the site). Nothing is lost:
  // they resume the moment the section comes back into view, and the browser stops painting and styling them in between.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    // Phones and tablets pause the animations themselves: switching an attribute restyles every element of the section,
    // a freeze of a few hundred milliseconds in the middle of a scroll on a slow phone.
    const touch = window.matchMedia("(max-width: 1023px), (pointer: coarse)").matches && "getAnimations" in Element.prototype;
    const held = new Map<Element, Animation[]>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!touch) {
            if (e.isIntersecting) e.target.removeAttribute("data-offscreen");
            else e.target.setAttribute("data-offscreen", "");
          } else if (e.isIntersecting) {
            held.get(e.target)?.forEach((a) => a.play());
            held.delete(e.target);
          } else {
            const loops = e.target.getAnimations({ subtree: true }).filter((a) => a.playState === "running" && a.effect?.getTiming().iterations === Infinity);
            loops.forEach((a) => a.pause());
            held.set(e.target, loops);
          }
        });
      },
      { rootMargin: "300px 0px 300px 0px" },
    );
    const seen = new WeakSet<Element>();
    const scan = () => {
      document.querySelectorAll("main section, main > div > section").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        io.observe(el);
      });
    };
    // no immediate scan: marking a section before React has hydrated it raises a hydration mismatch
    const t = window.setInterval(scan, 1500); // also picks up sections that mount late (lazy / after the intro)
    return () => {
      window.clearInterval(t);
      io.disconnect();
      held.forEach((loops) => loops.forEach((a) => a.play()));
      document.querySelectorAll("[data-offscreen]").forEach((el) => el.removeAttribute("data-offscreen"));
    };
  }, [path]);

  // Warm every route in the background so navigation never waits on the network
  useEffect(() => {
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    idle(() => NAV.forEach((n) => router.prefetch(n.href)));
  }, [router]);

  // Page-transition choreography shared by link clicks and any other navigation
  const viaClick = useRef(false); // true while the loader screen is covering the page
  const slowTimer = useRef(0);
  const navTok = useRef(0);

  // Page transition: intercept internal links, cover the screen, then navigate
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === pathRef.current) return;
      e.preventDefault();
      const dest = url.pathname + url.search + url.hash;
      window.clearTimeout(slowTimer.current);
      viaClick.current = false;
      // The current page stays exactly where it is until the next one is ready: the new page is put at the top before its first paint
      // (the layout effect on [path] below). Jumping to the top here showed the old page's title section for as long as the next
      // route took to arrive. A thin progress line shows at once that the click was received.
      ScrollTrigger.clearScrollMemory();
      gsap.set("#main, footer", { clearProps: "opacity,transform" });
      if (url.hash) forceTop(lenisRef.current);
      document.documentElement.classList.add("nk-navigating");
      router.push(dest, { scroll: false });
      const tok = ++navTok.current;
      window.setTimeout(() => {
        if (navTok.current === tok) window.location.assign(dest);
      }, 8000);
    };
    // start fetching the next page as soon as the pointer is over (or touches) a link, so the click itself is instant
    const warmed = new Set<string>();
    const warmLink = (e: Event) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      if (!a || a.target === "_blank") return;
      try {
        const u = new URL(a.href, location.href);
        if (u.origin === location.origin && u.pathname !== pathRef.current && !warmed.has(u.pathname)) {
          warmed.add(u.pathname);
          router.prefetch(u.pathname);
        }
      } catch {
        /* not a page link */
      }
    };
    document.addEventListener("pointerover", warmLink, { passive: true });
    document.addEventListener("touchstart", warmLink, { passive: true });
    document.addEventListener("click", onClick, true); // capture: runs before Next's own Link handler
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerover", warmLink);
      document.removeEventListener("touchstart", warmLink);
    };
  }, [router]);

  // Cursor
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const d = dot.current!;
    const ringEl = ring.current;
    const shape = ringEl?.querySelector(".cursor-ring-shape");
    // one transform for position on both pieces. Scale stays on the inner circle, because Firefox
    // ignores a CSS translate once GSAP writes scale onto the same element and the ring drifts off the dot.
    const move = (e: MouseEvent) => {
      const p = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      d.style.transform = p;
      if (ringEl) ringEl.style.transform = p;
    };
    // Hiding over the header / chat used to be body:has(...:hover) rules, which re-matched the whole page on every mouse
    // move and made the dot trail the pointer. Here it is decided once per hovered element, and tweens start only on change.
    let state = "";
    const over = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // The header has its own hover. The cursor ring was swelling into a large circle there.
      const hidden = target.closest("header, .nk-chat button, .nk-chat [role='dialog']");
      const next = hidden ? "off" : target.closest("a,button,[data-hover]") ? "hot" : "on";
      if (next === state) return;
      state = next;
      if (next === "off") {
        if (shape) gsap.to(shape, { scale: 1, duration: 0.2, overwrite: true });
        gsap.to(ringEl, { opacity: 0, duration: 0.2, overwrite: true });
        gsap.to(d, { opacity: 0, duration: 0.2, overwrite: true });
        return;
      }
      const hot = next === "hot";
      gsap.to(d, { opacity: 1, duration: 0.2, overwrite: true });
      if (shape) gsap.to(shape, { scale: hot ? 1.15 : 1, duration: 0.3, overwrite: true });
      gsap.to(ringEl, { opacity: hot ? 0.85 : 0.6, duration: 0.3, overwrite: true });
    };
    // pointerrawupdate arrives ahead of mousemove (before the frame is built) where the browser has it
    const rawEv = "onpointerrawupdate" in window ? "pointerrawupdate" : "mousemove";
    window.addEventListener(rawEv, move as EventListener, { passive: true });
    window.addEventListener("mouseover", over);
    return () => {
      window.removeEventListener(rawEv, move as EventListener);
      window.removeEventListener("mouseover", over);
    };
  }, []);

  // Before the new page paints, put it at the top. Otherwise the first frame is a section from
  // halfway down (the flight strip on Services) until the scroll engine catches up.
  useLayoutEffect(() => {
    ScrollTrigger.getAll().forEach((t) => {
      const el = t.trigger;
      if (el && !el.isConnected) t.kill();
    });
    document.documentElement.classList.remove("nk-navigating");
    if (location.hash) {
      // a link straight to a discipline: keep the new page unseen until it is standing on that section, then fade it in.
      // Whoever positions it removes the class (below on phones, Showcase on desktop); the timer is only a safety net.
      if (path === "/services") {
        document.documentElement.classList.add("nk-hashing", "nk-hashed");
        window.setTimeout(() => document.documentElement.classList.remove("nk-hashing", "nk-hashed"), 2500);
      }
      return;
    }
    // Before paint, so the first frame is the hero and not the flight section.
    const l = lenisRef.current;
    if (l && !l.isStopped) l.stop();
    ScrollTrigger.clearScrollMemory();
    forceTop(l);
    if (l && window.__nkIntro !== "playing") l.start();
  }, [path]);

  // Per-page animations + reveal
  useEffect(() => {
    if (!motionOn) return;
    // A saved scroll position (the flight section) can land after the first paint. Hold the hero
    // in view until that settles. A wheel flick from the page we left does not count as reading
    // this one — only a gesture once the title is actually on screen.
    let userMoved = false;
    let hold = true;
    const noteMove = (e: Event) => {
      if (!heroOnScreen()) return;
      if (e.type === "keydown") {
        const k = (e as KeyboardEvent).key;
        if (![" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"].includes(k)) return;
      }
      userMoved = true;
    };
    const moveEvents = ["wheel", "touchmove", "keydown"] as const;
    moveEvents.forEach((ev) => window.addEventListener(ev, noteMove, { passive: true }));
    const toTop = () => {
      if (location.hash || userMoved || !hold) return;
      if ((window.scrollY || document.documentElement.scrollTop || 0) < 2) return;
      ScrollTrigger.clearScrollMemory();
      forceTop(lenisRef.current);
      ScrollTrigger.update();
    };
    const releaseLenis = () => {
      if (window.__nkIntro === "playing") return;
      const l = lenisRef.current;
      if (l?.isStopped) l.start();
    };
    toTop();
    const holdTop = () => {
      if (!hold || location.hash || userMoved) return;
      if (!heroOnScreen()) toTop();
    };
    window.addEventListener("scroll", holdTop, { passive: true });
    const settle = window.setInterval(() => {
      if (!hold) return;
      if (location.hash || userMoved || heroOnScreen()) releaseLenis();
      else toTop();
    }, 48);
    const onIntroDone = () => {
      if (!userMoved && !location.hash && !heroOnScreen()) toTop();
      releaseLenis();
    };
    window.addEventListener("nk:intro-done", onIntroDone);
    const release = window.setTimeout(() => {
      hold = false;
      window.clearInterval(settle);
      releaseLenis();
    }, 2600);
    const toHash = () => {
      const id = decodeURIComponent(location.hash.replace(/^#/, ""));
      if (!id || userMoved) return;
      const el = document.getElementById(id);
      if (!el || !el.getClientRects().length) return; // the phone cards are hidden on desktop, where Showcase does the jump
      const l = lenisRef.current;
      const current = l ? l.scroll : window.scrollY;
      const top = Math.max(0, el.getBoundingClientRect().top + current - 96);
      if (l) l.scrollTo(top, { force: true, immediate: true });
      else window.scrollTo(0, top);
      document.documentElement.classList.remove("nk-hashing");
    };
    const hashes = location.hash ? [80, 400].map((ms) => window.setTimeout(toHash, ms)) : [];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const introPlaying = window.__nkIntro === "playing";

    // The page has arrived. If the loader screen is up, lift it. If the page came quickly there is no loader at all.
    window.clearTimeout(slowTimer.current);
    navTok.current++; // a page has arrived: cancels the "next page never came" fallback
    // Remove ScrollTriggers left over from the previous page — pinned sections (FlightJourney, FlyAnywhere) hold their
    // scroll position alive across navigations and make the new page appear mid-scroll. Only the ones whose element is gone:
    // on a reload / back-forward the new page's own sections can mount (and create their triggers) BEFORE this effect runs,
    // and killing those left the pins dead, so the scroll just ran through the sections without playing them.
    ScrollTrigger.getAll().forEach((t) => {
      const el = t.trigger;
      if (el && !el.isConnected) t.kill();
    });
    ScrollTrigger.clearScrollMemory();
    // the new page eases in (opacity only, so pinned sections keep working)
    // The page stays invisible until its headline/reveal animations have been prepared (build() below), then eases in, so
    // titles never flash on screen and then replay.
    // Only hide #main when there is a loader curtain covering the screen (viaClick or first run).
    // For fast navigation (no curtain), leave #main visible immediately — hiding it was causing sections to appear blank.
    let faded = false;
    const fadeIn = () => {
      if (faded) return;
      faded = true;
      gsap.to("#main", { opacity: 1, duration: reduce ? 0 : 0.6, ease: "power2.out", clearProps: "opacity", overwrite: true });
      gsap.to("footer", { opacity: 1, y: 0, scale: 1, duration: reduce ? 0 : 0.6, ease: "power2.out", clearProps: "opacity,transform", overwrite: true });
    };
    const fadeT = setTimeout(fadeIn, 400); // safety net
    if (introPlaying) {
      gsap.set("#main", { opacity: 0 });
      gsap.set(curtain.current, { autoAlpha: 0 });
    } else if (viaClick.current && !reduce) {
      gsap.set("#main", { opacity: 0 });
      const curtainEl = curtain.current;
      // the artwork's entrance begins as the curtain starts to open, so the two always line up
      window.setTimeout(() => ((window as unknown as { __nkLoaderOff?: boolean }).__nkLoaderOff = true), 150);
      // opening and its cleanup are CSS (a class), so the lift is smooth even if the main thread is busy
      window.setTimeout(() => curtainEl?.classList.add("pt-lift"), 200);
      window.setTimeout(() => (viaClick.current = false), 1500);
    } else {
      (window as unknown as { __nkLoaderOff?: boolean }).__nkLoaderOff = true;
      // Fast navigation — no curtain, no opacity hide. Show immediately and let scroll animations run normally.
      gsap.set(curtain.current, { autoAlpha: 0 });
      gsap.set("#main", { clearProps: "opacity" });
      gsap.set("footer", { clearProps: "opacity,transform" });
      faded = true;
    }

    let ctx: gsap.Context | undefined;
    let refresh: ReturnType<typeof setTimeout> | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let ro: ResizeObserver | undefined;
    let cancelled = false;
    const onLoadRefresh = () => {
      if (!cancelled) window.setTimeout(() => {
        if (cancelled) return;
        ScrollTrigger.refresh();
        toTop();
      }, 120);
    };

    // Anything that belongs in the first screen is shown at once. Measuring only the
    // current rect hides the new page's title when layout or scroll isn't settled yet,
    // which is the blank hero above the flight strip.
    const inView = (el: Element) => {
      const node = el as HTMLElement;
      const y = window.scrollY || document.documentElement.scrollTop;
      const r = node.getBoundingClientRect();
      const docTop = r.top + y;
      if ((r.width === 0 && r.height === 0) || docTop < window.innerHeight * 0.92) return true;
      return r.top < window.innerHeight * 0.92 && r.bottom > 0;
    };
    const build = () => {
      if (reduce) {
        fadeIn();
        return;
      }
      // Measuring every pin here blocked the first frames. The journal page never does that,
      // so its entrance starts immediately. Pins are measured once, after the hero is on screen.
      ctx = gsap.context(() => {
        // split text — never rewrite a headline that is already on screen; that reflow is the entry hitch
        document.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
          if (inView(el)) return;
          if (!el.dataset.done) {
            const words = (el.textContent ?? "").split(/\s+/).filter(Boolean);
            el.innerHTML = words
              .map((w) => `<span class="sw"><span>${w.replace(/</g, "&lt;")}</span></span>`)
              .join(" ");
            el.dataset.done = "1";
          }
          const spans = el.querySelectorAll(".sw > span");
          gsap.set(spans, { yPercent: 115, rotate: 6 });
          ScrollTrigger.create({
            trigger: el,
            start: "top 88%",
            once: true,
            onEnter: () =>
              gsap.to(spans, {
                yPercent: 0,
                rotate: 0,
                duration: 1.1,
                ease: "expo.out",
                stagger: 0.06,
                delay: el.dataset.delay ? Number(el.dataset.delay) : 0.3,
              }),
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          if (inView(el)) return;
          gsap.from(el, {
            y: 50,
            opacity: 0,
            duration: 1.1,
            ease: "power3.out",
            delay: el.dataset.delay ? Number(el.dataset.delay) : 0,
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
            onComplete: () => gsap.set(el, { clearProps: "transform,opacity" }),
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((el) => {
          if (inView(el)) return;
          gsap.from(el.children, {
            y: 22,
            opacity: 0,
            duration: 0.62,
            ease: "power2.out",
            stagger: 0.07,
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
            onComplete: () => gsap.set(el.children, { clearProps: "transform,opacity" }),
          });
        });

        // data-batch: children pop in quickly, row by row, as they enter the viewport
        gsap.utils.toArray<HTMLElement>("[data-batch]").forEach((grid) => {
          const items = (Array.from(grid.children) as HTMLElement[]).filter((el) => !inView(el));
          if (!items.length) return;
          // WebKit repaints a filtered layer on every frame of the tween; a whole grid of blurred cards was a Safari stall
          const blur = !document.documentElement.classList.contains("nk-webkit");
          gsap.set(items, { opacity: 0, y: 40, scale: 0.96, ...(blur ? { filter: "blur(6px)" } : {}) });
          ScrollTrigger.batch(items, {
            start: "top 92%",
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                opacity: 1,
                y: 0,
                scale: 1,
                ...(blur ? { filter: "blur(0px)" } : {}),
                duration: 0.65,
                ease: "power3.out",
                stagger: 0.08,
                overwrite: true,
                onComplete: () => gsap.set(batch, { clearProps: "transform,opacity,filter" }),
              }),
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const end = Number(el.dataset.count);
          const suffix = el.dataset.suffix ?? "";
          const o = { v: 0 };
          gsap.to(o, {
            v: end,
            duration: 1.1,
            ease: "power2.out",
            onUpdate: () => {
              const t = Math.round(o.v) + suffix;
              if (el.textContent !== t) el.textContent = t; // gradient text repaints on every change: only touch it when the number moves
            },
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          const s = Number(el.dataset.parallax) || 0.2;
          gsap.to(el, {
            yPercent: -s * 100,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-highlight]").forEach((el) => {
          if (inView(el)) return;
          if (!el.dataset.done) {
            el.innerHTML = (el.textContent ?? "")
              .split(/\s+/)
              .map((w) => `<span style="opacity:.18">${w}</span>`)
              .join(" ");
            el.dataset.done = "1";
          }
          gsap.to(el.querySelectorAll("span"), {
            opacity: 1,
            stagger: 0.1,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
          });
        });

        // 3D tilt cards — only transformed while the pointer is over them, so resting cards stay pixel-sharp
        gsap.utils.toArray<HTMLElement>("[data-tilt]").forEach((el) => {
          const rx = gsap.quickTo(el, "rotationX", { duration: 0.5, ease: "power3" });
          const ry = gsap.quickTo(el, "rotationY", { duration: 0.5, ease: "power3" });
          el.addEventListener("mouseenter", () => {
            gsap.killTweensOf(el, "rotationX,rotationY");
            gsap.set(el, { transformPerspective: 900 });
          });
          el.addEventListener("mousemove", (e) => {
            const r = el.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            ry(px * 10);
            rx(-py * 10);
            el.style.setProperty("--mx", `${(px + 0.5) * 100}%`);
            el.style.setProperty("--my", `${(py + 0.5) * 100}%`);
          });
          el.addEventListener("mouseleave", () => {
            gsap.to(el, { rotationX: 0, rotationY: 0, duration: 0.5, ease: "power3", onComplete: () => gsap.set(el, { clearProps: "transform" }) });
          });
        });

        // stacked sticky cards: each card sinks back (smaller, dimmer) as the next one slides over it
        const stack = gsap.utils.toArray<HTMLElement>("[data-stack]");
        stack.forEach((el, i) => {
          const next = stack[i + 1];
          if (!next) return;
          gsap.to(el, { scale: 0.97, force3D: true, transformOrigin: "50% 0%", ease: "none", scrollTrigger: { trigger: next, start: "top 88%", end: "top 24%", scrub: true } });
        });

        // every content section lifts and fades in as it scrolls into view (scrubbed, so it also plays back in reverse)
        if (pathRef.current !== "/") {
          const secs = gsap.utils.toArray<HTMLElement>("main section").filter((s) => !s.parentElement?.closest("section"));
          secs.forEach((sec, i) => {
            if (i === 0 || sec.hasAttribute("data-panel") || sec.hasAttribute("data-nolift") || sec.querySelector("[data-stack], [data-panel], .sticky") || inView(sec)) return;
            gsap.fromTo(sec, { y: 80, opacity: 0, force3D: true }, { y: 0, opacity: 1, force3D: true, ease: "none", scrollTrigger: { trigger: sec, start: "top 96%", end: "top 62%", scrub: true } });
          });
        }

        // clip-path window that unfolds to the full image while scrolling; the picture settles from a zoom
        gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((el) => {
          const img = el.querySelector<HTMLElement>("[data-clip-img]");
          gsap.fromTo(
            el,
            { clipPath: "inset(14% 12% 14% 12% round 3rem)" },
            { clipPath: "inset(0% 0% 0% 0% round 1.75rem)", ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 30%", scrub: true } }
          );
          if (img) gsap.fromTo(img, { scale: 1.35, force3D: true }, { scale: 1, force3D: true, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
        });

        // a section that grows into a full-width panel as it arrives
        gsap.utils.toArray<HTMLElement>("[data-panel]").forEach((el) => {
          gsap.fromTo(
            el,
            { scale: 0.9, borderRadius: "4rem" },
            { scale: 1, borderRadius: "2rem", force3D: true, ease: "none", scrollTrigger: { trigger: el, start: "top 100%", end: "top 35%", scrub: true } }
          );
        });

        // oversized type that slides sideways with the scroll (data-scrub-x="1" or "-1")
        gsap.utils.toArray<HTMLElement>("[data-scrub-x]").forEach((el) => {
          const dir = Number(el.dataset.scrubX) || 1;
          gsap.fromTo(el, { xPercent: dir * -14 }, { xPercent: dir * 14, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
        });

        // cards drift at different speeds (data-rise="1" / "-1") and their pictures slide inside the frame (data-pimg)
        gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((el) => {
          const d = Number(el.dataset.rise) || 1;
          // Smaller drift + scrub:true keeps the Explore cards locked to scroll (no laggy "skip")
          gsap.fromTo(el, { y: d * 28 }, { y: d * -28, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
        });
        gsap.utils.toArray<HTMLElement>("[data-pimg]").forEach((el) => {
          gsap.fromTo(el, { yPercent: -5, scale: 1.06 }, { yPercent: 5, scale: 1, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
        });

        // content cards sweep in from alternating sides as their row scrolls up, and sink a little as they leave
        if (pathRef.current !== "/") {
          gsap.utils.toArray<HTMLElement>("main [data-tilt]").forEach((el, i) => {
            if (el.closest("[data-stagger]")) return;
            gsap.fromTo(el, { rotate: i % 2 ? 1.4 : -1.4, force3D: true }, { rotate: 0, force3D: true, ease: "none", scrollTrigger: { trigger: el, start: "top 100%", end: "top 55%", scrub: true } });
          });
        }

        // magnetic buttons
        gsap.utils.toArray<HTMLElement>("[data-magnetic]").forEach((el) => {
          const mx = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.5)" });
          const my = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.5)" });
          el.addEventListener("mousemove", (e) => {
            const r = el.getBoundingClientRect();
            mx((e.clientX - (r.left + r.width / 2)) * 0.28);
            my((e.clientY - (r.top + r.height / 2)) * 0.4);
          });
          el.addEventListener("mouseleave", () => {
            mx(0);
            my(0);
          });
        });
      });
      fadeIn();
      toTop();
      refresh = setTimeout(() => {
        if (cancelled) return;
        ScrollTrigger.refresh();
        toTop();
      }, 420);
      // pins are measured from the page above them: measure again once every image and font has landed
      if (document.readyState !== "complete") window.addEventListener("load", onLoadRefresh, { once: true });
      // images, fonts and the 3D canvas keep changing the page height after the first measure; pinned sections must be re-measured
      // or they unpin late and the next section slides over them. Re-measure (debounced) whenever the page height settles on a new value.
      let lastH = document.documentElement.scrollHeight;
      let t = 0;
      const refreshWhenStill = () => {
        if (lenisRef.current?.isScrolling) {
          t = window.setTimeout(refreshWhenStill, 180);
          return;
        }
        if (hold && !userMoved && !location.hash) toTop();
        ScrollTrigger.refresh();
        if (hold && !userMoved && !location.hash && !heroOnScreen()) toTop();
      };
      ro = new ResizeObserver(() => {
        const h = document.documentElement.scrollHeight;
        if (Math.abs(h - lastH) < 24) return;
        lastH = h;
        window.clearTimeout(t);
        t = window.setTimeout(refreshWhenStill, 350);
      });
      ro.observe(document.body);
    };

    // First load: build page animations when the intro starts dissolving, so the hero animates in as it fades.
    const onReveal = () => build();
    if (introPlaying) window.addEventListener("nk:intro-reveal", onReveal, { once: true });
    else {
      // A hard load (refresh / direct link): wait until React has hydrated the page, otherwise the headline splitting below
      // rewrites server HTML that React has not claimed yet (hydration mismatch). Client-side navigations are always ready.
      // React tags every DOM node it has claimed with a "__reactFiber$…" key, so that is a direct "hydrated yet?" check.
      const claimed = (el: Element) => Object.keys(el).some((k) => k.startsWith("__reactFiber$"));
      const pageReady = () => Array.from(document.querySelectorAll("main [data-split], main [data-highlight], main [data-reveal], main [data-stagger], main [data-count], main [data-batch], main [data-tilt]")).every(claimed);
      const waitStart = performance.now();
      const poll = () => {
        if (pageReady() || performance.now() - waitStart > 4000) timer = setTimeout(build, 60); // never wait forever
        else timer = setTimeout(poll, 40);
      };
      timer = setTimeout(poll, 100);
    }
    return () => {
      window.removeEventListener("nk:intro-reveal", onReveal);
      window.removeEventListener("nk:intro-done", onIntroDone);
      window.removeEventListener("load", onLoadRefresh);
      window.removeEventListener("scroll", holdTop);
      cancelled = true;
      hold = false;
      window.clearInterval(settle);
      if (refresh) clearTimeout(refresh);
      if (timer) clearTimeout(timer);
      clearTimeout(fadeT);
      clearTimeout(release);
      hashes.forEach((t) => window.clearTimeout(t));
      moveEvents.forEach((ev) => window.removeEventListener(ev, noteMove));
      faded = true;
      ro?.disconnect();
      ctx?.revert();
    };
  }, [path, motionOn]);

  return (
    <>
      <div ref={curtain} aria-hidden className="pt-curtain pointer-events-none fixed inset-0 z-[95] flex">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="pt-strip relative h-full flex-1 overflow-hidden bg-[linear-gradient(180deg,#03231a_0%,#064e2b_55%,#0b6b3a_100%)]" style={{ ["--sy" as string]: i % 2 ? "100%" : "-100%", ["--sd" as string]: `${Math.min(i, 6 - i) * 0.05}s` }}>
            <span className="absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-[#fde68a]/70 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#eab308]/25 to-transparent" />
          </div>
        ))}
        <div className="pt-center absolute inset-0 flex flex-col items-center justify-center overflow-hidden">
          <p className="pt-mark pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 whitespace-nowrap font-display text-[clamp(8rem,26vw,24rem)] font-semibold leading-none text-white/[0.06]">{label}</p>
          <div className="absolute h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgba(250,204,21,0.26),rgba(34,197,94,0.16)_45%,transparent_70%)]" />
          {[0, 1].map((n) => (
            <span key={n} className="pt-ring absolute h-44 w-44 rounded-full border-2 border-[#fde68a]/60" style={{ animationDelay: `${0.5 + n * 0.9}s` }} />
          ))}
          <div className="pt-plate relative grid h-32 w-32 place-items-center">
            <svg viewBox="0 0 100 100" className="pt-spin absolute -inset-2 h-[calc(100%+1rem)] w-[calc(100%+1rem)]" fill="none">
              <defs>
                <linearGradient id="pt-g" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#fde68a" />
                  <stop offset="1" stopColor="#22c55e" />
                </linearGradient>
              </defs>
              <circle cx="50" cy="50" r="47" stroke="url(#pt-g)" strokeWidth="3" strokeLinecap="round" strokeDasharray="170 126" />
            </svg>
            <span className="pt-spin-rev absolute -inset-5 rounded-full border border-dashed border-[#fde68a]/40" />
            <span className="relative grid h-28 w-28 place-items-center rounded-full bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/brand/netkathir-emblem-256.webp" alt="" fetchPriority="low" decoding="async" className="h-[5.2rem] w-[5.2rem] object-contain" />
            </span>
          </div>
          <p className="pt-tx relative mt-7 font-mono text-[0.68rem] uppercase tracking-[0.45em] text-[#bbf7d0]">Now opening</p>
          <p className="pt-name relative mt-1 px-2 pb-2 font-display text-5xl tracking-tight text-white md:text-7xl">{label}</p>
          <span className="pt-tx relative mt-5 block h-[3px] w-60 overflow-hidden rounded bg-white/15">
            <span className="pt-bar absolute inset-0 origin-left bg-gradient-to-r from-[#22c55e] via-[#fde68a] to-[#eab308]" />
          </span>
        </div>
      </div>
      <div ref={ring} className="cursor-ring"><span className="cursor-ring-shape" /></div>
      <div ref={dot} className="cursor-dot" />
    </>
  );
}
