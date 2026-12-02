"use client";

import { useId, useLayoutEffect, useRef } from "react";

type Item = { id: string; title: string };

const pad = (n: number) => String(n).padStart(2, "0");
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/**
 * Scroll controller for the legal pages. It renders only the phone reading pill; everything else it drives by writing
 * CSS variables / data attributes onto the server-rendered markup (see LegalPage + the .lgx rules in ui-extra.css):
 *   hero        --hp     0 → 1 as the hero scrolls away (title eases back, the document stack fans out)
 *   chapter     --c     -1 → 1 from below the screen to above it (outline number parallax)
 *               --draw   0 → 1 as it enters (the rule under the title draws in)
 *               [data-active] the chapter being read (spotlight, TOC highlight)
 *   [data-lgx-reveal]   .is-in once it scrolls into view (one-shot entrance)
 *   marquee     --mq     sideways drift tied to the scroll
 * One rAF-throttled scroll handler, no React state while scrolling, so the page never re-renders mid-scroll.
 */
export default function LegalReader({ items }: { items: Item[] }) {
  const pill = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = pill.current?.closest<HTMLElement>(".lgx");
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hero = root.querySelector<HTMLElement>("[data-lgx-hero]");
    const chapters = Array.from(root.querySelectorAll<HTMLElement>("[data-lgx-chapter]"));
    const draws = Array.from(root.querySelectorAll<HTMLElement>("[data-lgx-draw]"));
    const marquee = root.querySelector<HTMLElement>("[data-lgx-marquee]");
    const tocLinks = Array.from(root.querySelectorAll<HTMLElement>("[data-lgx-toc]"));
    const chips = Array.from(root.querySelectorAll<HTMLElement>("[data-lgx-chip]"));
    const chipRow = root.querySelector<HTMLElement>("[data-lgx-chips]");
    const rail = root.querySelector<HTMLElement>("[data-lgx-rail]");
    const rings = Array.from(root.querySelectorAll<SVGCircleElement>("[data-lgx-ring]"));
    const pcts = Array.from(root.querySelectorAll<HTMLElement>("[data-lgx-pct]"));
    const bars = Array.from(root.querySelectorAll<HTMLElement>("[data-lgx-bar]"));
    const pillEl = pill.current!;
    const pillTitle = pillEl.querySelector<HTMLElement>("[data-lgx-ptitle]");
    const pillNum = pillEl.querySelector<HTMLElement>("[data-lgx-pnum]");

    // one-shot entrances: whatever is already on screen is simply shown; the rest waits below the fold
    root.classList.add("lgx-js");
    const reveals = Array.from(root.querySelectorAll<HTMLElement>("[data-lgx-reveal]"));
    const show = (el: Element) => el.classList.add("is-in");
    let io: IntersectionObserver | undefined;
    if (reduce || typeof IntersectionObserver === "undefined") reveals.forEach(show);
    else {
      io = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            show(e.target);
            io?.unobserve(e.target);
          }),
        { rootMargin: "0px 0px -10% 0px", threshold: 0.06 }
      );
      reveals.forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.9) show(el);
        else io!.observe(el);
      });
    }

    let active = -1;
    let raf = 0;
    let lastP = "";
    const setActive = (i: number) => {
      if (i === active) return;
      active = i;
      chapters.forEach((c, k) => c.toggleAttribute("data-active", k === i));
      tocLinks.forEach((a, k) => a.toggleAttribute("data-active", k === i));
      chips.forEach((a, k) => a.toggleAttribute("data-active", k === i));
      rail?.style.setProperty("--ai", String(Math.max(0, i)));
      if (pillTitle) pillTitle.textContent = items[Math.max(0, i)]?.title ?? "";
      if (pillNum) pillNum.textContent = pad(Math.max(0, i) + 1);
      // keep the active chip centred in its row on phones (the row scrolls sideways, never the page)
      const chip = chips[i];
      if (chipRow && chip) chipRow.scrollTo({ left: chip.offsetLeft - chipRow.clientWidth / 2 + chip.clientWidth / 2, behavior: reduce ? "auto" : "smooth" });
    };

    // ── geometry is measured here, not while scrolling ──
    // offsetTop chain = layout position, which ignores the entrance transforms (getBoundingClientRect includes them, and would
    // also force a layout every time a CSS variable had been written just before it: that was a ~2s cost over one read-through)
    const docTop = (n: HTMLElement | null) => {
      let y = 0;
      for (; n; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
      return y;
    };
    let heroTop = 0;
    let heroH = 1;
    let marqueeTop = 0;
    let geo: { top: number; h: number }[] = [];
    let drawTops: number[] = [];
    const measure = () => {
      if (hero) {
        heroTop = docTop(hero);
        heroH = hero.offsetHeight;
      }
      geo = chapters.map((c) => ({ top: docTop(c), h: c.offsetHeight }));
      drawTops = draws.map((d) => docTop(d));
      if (marquee) marqueeTop = docTop(marquee.parentElement as HTMLElement);
    };
    measure();
    // a value is only written when it changes: most chapters are far off screen, where every variable sits clamped
    const put = (el: HTMLElement, name: string, v: string) => {
      if (el.dataset[name] === v) return;
      el.dataset[name] = v;
      el.style.setProperty(`--${name}`, v);
    };

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const y = window.scrollY;
      if (hero) put(hero, "hp", clamp((y - heroTop) / Math.max(1, heroH * 0.85)).toFixed(3));
      const line = vh * 0.38;
      let cur = 0;
      let firstTop = 0;
      let lastBottom = 0;
      chapters.forEach((c, i) => {
        const top = geo[i].top - y;
        const h = geo[i].h;
        if (i === 0) firstTop = top;
        if (i === chapters.length - 1) lastBottom = top + h;
        if (top <= line) cur = i;
        if (!reduce) {
          put(c, "c", clamp((top + h / 2 - vh / 2) / (vh / 2 + h / 2), -1, 1).toFixed(3));
          put(c, "draw", clamp((vh * 0.92 - top) / (vh * 0.45)).toFixed(3));
        }
      });
      // at the very bottom of the page the last (short) chapter can never reach the reading line
      const doc = document.scrollingElement || document.documentElement;
      if (y + vh >= doc.scrollHeight - 4) cur = chapters.length - 1;
      setActive(cur);

      // reading progress: from the first chapter reaching the reading line to the last one fully read
      const span = Math.max(1, lastBottom - firstTop - vh * 0.62);
      const p = clamp((line - firstTop) / span);
      const pr = p.toFixed(3);
      if (pr !== lastP) {
        lastP = pr;
        const pct = `${Math.round(p * 100)}%`;
        rings.forEach((r) => (r.style.strokeDashoffset = (1 - p).toFixed(4)));
        pcts.forEach((t) => (t.textContent = pct));
        bars.forEach((b) => (b.style.transform = `scaleX(${p.toFixed(4)})`));
      }
      // the phone pill shows while the chapters are on screen
      pillEl.toggleAttribute("data-on", firstTop < vh * 0.6 && lastBottom > vh * 0.4);

      if (!reduce) {
        draws.forEach((d, i) => put(d, "draw", clamp((vh * 0.95 - (drawTops[i] - y)) / (vh * 0.4)).toFixed(3)));
        if (marquee) {
          const t = marqueeTop - y;
          // only while it can be seen: it is a drift, so off screen there is nothing to update
          if (t > -vh * 1.5 && t < vh * 2.5) put(marquee, "mq", `${((t - vh) * 0.35).toFixed(0)}px`);
        }
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    // contents links / chips / back-to-top glide through the site's smooth scroller instead of jumping
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>("[data-lgx-toc], [data-lgx-chip], [data-lgx-top]");
      if (!a || !root.contains(a)) return;
      const id = a.getAttribute("href")?.replace(/^#/, "");
      // scoped to this page: the router can keep the other legal page mounted (hidden), and both share ids like #introduction
      const target = id && !a.hasAttribute("data-lgx-top") ? root.querySelector<HTMLElement>(`#${CSS.escape(id)}`) : null;
      if (!a.hasAttribute("data-lgx-top") && !target) return;
      e.preventDefault();
      const lenis = (window as unknown as { __nkLenis?: { scrollTo: (t: number | HTMLElement, o?: object) => void } }).__nkLenis;
      // layout position (offsetTop chain), not the on-screen rect: a section that hasn't made its entrance yet is still
      // shifted down by its transform, which made the jump overshoot under the header
      let y = 0;
      for (let n: HTMLElement | null = target; n; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
      y = target ? Math.max(0, y - 112) : 0;
      if (lenis) lenis.scrollTo(y, { duration: reduce ? 0 : 1.2, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
      else window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
      if (id && target) history.replaceState(null, "", `#${id}`);
    };
    root.addEventListener("click", onClick);
    update();
    window.addEventListener("scroll", kick, { passive: true });
    const remeasure = () => {
      measure();
      kick();
    };
    window.addEventListener("resize", remeasure);
    // fonts, images and the entrance transitions settle the page height: measure again when the document changes size
    const ro = new ResizeObserver(remeasure);
    ro.observe(document.body);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", remeasure);
      root.removeEventListener("click", onClick);
      window.removeEventListener("scroll", kick);
      cancelAnimationFrame(raf);
      io?.disconnect();
      root.classList.remove("lgx-js");
    };
  }, [items]);

  // phone / tablet reading pill: current section + progress, tap to jump back up to the contents
  return (
    <div ref={pill} className="lgx-pill-m fixed bottom-4 left-4 z-40 flex max-w-[calc(100%-7.5rem)] items-center gap-3 rounded-full border border-[#14532d]/10 bg-white/95 py-2 pl-2 pr-4 shadow-[0_18px_40px_-16px_rgba(20,83,45,0.6)] lg:hidden" aria-hidden>
      <Ring size={36} />
      <span className="min-w-0">
        <span className="block font-mono text-[0.6rem] font-bold uppercase tracking-[0.25em] text-[#16a34a]">
          Section <span data-lgx-pnum>01</span>
        </span>
        <span data-lgx-ptitle className="block truncate text-[0.82rem] font-semibold text-[#0a2417]">{items[0]?.title}</span>
      </span>
    </div>
  );
}

/** progress ring; the controller drives every [data-lgx-ring] / [data-lgx-pct] on the page */
function Ring({ size, label = false }: { size: number; label?: boolean }) {
  // unique per instance: both legal pages stay mounted once visited, and a shared gradient id would resolve to the hidden one
  const gid = `lgx-rg-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#22c55e" />
            <stop offset="1" stopColor="#eab308" />
          </linearGradient>
        </defs>
        <circle cx="20" cy="20" r="17" fill="none" stroke="rgba(20,83,45,0.1)" strokeWidth="3.5" />
        <circle data-lgx-ring cx="20" cy="20" r="17" fill="none" stroke={`url(#${gid})`} strokeWidth="3.5" strokeLinecap="round" pathLength={1} strokeDasharray="1" style={{ strokeDashoffset: 1 }} />
      </svg>
      <span data-lgx-pct className={`relative font-mono font-bold text-[#14532d] ${label ? "text-sm" : "text-[0.55rem]"}`}>0%</span>
    </span>
  );
}

/** "On this page": sticky rail with a reading ring and a highlight that slides to the active section (desktop), chips (phones). */
export function LegalRail({ items, minutes }: { items: Item[]; minutes: number }) {
  return (
    <>
      {/* phones / tablets: swipeable chips + progress line */}
      <nav aria-label="On this page" className="lg:hidden">
        <div data-lgx-chips className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden">
          {items.map((it, i) => (
            <a key={it.id} href={`#${it.id}`} data-lgx-chip className="lgx-chip shrink-0 rounded-full border border-[#14532d]/10 bg-white px-4 py-2 text-[0.8rem] font-semibold text-[#14532d] transition-all duration-300 active:scale-95">
              <span className="mr-1.5 font-mono text-[0.68rem] opacity-60">{pad(i + 1)}</span>
              {it.title}
            </a>
          ))}
        </div>
        <span className="relative mt-1 block h-[3px] overflow-hidden rounded bg-[#14532d]/10">
          <span data-lgx-bar className="absolute inset-0 origin-left bg-gradient-to-r from-[#22c55e] to-[#eab308]" style={{ transform: "scaleX(0)" }} />
        </span>
      </nav>

      {/* desktop */}
      <nav aria-label="On this page" data-lgx-rail className="hidden overflow-hidden rounded-[1.6rem] border border-[#14532d]/10 bg-white shadow-[0_30px_70px_-40px_rgba(20,83,45,0.5)] lg:block">
        <div className="flex items-center gap-4 border-b border-[#14532d]/[0.08] p-5">
          <Ring size={56} label />
          <div>
            <p className="font-mono text-[0.66rem] font-bold uppercase tracking-[0.28em] text-[#15803d]">Reading progress</p>
            <p className="mt-0.5 text-sm text-[#0a2417]/60">
              {items.length} sections · {minutes} min
            </p>
          </div>
        </div>
        <ol className="relative p-3">
          {/* sliding highlight: follows the section being read */}
          <span aria-hidden className="lgx-hl pointer-events-none absolute left-3 right-3 top-3 h-10 rounded-xl bg-[#ecfaf1]">
            <span className="absolute inset-y-2.5 left-0 w-[3px] rounded-full bg-gradient-to-b from-[#22c55e] to-[#eab308]" />
          </span>
          {items.map((it, i) => (
            <li key={it.id}>
              <a href={`#${it.id}`} data-lgx-toc className="lgx-toc group relative flex h-10 items-center gap-3 rounded-xl px-3.5 text-sm text-[#0a2417]/60 transition-colors duration-300 hover:text-[#14532d]">
                <span className="lgx-toc-n font-mono text-[0.68rem] text-[#0a2417]/30 transition-colors duration-300 group-hover:text-[#16a34a]">{pad(i + 1)}</span>
                <span className="truncate">{it.title}</span>
              </a>
            </li>
          ))}
        </ol>
        <a href="#main" data-lgx-top className="group flex items-center justify-between border-t border-[#14532d]/[0.08] px-6 py-4 font-mono text-[0.66rem] font-bold uppercase tracking-[0.28em] text-[#14532d]/60 transition-colors hover:bg-[#f3faf5] hover:text-[#14532d]">
          Back to top
          <span aria-hidden className="grid h-7 w-7 place-items-center rounded-full bg-[#14532d]/[0.06] transition-transform duration-300 group-hover:-translate-y-1">↑</span>
        </a>
      </nav>
    </>
  );
}
