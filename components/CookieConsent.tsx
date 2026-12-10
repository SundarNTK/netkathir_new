"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { readConsent, saveConsent, type Choice } from "@/lib/consent";

/**
 * Cookie consent banner (Blueprint v2.0 §19.3).
 *  - appears when the visitor starts scrolling; scrolling itself is never treated as consent
 *  - Accept all / Reject all / Customise have equal size and weight; nothing optional is pre-ticked
 *  - Strictly necessary is always on; Functional, Analytics and Marketing are opt-in
 *  - the choice is stored for 12 months; the footer's "Cookie settings" link reopens it to change or withdraw consent
 *  - non-blocking: no overlay, no focus trap, bottom-left on desktop; on phones the chat button is lifted above it
 */

type Key = keyof Choice;
const CATEGORIES: { key: Key | "necessary"; title: string; text: string; cookies: [string, string, string, string][] }[] = [
  {
    key: "necessary",
    title: "Strictly necessary",
    text: "Needed for the site to work: remembering your cookie choice and keeping your chat conversation. Always on.",
    cookies: [
      ["nk_consent", "Netkathir", "Stores your cookie choice", "12 months"],
      ["Chat session", "Netkathir", "Keeps your chat conversation on this page", "Until you close the tab"],
    ],
  },
  {
    key: "functional",
    title: "Functional",
    text: "Remembers your preferences, for example that you have already watched the welcome intro, so it does not replay on every visit.",
    cookies: [["nk-intro-seen-2", "Netkathir", "Remembers the welcome intro was shown", "Until you clear site data"]],
  },
  {
    key: "analytics",
    title: "Analytics",
    text: "Helps us understand which pages are useful, using Google Analytics 4. Nothing is sent to Google unless you allow this.",
    cookies: [["_ga, _ga_*", "Google Analytics", "Counts visits and page views", "Up to 2 years"]],
  },
  {
    key: "marketing",
    title: "Marketing",
    text: "Would be used for advertising and remarketing. We do not use any marketing cookies today, so this switch changes nothing yet.",
    cookies: [],
  },
];

function CookieIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path d="M24 4a20 20 0 1 0 20 20 6.5 6.5 0 0 1-7.2-6.1A6.5 6.5 0 0 1 30 11a6.5 6.5 0 0 1-6-7z" fill="#f5c76a" stroke="#14532d" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="16" cy="20" r="2.6" fill="#14532d" />
      <circle cx="26" cy="30" r="2.6" fill="#14532d" />
      <circle cx="15" cy="32" r="2" fill="#14532d" />
      <circle cx="33" cy="26" r="1.8" fill="#14532d" />
    </svg>
  );
}

function Switch({ on, locked, label, onChange }: { on: boolean; locked?: boolean; label: string; onChange?: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={locked}
      onClick={() => onChange?.(!on)}
      className={`pv-switch ${on ? "is-on" : ""}`}
    >
      <span className="pv-knob" />
    </button>
  );
}

export default function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [view, setView] = useState<"main" | "custom">("main");
  const [prefs, setPrefs] = useState<Choice>({ functional: false, analytics: false, marketing: false });
  const [saved, setSaved] = useState(false);
  // true once the visitor opens the panel from "Cookie settings"
  const [asked, setAsked] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const armed = useRef(false);
  // timers that could undo a deliberate tap on "Cookie settings": the scroll-triggered opening and the closing animation
  const askTimer = useRef(0);
  const leaveTimer = useRef(0);

  const show = useCallback((fromUser: boolean) => {
    if (fromUser) {
      // a tap on "Cookie settings" wins over everything pending: no late auto-open resets the view, no closing timer shuts it again
      armed.current = false;
      window.clearTimeout(askTimer.current);
    }
    window.clearTimeout(leaveTimer.current);
    const c = readConsent();
    setPrefs(c ? { functional: c.functional, analytics: c.analytics, marketing: c.marketing } : { functional: false, analytics: false, marketing: false });
    setSaved(false);
    setLeaving(false);
    setAsked(fromUser);
    setView(fromUser ? "custom" : "main");
    setOpen(true);
    // opened on purpose from "Cookie settings": move keyboard focus into it (the scroll-triggered one never steals focus)
    if (fromUser) requestAnimationFrame(() => rootRef.current?.focus());
  }, []);

  // 1) no valid choice yet -> ask once the visitor starts scrolling
  useEffect(() => {
    if (readConsent()) return;
    armed.current = true;
    const opts = { passive: true } as const;
    const trigger = () => {
      if (!armed.current || window.__nkIntro === "playing") return; // never on top of the welcome intro
      armed.current = false;
      cleanup();
      askTimer.current = window.setTimeout(() => show(false), 450);
    };
    const onScroll = () => window.scrollY > 24 && trigger();
    const onWheel = (e: WheelEvent) => e.deltaY > 0 && trigger();
    const onKey = (e: KeyboardEvent) => ["ArrowDown", "PageDown", "End", " "].includes(e.key) && trigger();
    const cleanup = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchmove", trigger);
      window.removeEventListener("keydown", onKey);
    };
    window.addEventListener("scroll", onScroll, opts);
    window.addEventListener("wheel", onWheel, opts);
    window.addEventListener("touchmove", trigger, opts);
    window.addEventListener("keydown", onKey);
    return cleanup;
  }, [show]);

  // 2) "Cookie settings" links reopen it any time
  useEffect(() => {
    const reopen = () => show(true);
    window.addEventListener("nk:cookie-settings", reopen);
    return () => window.removeEventListener("nk:cookie-settings", reopen);
  }, [show]);

  // keep the chat button clear of the banner on phones (the banner is a full-width sheet there). Only the chat button is touched: setting a
  // variable or a class on <html> restyled the whole page in the middle of the first scroll, which was a visible stall on desktops too.
  useEffect(() => {
    const el = rootRef.current;
    const phone = window.matchMedia("(max-width: 639px)");
    const chat = () => document.querySelector<HTMLElement>(".nk-chat");
    const reset = () => {
      const c = chat();
      if (c) {
        c.style.removeProperty("bottom");
        c.style.removeProperty("transition");
      }
    };
    if (!open || !el || !phone.matches) {
      reset();
      return;
    }
    const sync = () => {
      const c = chat();
      if (!c) return;
      const h = el.offsetHeight;
      // behind the tall preferences panel the button would end up under the header, so only a compact banner lifts it
      if (h < window.innerHeight * 0.4) {
        c.style.transition = "bottom 0.4s cubic-bezier(0.2, 0.9, 0.25, 1)";
        c.style.bottom = `calc(${h}px + 1.35rem)`;
      } else reset();
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => {
      ro.disconnect();
      reset();
    };
  }, [open, view]);

  const finish = useCallback((choice: Choice) => {
    saveConsent(choice);
    setPrefs(choice);
    setSaved(true);
    setLeaving(true);
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setOpen(false), 420);
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && view === "custom") {
      setView("main"); // Esc only steps back; it never counts as a choice
      e.stopPropagation();
    }
  };

  if (!open) return null;
  const custom = view === "custom";

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="false"
      aria-labelledby="pv-title"
      aria-describedby="pv-desc"
      tabIndex={-1}
      onKeyDown={onKeyDown}
      data-lenis-prevent
      // Cookie-notice blockers (Brave Shields and similar) hide boxes by names like these. The unasked popup keeps
      // them, so a visitor who blocks such popups still does not get one; a panel they ask for has none, so it opens.
      className={`pv-banner ${asked ? "" : "cookie-banner cookie-consent"} ${custom ? "is-custom" : ""} ${leaving ? "is-leaving" : ""}`}
    >
      <div className="pv-glow" aria-hidden />
      <div className="pv-head">
        <span className="pv-badge">
          <CookieIcon className="pv-icon" />
        </span>
        <div className="min-w-0">
          <h2 id="pv-title" className="pv-title">
            {custom ? "Cookie preferences" : "Your privacy, your choice"}
          </h2>
          <p id="pv-desc" className="pv-text">
            {custom ? (
              "Choose which cookies we may use. Nothing optional is switched on until you say so, and you can change this at any time from “Cookie settings” in the footer."
            ) : (
              <>
                We use essential cookies to run this site. With your permission we would also like to use cookies for preferences and analytics. Scrolling does not
                count as consent. Read our{" "}
                <Link href="/privacy-policy" className="pv-link">
                  Privacy Policy
                </Link>
                .
              </>
            )}
          </p>
        </div>
      </div>

      {custom && (
        <ul className="pv-cats">
          {CATEGORIES.map((c) => (
            <li key={c.key} className="pv-cat">
              <div className="pv-cat-row">
                <div className="min-w-0">
                  <p className="pv-cat-title">{c.title}</p>
                  <p className="pv-cat-text">{c.text}</p>
                </div>
                {c.key === "necessary" ? (
                  <Switch on locked label={`${c.title} cookies (always on)`} />
                ) : (
                  <Switch on={prefs[c.key]} label={`${c.title} cookies`} onChange={(v) => setPrefs((p) => ({ ...p, [c.key]: v }))} />
                )}
              </div>
              {c.cookies.length > 0 && (
                <details className="pv-details">
                  <summary>Cookies in this category</summary>
                  <ul>
                    {c.cookies.map(([name, provider, purpose, life]) => (
                      <li key={name}>
                        <b>{name}</b> · {provider} · {purpose} · <i>{life}</i>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="pv-actions">
        {custom ? (
          <>
            <button type="button" className="pv-btn" onClick={() => finish({ functional: true, analytics: true, marketing: true })}>
              Accept all
            </button>
            <button type="button" className="pv-btn" onClick={() => finish({ functional: false, analytics: false, marketing: false })}>
              Reject all
            </button>
            <button type="button" className="pv-btn pv-btn-primary" onClick={() => finish(prefs)}>
              Save choices
            </button>
          </>
        ) : (
          <>
            <button type="button" className="pv-btn" onClick={() => finish({ functional: true, analytics: true, marketing: true })}>
              Accept all
            </button>
            <button type="button" className="pv-btn" onClick={() => finish({ functional: false, analytics: false, marketing: false })}>
              Reject all
            </button>
            <button type="button" className="pv-btn" onClick={() => setView("custom")}>
              Customise
            </button>
          </>
        )}
      </div>
      <div aria-live="polite" className="sr-only">
        {saved ? "Your cookie choice has been saved." : ""}
      </div>
    </div>
  );
}
