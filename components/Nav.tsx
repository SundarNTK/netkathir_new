"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { NAV, SITE } from "@/lib/data";
import { scrollY } from "@/lib/scroll";

const LINKS = NAV.slice(0, 6);

const MENU_ICONS: Record<string, ReactNode> = {
  "/": <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" />,
  "/services": <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
  "/products": <><path d="M12 3 4 7.5 12 12l8-4.5L12 3z" /><path d="M4 7.5V16.5L12 21l8-4.5V7.5" /><path d="M12 12v9" /></>,
  "/projects": <path d="M3 7.5A2 2 0 0 1 5 5.5h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  "/blogs": <><path d="M7 3.5h7l4 4V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z" /><path d="M14 3.5V8h4.5M8 13h8M8 17h5" /></>,
  "/about": <><circle cx="9" cy="8" r="3" /><path d="M3.5 19.5v-1.2A4.3 4.3 0 0 1 7.8 14h2.4a4.3 4.3 0 0 1 4.3 4.3v1.2" /><circle cx="17" cy="9" r="2.2" /><path d="M16.2 14.2a3.6 3.6 0 0 1 3.8 3.4V19.5" /></>,
  "/contact": <><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="m4 7 8 6 8-6" /></>,
};

export default function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [ready, setReady] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [pending, setPending] = useState<number | null>(null); // the tab just clicked, selected at once while its page loads
  const [pill, setPill] = useState({ x: 0, w: 0, o: 0 });
  const wrap = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLAnchorElement | null)[]>([]);

  const activeIndex = LINKS.findIndex((n) => (n.href === "/" ? path === "/" : path.startsWith(n.href)));

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close the menu / settle the selection after navigation
    setOpen(false);
    setPending(null);
  }, [path]);

  // wait for the anniversary intro before sliding in
  useEffect(() => {
    if (window.__nkIntro !== "playing") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- window flag is client-only
      setReady(true);
      return;
    }
    const f = () => setReady(true);
    window.addEventListener("nk:intro-reveal", f, { once: true });
    return () => window.removeEventListener("nk:intro-reveal", f);
  }, []);

  useEffect(() => {
    const f = () => setScrolled(scrollY() > 40);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  // sliding highlight pill
  useEffect(() => {
    const i = hover ?? pending ?? activeIndex;
    const el = i >= 0 ? items.current[i] : null;
    if (!el || !wrap.current) return setPill((p) => ({ ...p, o: 0 }));
    setPill({ x: el.offsetLeft, w: el.offsetWidth, o: 1 });
  }, [hover, pending, activeIndex, path]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    window.dispatchEvent(new CustomEvent("nk:menu", { detail: open }));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const f = () => {
      if (window.matchMedia("(min-width: 1024px)").matches) setOpen(false);
    };
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);

  return (
    <>
    <header className="fixed top-0 inset-x-0 z-[70]">
      <div
        className={`relative transition-all duration-700 ease-[cubic-bezier(.2,.8,.2,1)] ${
          ready ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0"
        }`}
      >
      <div className="absolute inset-0 border-b border-white/80 bg-white/75 shadow-[0_10px_40px_-24px_rgba(22,101,52,0.45)] backdrop-blur-xl" />
      <div className="relative mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
        <Link href="/" className="relative z-[60] flex items-center gap-3" aria-label="Netkathir home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={SITE.logo}
            alt="Netkathir Technologies"
            className="h-14 w-auto drop-shadow-[0_6px_18px_rgba(234,179,8,0.3)]"
          />
        </Link>

        <nav
          ref={wrap}
          onMouseLeave={() => setHover(null)}
          className={`hidden lg:flex relative items-center rounded-full p-1.5 border transition-all duration-500 ${
            scrolled
              ? "bg-white/85 border-white shadow-[0_14px_50px_-14px_rgba(22,101,52,0.45)]"
              : "bg-white/60 border-white shadow-[0_8px_30px_-14px_rgba(22,101,52,0.3)]"
          } backdrop-blur-md`}
        >
          {/* one underline that glides between tabs (hover, click and the current page all move the same line) */}
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-2 h-[2.5px] rounded-full bg-gradient-to-r from-[#15803d] to-[#4ade80] transition-[left,width,opacity] duration-[450ms] ease-[cubic-bezier(.2,.8,.2,1)]"
            style={{ left: pill.x + 20, width: Math.max(0, pill.w - 40), opacity: pill.o }}
          />
          {LINKS.map((n, i) => (
            <Link
              key={n.href}
              href={n.href}
              ref={(el) => {
                items.current[i] = el;
              }}
              onMouseEnter={() => setHover(i)}
              onClick={() => {
                setPending(i);
                setHover(null);
              }}
              className={`relative z-10 rounded-full px-3 py-2 text-sm font-medium transition-colors duration-300 xl:px-5 ${
                i === (hover ?? pending ?? activeIndex) ? "text-[#14532d]" : "text-ink/65"
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="relative z-[60] flex items-center gap-3">
          <Link
            href="/contact"
            data-magnetic
            className="max-lg:!hidden btn btn-solid !py-2.5 !px-6 text-sm group"
          >
            Contact Us
            <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
          <button
            className="lg:hidden w-11 h-11 rounded-full border border-ink/10 bg-white/80 backdrop-blur-xl flex flex-col items-center justify-center gap-1.5"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            <span className={`h-px w-5 bg-ink transition-transform duration-300 ${open ? "rotate-45 translate-y-[3.5px]" : ""}`} />
            <span className={`h-px w-5 bg-ink transition-transform duration-300 ${open ? "-rotate-45 -translate-y-[3.5px]" : ""}`} />
          </button>
        </div>
      </div>
      </div>
    </header>

      {/* Full-screen menu. It sits outside the bar that slides in, because a
          transform on an ancestor traps position:fixed and the panel never covers the page. */}
      <div
        id="mobile-nav"
        inert={!open}
        className={`lg:hidden fixed inset-0 z-[60] overflow-y-auto overscroll-contain bg-[#f6fbf7] transition-[clip-path,opacity] duration-700 ease-[cubic-bezier(.7,0,.2,1)] ${
          open ? "opacity-100 pointer-events-auto [clip-path:circle(150%_at_90%_5%)]" : "opacity-0 pointer-events-none [clip-path:circle(0%_at_90%_5%)]"
        }`}
      >
        <div className="mx-auto flex min-h-full max-w-lg flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-24">
          <p className={`font-mono text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-[#15803d] transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`}>Menu</p>
          <nav className="mt-4 overflow-hidden rounded-2xl border border-[#14532d]/10 bg-white shadow-[0_18px_40px_-28px_rgba(20,83,45,0.55)]">
            {NAV.map((n, i) => {
              const on = n.href === "/" ? path === "/" : path.startsWith(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  onClick={() => setOpen(false)}
                  style={{ transitionDelay: `${open ? 80 + i * 35 : 0}ms` }}
                  className={`flex items-center gap-3 border-b border-[#14532d]/10 px-4 py-3.5 transition-all duration-500 last:border-b-0 ${
                    open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
                  } ${on ? "bg-[#f0fdf4]" : "bg-white active:bg-[#f7faf8]"}`}
                >
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${on ? "bg-[#dcfce7] text-[#15803d]" : "bg-[#f3f7f4] text-[#14532d]"}`}>
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      {MENU_ICONS[n.href]}
                    </svg>
                  </span>
                  <span className={`flex-1 text-[1.05rem] font-medium tracking-[-0.01em] ${on ? "text-[#14532d]" : "text-[#10231a]"}`}>{n.label}</span>
                  {on ? (
                    <span className="rounded-full bg-[#dcfce7] px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-[#15803d]">Current</span>
                  ) : (
                    <span aria-hidden className="text-sm text-[#14532d]/35">→</span>
                  )}
                </Link>
              );
            })}
          </nav>
          <div className={`mt-auto border-t border-[#14532d]/10 pt-5 transition-opacity duration-700 delay-300 ${open ? "opacity-100" : "opacity-0"}`}>
            <p className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-[#6b8577]">Get in touch</p>
            <a href={`mailto:${SITE.email}`} className="mt-3 block text-sm font-semibold text-[#14532d]">{SITE.email}</a>
            <a href={`tel:${SITE.phones[1].replace(/\s/g, "")}`} className="mt-1 block text-sm text-[#10231a]">{SITE.phones[1]}</a>
            <Link href="/contact" onClick={() => setOpen(false)} className="btn btn-solid mt-4 w-full text-sm">
              Start a project <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
