"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Footer Explore link: same-page clicks glide back to the top instead of doing nothing. */
export default function FooterNavLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  const path = usePathname();
  return (
    <Link
      href={href}
      className={className}
      onClick={(e) => {
        if (path !== href) return;
        e.preventDefault();
        const lenis = (window as unknown as { __nkLenis?: { scrollTo: (y: number, o?: object) => void } }).__nkLenis;
        if (lenis) lenis.scrollTo(0, { force: true, duration: 1.05 });
        else window.scrollTo({ top: 0, behavior: "smooth" });
      }}
    >
      {children}
    </Link>
  );
}
