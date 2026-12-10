import CookieSettingsButton from "@/components/CookieSettingsButton";
import FooterNavLink from "@/components/FooterNavLink";
import Link from "next/link";
import { NAV, SITE } from "@/lib/data";
import FooterCta from "./FooterCta";
import FooterIcon, { type FooterIconName } from "./FooterIcon";
import NextPage from "./NextPage";

export default function Footer() {
  return (
    <footer className="relative z-10 mt-10 bg-[#0B0E1A] text-white [--muted:#9aa3c4] [--ice:#bbf7d0] [--gold:#fbbf24]">
      <div className="mx-auto max-w-7xl px-6 pt-14 pb-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/brand/netkathir-logo-light-560.webp" alt="Netkathir Technologies" width={560} height={230} loading="lazy" decoding="async" className="mb-8 h-[4.5rem] w-auto sm:h-20" />
        <FooterCta />

        <div className="mt-12 grid gap-10 md:grid-cols-4 text-sm">
          <div>
            <p className="text-muted mb-4 font-mono text-xs uppercase tracking-widest">Explore</p>
            <ul className="space-y-2">
              {NAV.map((n) => (
                <li key={n.href}>
                  <FooterNavLink href={n.href} className="f-link">
                    {n.label}
                  </FooterNavLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-muted mb-4 font-mono text-xs uppercase tracking-widest">Contact</p>
            <ul className="space-y-2.5">
              <li>
                <a href={`mailto:${SITE.email}`} className="f-link f-link-ico">
                  <FooterIcon name="mail" />
                  <span>{SITE.email}</span>
                </a>
              </li>
              {SITE.phones.map((p) => (
                <li key={p}>
                  <a href={`tel:${p.replace(/[^+\d]/g, "")}`} className="f-link f-link-ico">
                    <FooterIcon name={p.startsWith("+") ? "mobile" : "phone"} />
                    <span>{p}</span>
                  </a>
                </li>
              ))}
              <li>
                <a href={SITE.whatsapp} target="_blank" rel="noreferrer" className="f-link f-link-ico">
                  <FooterIcon name="whatsapp" />
                  <span>WhatsApp</span>
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-muted mb-4 font-mono text-xs uppercase tracking-widest">Visit us</p>
            <ul className="space-y-4 text-muted">
              {SITE.offices.map((o) => (
                <li key={o.country} className="flex gap-3">
                  <FooterIcon name="pin" />
                  <span>
                    <span className="text-white">{o.country}</span>
                    <br />
                    {o.address}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-muted mb-4 font-mono text-xs uppercase tracking-widest">Follow</p>
            <ul className="space-y-2.5">
              {Object.entries(SITE.social).map(([k, v]) => (
                <li key={k}>
                  <a href={v} target="_blank" rel="noreferrer" className="f-link f-link-ico">
                    <FooterIcon name={k as FooterIconName} />
                    <span>
                      {k} <span className="f-arr" aria-hidden>↗</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <NextPage />

        <div data-legal className="mt-16 pt-6 pb-24 sm:pb-0 border-t border-white/10 flex flex-wrap gap-4 justify-between text-xs text-muted">
          <p>Copyright © 2026 Netkathir Technologies. All rights reserved.</p>
          <p className="flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/privacy-policy" className="f-link f-link-sm">Privacy Policy</Link>
            <Link href="/terms-and-conditions" className="f-link f-link-sm">Terms &amp; Conditions</Link>
              <CookieSettingsButton />
          </p>
        </div>
      </div>
    </footer>
  );
}
