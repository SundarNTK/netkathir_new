import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./ui-extra.css";
import "./fresh.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Effects from "@/components/Effects";
import Background from "@/components/Background";
import IntroFirstVisit from "@/components/IntroFirstVisit";
import PageProgress from "@/components/PageProgress";
import MarqueeSync from "@/components/MarqueeSync";
import SiteOnly from "@/components/SiteOnly";
import DeferredChat from "@/components/DeferredChat";
import Analytics from "@/components/Analytics";
import { CONSENT_DEFAULT_SCRIPT } from "@/lib/consent";
import CookieConsent from "@/components/CookieConsent";

const sans = Geist({ variable: "--font-body", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Experience Next-Generation Management Software & AI Solutions | Netkathir Technologies",
  description:
    "AI-first software company delivering real-world solutions: AI & GenAI, enterprise software, cloud & DevOps, and digital transformation. ISO 27001 certified.",
  // shared links (WhatsApp, LinkedIn, Facebook, X) show this title and line instead of falling back to the bare page title
  openGraph: {
    type: "website",
    siteName: "Netkathir Technologies",
    title: "Experience Next-Generation Management Software & AI Solutions",
    description: "AI agents, GenAI and enterprise software that plug into real workflows. ISO 27001 certified, clients in 8 countries.",
  },
  twitter: {
    card: "summary",
    title: "Experience Next-Generation Management Software & AI Solutions",
    description: "AI agents, GenAI and enterprise software that plug into real workflows. ISO 27001 certified, clients in 8 countries.",
  },
  icons: { icon: "/icon-192.webp", apple: "/apple-icon.png" },
  // Search Console / Bing Webmaster ownership tags (rendered only when the env values are set)
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined,
  },
};

// Also a safety net: the intro sets window.__nkIntro as soon as the page's scripts start. If that has not happened after 10 s (a browser
// that cannot run them), the overlay is hidden so the visitor still gets the site instead of a dark screen.
const INTRO_SEEN_SCRIPT = `try{var d=new Date();if(!(d>=new Date(2026,11,9)&&d<new Date(2027,1,1)))document.documentElement.classList.add("nk-intro-seen");else if(localStorage.getItem("nk-intro-seen-2")==="1"||sessionStorage.getItem("nk-intro-seen-2")==="1")document.documentElement.classList.add("nk-intro-seen")}catch(e){}setTimeout(function(){if(!window.__nkIntro)document.documentElement.classList.add("nk-intro-seen")},10000);`;
// iPhone and iPad: keep the site's scroll animations even when Settings > Accessibility > Reduce Motion is on.
// The OS flag is rewritten before any stylesheet or component reads it. A Mac with Reduce Motion is left as-is.
const IOS_MOTION_SCRIPT = `(function(){try{var ua=navigator.userAgent;if(!(/iP(hone|ad|od)/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)))return;var native=window.matchMedia.bind(window);function rewrite(q){return q.replace(/\\(prefers-reduced-motion:\\s*reduce\\)/g,"(max-width:0px)").replace(/\\(prefers-reduced-motion:\\s*no-preference\\)/g,"(min-width:0px)")}window.matchMedia=function(q){if(typeof q==="string"&&q.indexOf("prefers-reduced-motion")!==-1)q=rewrite(q);return native(q)};function walk(rules){for(var i=0;i<rules.length;i++){var rule=rules[i];if(rule.media&&rule.conditionText&&rule.conditionText.indexOf("prefers-reduced-motion")!==-1){var next=rewrite(rule.conditionText);if(next!==rule.conditionText){try{rule.media.mediaText=next}catch(e){}}}if(rule.cssRules){try{walk(rule.cssRules)}catch(e){}}}}function strip(){var sheets=document.styleSheets;for(var i=0;i<sheets.length;i++){try{walk(sheets[i].cssRules)}catch(e){}}var adopted=document.adoptedStyleSheets;if(adopted){for(var j=0;j<adopted.length;j++){try{walk(adopted[j].cssRules)}catch(e){}}}}var seen=typeof WeakSet==="function"?new WeakSet():null;function bind(){var links=document.querySelectorAll('link[rel="stylesheet"]');for(var i=0;i<links.length;i++){if(seen&&seen.has(links[i]))continue;if(seen)seen.add(links[i]);links[i].addEventListener("load",strip)}}strip();bind();document.addEventListener("DOMContentLoaded",function(){bind();strip()});window.addEventListener("load",strip);if(document.head&&typeof MutationObserver==="function"){new MutationObserver(function(){bind();strip()}).observe(document.head,{childList:true,subtree:true})}}catch(e){}})();`;
const ECO_SCRIPT = `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("nk-eco-first")}catch(e){}`;
// Safari on the Mac and every iOS browser (all of them run WebKit) get a few engine-specific performance paths (see globals.css / Scene.tsx)
const WEBKIT_SCRIPT = `try{var u=navigator.userAgent;if(/iP(hone|ad|od)/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)||(/Safari\\//.test(u)&&!/Chrom(e|ium)|Edg\\/|OPR\\/|Firefox|Android/.test(u)))document.documentElement.classList.add("nk-webkit");if(/iP(hone|ad|od)/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1))document.documentElement.classList.add("nk-ios")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      <head>
        {/* runs before first paint: if the intro was already played in this browser, hide its server-rendered overlay so it never flashes */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SEEN_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: IOS_MOTION_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: ECO_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: WEBKIT_SCRIPT }} />
        {/* Google Consent Mode v2: everything denied until the visitor chooses (only needed when GA4 is configured) */}
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && <script dangerouslySetInnerHTML={{ __html: CONSENT_DEFAULT_SCRIPT }} />}
      </head>
      <body suppressHydrationWarning>
        {/* SiteOnly reads the path (hides the site chrome on the staff panel); Suspense keeps dynamic routes like /blogs/[slug] streamable */}
        <Suspense fallback={null}>
          <SiteOnly>
            <IntroFirstVisit />
            <CookieConsent />
            <Background />
            <Effects />
            <PageProgress />
            <MarqueeSync />
            <Nav />
          </SiteOnly>
        </Suspense>
        <main id="main" className="relative z-10">
          {children}
        </main>
        <Suspense fallback={null}>
          <SiteOnly>
            <Footer />
            <DeferredChat />
          </SiteOnly>
        </Suspense>
        <Suspense fallback={null}>
          <Analytics />
        </Suspense>
      </body>
    </html>
  );
}
