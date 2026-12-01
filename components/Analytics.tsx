"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { readConsent } from "@/lib/consent";
import { ADMIN_PANEL } from "@/lib/adminPath";

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Google Analytics 4. Loads only when NEXT_PUBLIC_GA_MEASUREMENT_ID is set, never on the staff panel, and only after the visitor has accepted
 * analytics cookies: no Google script is requested and no event is sent before that.
 */
export default function Analytics() {
  const path = usePathname();
  const [allowed, setAllowed] = useState(false);
  const counted = useRef(false);

  // follow the visitor's choice (including changes made later through "Cookie settings")
  useEffect(() => {
    const sync = () => setAllowed(!!readConsent()?.analytics);
    sync();
    window.addEventListener("nk:consent", sync);
    return () => window.removeEventListener("nk:consent", sync);
  }, []);

  // client-side navigations don't reload the page, so send each new page view ourselves
  useEffect(() => {
    if (!GA_ID || !allowed || path.startsWith(ADMIN_PANEL)) return;
    if (!counted.current) {
      counted.current = true; // the config call below already counts the page that was open when consent was given
      return;
    }
    window.gtag?.("event", "page_view", { page_path: path, page_location: window.location.href, page_title: document.title });
  }, [path, allowed]);

  // consent withdrawn: the next grant counts its page again through config
  useEffect(() => {
    if (!allowed) counted.current = false;
  }, [allowed]);

  if (!GA_ID || !allowed || path.startsWith(ADMIN_PANEL)) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.gtag=window.gtag||function(){(window.dataLayer=window.dataLayer||[]).push(arguments)};gtag('js',new Date());gtag('config','${GA_ID}');`}
      </Script>
    </>
  );
}
