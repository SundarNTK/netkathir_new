/**
 * Cookie consent store (first-party, no third-party CMP).
 *
 * The visitor's choice lives in one first-party cookie, `nk_consent`, as JSON:
 *   { v: banner version, id: consent id, ts: timestamp (ms), necessary: true, functional, analytics, marketing }
 * It is kept for 12 months; after that, or when the banner wording changes (BANNER_VERSION), the visitor is asked again.
 * Every non-essential category is "denied" until the visitor chooses. Scrolling is never treated as consent.
 */

export const CONSENT_COOKIE = "nk_consent";
export const BANNER_VERSION = "2026.11";
const MAX_AGE_DAYS = 365;

export type Choice = { functional: boolean; analytics: boolean; marketing: boolean };
export type Consent = Choice & { v: string; id: string; ts: number; necessary: true };

// Change the number when a new film replaces the old one: every visitor then sees it once. Keep layout.tsx in step.
const INTRO_KEY = "nk-intro-seen-2";

/** The anniversary film plays from 9 December 2026 through 31 January 2027. It stays off from 1 February 2027. */
export function introInSeason(now = new Date()): boolean {
  return now >= new Date(2026, 11, 9) && now < new Date(2027, 1, 1);
}
const OLD_INTRO_KEY = "nk-intro-seen";

function rawCookie(): Partial<Consent> | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=([^;]*)`));
  if (!m) return null;
  try {
    return JSON.parse(decodeURIComponent(m[1]));
  } catch {
    return null;
  }
}

/** The stored choice, or null when there is none, it has expired, or it was made for an older banner version. */
export function readConsent(): Consent | null {
  const c = rawCookie();
  if (!c || c.v !== BANNER_VERSION || typeof c.ts !== "number" || typeof c.id !== "string") return null;
  if (Date.now() - c.ts > MAX_AGE_DAYS * 86400000) return null;
  return { v: c.v, id: c.id, ts: c.ts, necessary: true, functional: !!c.functional, analytics: !!c.analytics, marketing: !!c.marketing };
}

const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`);

/** Google Consent Mode v2: pass the choice on to Google tags (gtag is defined, with everything denied, before any Google script loads). */
export function applyConsentMode(c: Choice) {
  const g = (value: boolean) => (value ? "granted" : "denied");
  window.gtag?.("consent", "update", {
    analytics_storage: g(c.analytics),
    ad_storage: g(c.marketing),
    ad_user_data: g(c.marketing),
    ad_personalization: g(c.marketing),
    functionality_storage: g(c.functional),
  });
}

/** Withdrawing analytics consent also removes the Google Analytics cookies that were already set. */
function clearAnalyticsCookies() {
  const host = window.location.hostname.split(".");
  const domains = ["", window.location.hostname, ...host.slice(1).map((_, i) => "." + host.slice(i + 1).join("."))];
  document.cookie
    .split("; ")
    .map((p) => p.split("=")[0])
    .filter((n) => n === "_ga" || n.startsWith("_ga_") || n === "_gid" || n.startsWith("_gat"))
    .forEach((n) => domains.forEach((d) => (document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? `; domain=${d}` : ""}`)));
}

/** Stores the choice (new timestamp, same consent id if there was one) and tells the rest of the site. */
export function saveConsent(choice: Choice): Consent {
  const prev = rawCookie();
  const c: Consent = { v: BANNER_VERSION, id: typeof prev?.id === "string" ? prev.id : newId(), ts: Date.now(), necessary: true, ...choice };
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(c))}; Max-Age=${MAX_AGE_DAYS * 86400}; Path=/; SameSite=Lax${secure}`;
  try {
    // the "welcome intro was shown" memory is a functional preference: kept across visits only when allowed
    if (c.functional && window.sessionStorage.getItem(INTRO_KEY) === "1") window.localStorage.setItem(INTRO_KEY, "1");
    if (!c.functional) window.localStorage.removeItem(INTRO_KEY);
  } catch {
    /* storage blocked */
  }
  applyConsentMode(c);
  if (!c.analytics) clearAnalyticsCookies();
  window.dispatchEvent(new CustomEvent("nk:consent", { detail: c }));
  return c;
}

/** Reopens the banner (footer "Cookie settings" link) so the choice can be changed or withdrawn at any time. */
export const openCookieSettings = () => window.dispatchEvent(new Event("nk:cookie-settings"));

/** Has the welcome intro already been shown (this visit, or earlier visits when functional cookies were allowed)? */
export function introSeen() {
  try {
    return window.localStorage.getItem(INTRO_KEY) === "1" || window.sessionStorage.getItem(INTRO_KEY) === "1";
  } catch {
    return false;
  }
}

export function rememberIntro() {
  try {
    window.sessionStorage.setItem(INTRO_KEY, "1");
    window.localStorage.removeItem(OLD_INTRO_KEY); // tidy up the earlier film's note
    if (readConsent()?.functional) window.localStorage.setItem(INTRO_KEY, "1");
  } catch {
    /* storage blocked: the intro simply plays again next time */
  }
}

/**
 * Head script (see layout.tsx): defines gtag and sets Google Consent Mode v2 to "denied" for everything before any Google tag can
 * load, then restores the visitor's saved choice, if there is one. It runs on every page, so the defaults are never missed.
 */
export const CONSENT_DEFAULT_SCRIPT = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',functionality_storage:'denied',security_storage:'granted',wait_for_update:500});try{var m=document.cookie.match(/(?:^|; )nk_consent=([^;]*)/);if(m){var c=JSON.parse(decodeURIComponent(m[1])),g=function(x){return x?'granted':'denied'};gtag('consent','update',{analytics_storage:g(c.analytics),ad_storage:g(c.marketing),ad_user_data:g(c.marketing),ad_personalization:g(c.marketing),functionality_storage:g(c.functional)})}}catch(e){}`;
