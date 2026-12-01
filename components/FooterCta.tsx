"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE } from "@/lib/data";
import { contactHref } from "@/lib/contactLink";

type Cta = { line: string; label: string; href: string };

const CTAS: Record<string, Cta> = {
  "/": { line: "Let's build your next intelligent solution", label: "Get Started Now", href: contactHref({ message: "I'd like to start a project with Netkathir." }) },
  "/services": { line: "Tell us what you want to automate", label: "Talk to our engineers", href: contactHref({ message: "I'd like to talk about your services and which one fits what I need." }) },
  "/products": { line: "See GoByt, Garage Bill and HRMS in action", label: "Request a demo", href: contactHref({ service: "SaaS Product Development", message: "I'd like a demo of your products, including GoByt, Garage Bill and HRMS." }) },
  "/projects": { line: "Your project could be next", label: "Start a project", href: contactHref({ message: "I'd like to start a project with Netkathir." }) },
  "/blogs": { line: "Have a topic you want us to cover?", label: "Suggest a topic", href: contactHref({ message: "I have a topic I'd like the Netkathir blog to cover." }) },
  "/about": { line: "Work with the team behind Netkathir", label: "Get in touch", href: contactHref({ message: "I'd like to get in touch with the Netkathir team." }) },
  "/contact": { line: "We would love to hear from you", label: SITE.email, href: `mailto:${SITE.email}` },
};

/** The footer's headline and button change with the page you are on. */
export default function FooterCta() {
  const path = usePathname();
  const c = CTAS[path] ?? CTAS["/"];
  const external = c.href.startsWith("mailto:");
  return (
    <>
      <p className="font-display text-[clamp(1.8rem,4.4vw,3.8rem)] leading-[1] text-grad-night max-w-5xl">{c.line}</p>
      {external ? (
        <a href={c.href} className="btn btn-solid mt-10">
          {c.label} →
        </a>
      ) : (
        <Link href={c.href} className="btn btn-solid mt-10">
          {c.label} →
        </Link>
      )}
    </>
  );
}
