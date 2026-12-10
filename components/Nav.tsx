"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { NAV, SERVICE_GROUPS, SITE } from "@/lib/data";
import { servicePath } from "@/lib/serviceSlugs";
import { areaSlug } from "@/lib/areaSlug";
import { serviceIconPath } from "@/lib/serviceIcons";
import { scrollY } from "@/lib/scroll";

/** one accent and one glyph per discipline in the services menu, in SERVICE_GROUPS order */
const MEGA_PAL = ["#16a34a", "#d97706", "#0e7490", "#7c3aed", "#e11d48"];
const MEGA_ICONS = [
  "M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4L12 3zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z",
  "M8 7l-5 5 5 5m8-10 5 5-5 5M14 4l-4 16",
  "M7 18a4 4 0 0 1-.6-7.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9H7z",
  "M4 18l6-6 4 4 6-8M14 8h6v6",
  "M3 11v3l12 5V6L3 11zM15 8a4 4 0 0 1 0 8M7 14v5",
];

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
  const [mega, setMega] = useState(false); // the Services menu
  const [mobSvc, setMobSvc] = useState(false);
  const megaTimer = useRef(0);
  const openMega = () => {
    window.clearTimeout(megaTimer.current);
    setMega(true);
  };
  const closeMega = () => {
    window.clearTimeout(megaTimer.current);
    megaTimer.current = window.setTimeout(() => setMega(false), 140);
  };
  const [pending, setPending] = useState<number | null>(null); // the tab just clicked, selected at once while its page loads
  const [pill, setPill] = useState({ x: 0, w: 0, o: 0 });
  const wrap = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLAnchorElement | null)[]>([]);

  const activeIndex = LINKS.findIndex((n) => (n.href === "/" ? path === "/" : path.startsWith(n.href)));

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close the menu / settle the selection after navigation
    setOpen(false);
    setPending(null);
    setMega(false);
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
    if (!mega) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMega(false);
    };
    // a click or tap anywhere outside the menu and its "Services" link closes it (on touch screens there is no mouse-leave to do that)
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (t?.closest("[data-mega-panel]") || t?.closest("a[aria-haspopup]")) return;
      window.clearTimeout(megaTimer.current);
      setMega(false);
      (document.activeElement as HTMLElement | null)?.blur?.();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [mega]);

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
      <div className="absolute inset-0 border-b border-white/80 bg-white shadow-[0_10px_40px_-24px_rgba(22,101,52,0.45)]" />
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
              ? "bg-white/95 border-white shadow-[0_14px_50px_-14px_rgba(22,101,52,0.45)]"
              : "bg-white/85 border-white shadow-[0_8px_30px_-14px_rgba(22,101,52,0.3)]"
          }`}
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
              onMouseEnter={() => {
                setHover(i);
                if (n.href === "/services") openMega();
                else closeMega();
              }}
              onMouseLeave={n.href === "/services" ? closeMega : undefined}
              onFocus={n.href === "/services" ? openMega : undefined}
              aria-haspopup={n.href === "/services" ? "true" : undefined}
              aria-expanded={n.href === "/services" ? mega : undefined}
              onClick={() => {
                setPending(i);
                setHover(null);
                setMega(false);
              }}
              className={`relative z-10 rounded-full px-3 py-2 text-sm font-medium transition-colors duration-300 xl:px-5 ${
                i === (hover ?? pending ?? activeIndex) ? "text-[#14532d]" : "text-ink/65"
              }`}
            >
              {n.label}
              {n.href === "/services" && (
                <svg aria-hidden viewBox="0 0 24 24" className={`ml-1 inline-block h-3.5 w-3.5 -translate-y-px transition-transform duration-300 ${mega ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              )}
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
            className="lg:hidden w-11 h-11 rounded-full border border-ink/10 bg-white/95 flex flex-col items-center justify-center gap-1.5"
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
      {/* every service, grouped, each opening its own page */}
      <div
        data-mega
        onMouseEnter={openMega}
        onMouseLeave={closeMega}
        className="pointer-events-none absolute inset-x-0 top-full hidden lg:block"
      >
        <div
          data-mega-panel
          className={`mx-auto max-w-7xl px-6 transition-[opacity,transform] duration-200 ease-out ${mega ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"}`}
          aria-hidden={!mega}
        >
          <div data-lenis-prevent className="nk-mega relative max-h-[calc(100svh-6.5rem)] overflow-y-auto overscroll-contain rounded-b-[1.8rem] border border-t-0 border-[#14532d]/10 bg-[linear-gradient(180deg,#ffffff,#f5faf6)] p-7 shadow-[0_40px_80px_-30px_rgba(10,36,23,0.45)]">
            <span aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(250,204,21,0.18),transparent_70%)]" />
            <span aria-hidden className="pointer-events-none absolute -left-16 bottom-0 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(34,165,89,0.14),transparent_70%)]" />
            <div className="nk-mgrid relative grid grid-cols-5 gap-x-7 gap-y-4">
              {SERVICE_GROUPS.map((g, gi) => {
                const c = MEGA_PAL[gi % MEGA_PAL.length];
                return (
                  <div
                    key={g.name}
                    className={`min-w-0 transition-[opacity,transform] duration-500 ease-out ${mega ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}
                    style={{ transitionDelay: mega ? `${60 + gi * 55}ms` : "0ms" }}
                  >
                    <Link
                      href={`/services#${areaSlug(g.name)}`}
                      tabIndex={mega ? 0 : -1}
                      onClick={() => setMega(false)}
                      className="nk-mhd group/hd mb-3 flex min-h-[3.9rem] items-center gap-3 border-b pb-3"
                      style={{ borderColor: `${c}30` }}
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white shadow-[0_8px_18px_-8px] transition-transform duration-300 group-hover/hd:-rotate-6 group-hover/hd:scale-105" style={{ background: c, boxShadow: `0 8px 18px -8px ${c}` }}>
                        <svg viewBox="0 0 24 24" className="h-[1.1rem] w-[1.1rem]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d={MEGA_ICONS[gi % MEGA_ICONS.length]} />
                        </svg>
                      </span>
                      <span className="min-w-0">
                        <span className="block font-mono text-[0.66rem] font-bold uppercase leading-tight tracking-[0.16em]" style={{ color: c }}>{g.name}</span>
                        <span className="block text-[0.7rem] text-[#5b7566]">{g.items.length} services</span>
                      </span>
                    </Link>
                    <ul className="space-y-0.5">
                      {g.items.map((it) => (
                        <li key={it}>
                          <Link
                            href={servicePath(it)}
                            tabIndex={mega ? 0 : -1}
                            onClick={() => setMega(false)}
                            className="nk-mit group/it relative flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[0.83rem] font-medium leading-snug text-[#10231a] transition-all duration-200 hover:translate-x-0.5 hover:bg-white hover:shadow-[0_10px_24px_-14px_rgba(10,36,23,0.5)]"
                          >
                            <span aria-hidden className="nk-mico grid h-7 w-7 shrink-0 place-items-center rounded-lg transition-transform duration-200 group-hover/it:scale-110" style={{ background: `${c}14`, color: c }}>
                              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={serviceIconPath(it)} /></svg>
                            </span>
                            <span className="flex-1 transition-colors duration-200 group-hover/it:text-[var(--mc)]" style={{ ["--mc" as string]: c }}>{it.replace(/ \(.*\)/, "")}</span>
                            <svg aria-hidden viewBox="0 0 24 24" className="nk-mgo h-3.5 w-3.5 shrink-0 -translate-x-1 opacity-0 transition-all duration-200 group-hover/it:translate-x-0 group-hover/it:opacity-100" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
            <div className="nk-mft relative mt-5 flex items-center justify-between gap-4 border-t border-[#14532d]/10 pt-4 text-sm">
              <span className="text-[#3f5a4a]">Five disciplines, one team. Pick a service to see how we work.</span>
              <div className="flex items-center gap-3">
                <Link href="/contact" onClick={() => setMega(false)} className="rounded-full px-4 py-2 font-semibold text-[#14532d] transition hover:bg-[#ecfdf3]">Talk to an expert</Link>
                <Link href="/services" onClick={() => setMega(false)} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#14532d] to-[#22a559] px-5 py-2 font-semibold text-white shadow-[0_12px_24px_-12px_rgba(20,83,45,0.8)] transition hover:-translate-y-0.5">
                  View all services <span aria-hidden>→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </header>

      {/* Full-screen menu. It sits outside the bar that slides in, because a
          transform on an ancestor traps position:fixed and the panel never covers the page. */}
      <div
        id="mobile-nav"
        data-lenis-prevent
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
                <Fragment key={n.href}>
                <Link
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
                {n.href === "/services" && (
                  <div className="border-b border-[#14532d]/10 bg-[#f7faf8]">
                    <button
                      type="button"
                      aria-expanded={mobSvc}
                      onClick={() => setMobSvc((v) => !v)}
                      className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm font-semibold text-[#15803d]"
                    >
                      Browse every service
                      <svg aria-hidden viewBox="0 0 24 24" className={`h-4 w-4 transition-transform duration-300 ${mobSvc ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </button>
                    {mobSvc && (
                      <div className="space-y-4 px-4 pb-4 pt-1">
                        {SERVICE_GROUPS.map((g) => (
                          <div key={g.name}>
                            <p className="mb-2 mt-1 font-mono text-[0.64rem] font-bold uppercase tracking-[0.2em] text-[#15803d]">{g.name}</p>
                            <ul>
                              {g.items.map((it) => (
                                <li key={it}>
                                  <Link href={servicePath(it)} onClick={() => setOpen(false)} className="mb-1.5 flex items-center justify-between gap-3 rounded-xl border border-[#14532d]/10 bg-white px-3.5 py-2.5 text-[0.9rem] font-medium text-[#10231a] shadow-[0_1px_0_rgba(20,83,45,0.04)] transition-colors active:bg-[#f0fdf4] active:text-[#15803d]">
                                    <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#15803d]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={serviceIconPath(it)} /></svg>
                                    <span className="flex-1">{it.replace(/ \(.*\)/, "")}</span>
                                    <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#15803d]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                </Fragment>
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
