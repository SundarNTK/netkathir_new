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
import Intro from "@/components/Intro";
import PageProgress from "@/components/PageProgress";
import MarqueeSync from "@/components/MarqueeSync";
import SiteOnly from "@/components/SiteOnly";
import ChatWidget from "@/components/ChatWidget";
import Analytics from "@/components/Analytics";
import { CONSENT_DEFAULT_SCRIPT } from "@/lib/consent";
import { ADMIN_PANEL } from "@/lib/adminPath";
import CookieConsent from "@/components/CookieConsent";

const sans = Geist({ variable: "--font-body", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Experience Next-Generation Management Software & AI Solutions — Netkathir Technologies",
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

const INTRO_SEEN_SCRIPT = `try{if(localStorage.getItem("nk-intro-seen")==="1"||sessionStorage.getItem("nk-intro-seen")==="1")document.documentElement.classList.add("nk-intro-seen")}catch(e){}`;
// Safari on the Mac and every iOS browser (all of them run WebKit) get a few engine-specific performance paths (see globals.css / Scene.tsx)
// A returning visitor (the intro already played) sees the short "Now opening" curtain on a hard load: mark the page before first
// paint so the curtain is on screen immediately (it is pure CSS, no waiting for React). Not on the staff panel:
// that class pauses every animation inside <main>, and the panel has no curtain to lift, so the login card would stay invisible.
const ECO_SCRIPT = `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("nk-eco-first")}catch(e){}`;
const CURTAIN_SCRIPT = `try{var d=document.documentElement;if(d.classList.contains("nk-intro-seen")&&location.pathname.indexOf(${JSON.stringify(ADMIN_PANEL)})!==0&&!matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("nk-first")}catch(e){}`;
const WEBKIT_SCRIPT = `try{var u=navigator.userAgent;if(/iP(hone|ad|od)/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)||(/Safari\\//.test(u)&&!/Chrom(e|ium)|Edg\\/|OPR\\/|Firefox|Android/.test(u)))document.documentElement.classList.add("nk-webkit")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      <head>
        {/* runs before first paint: if the intro was already played in this browser, hide its server-rendered overlay so it never flashes */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SEEN_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: CURTAIN_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: ECO_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: WEBKIT_SCRIPT }} />
        {/* Google Consent Mode v2: everything denied until the visitor chooses (only needed when GA4 is configured) */}
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && <script dangerouslySetInnerHTML={{ __html: CONSENT_DEFAULT_SCRIPT }} />}
      </head>
      <body suppressHydrationWarning>
        {/* SiteOnly reads the path (hides the site chrome on the staff panel); Suspense keeps dynamic routes like /blogs/[slug] streamable */}
        <Suspense fallback={null}>
          <SiteOnly>
            <Intro />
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
            <ChatWidget />
          </SiteOnly>
        </Suspense>
        <Suspense fallback={null}>
          <Analytics />
        </Suspense>
      </body>
    </html>
  );
}
