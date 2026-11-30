"use client";

import { openCookieSettings } from "@/lib/consent";

/** Reopens the cookie banner so the visitor can review, change or withdraw their consent at any time. */
export default function CookieSettingsButton({ className = "f-link f-link-sm", children = "Cookie settings" }: { className?: string; children?: React.ReactNode }) {
  return (
    <button type="button" onClick={openCookieSettings} className={`f-btn ${className}`}>
      {children}
    </button>
  );
}
