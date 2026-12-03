"use client";

import { useEffect, useState } from "react";

/**
 * Shown on Home until the 3D robot has actually appeared, so a slow device never sees an empty hero: a soft glowing pedestal with the
 * Netkathir emblem. Pure CSS (transform and opacity only), one small image; it fades away the moment the robot is on screen, and is
 * never shown again in the same visit.
 */
export default function RobotGhost({ className = "" }: { className?: string }) {
  const [state, setState] = useState<"gone" | "on" | "out">("gone");
  useEffect(() => {
    const w = window as unknown as { __nkRobotShown?: boolean };
    if (w.__nkRobotShown) return;
    let t2 = 0;
    const show = window.setTimeout(() => setState("on"), 0);
    const off = () => {
      setState("out");
      t2 = window.setTimeout(() => setState("gone"), 350);
    };
    window.addEventListener("nk:robot-shown", off, { once: true });
    const cap = window.setTimeout(off, 25000);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(cap);
      window.clearTimeout(t2);
      window.removeEventListener("nk:robot-shown", off);
    };
  }, []);
  if (state === "gone") return null;
  return (
    <div aria-hidden data-state={state} className={`rg pointer-events-none ${className}`}>
      <span className="rg-glow" />
      <span className="rg-ring rg-ring-a" />
      <span className="rg-ring rg-ring-b" />
      <span className="rg-disc" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/brand/netkathir-emblem.webp" alt="" width={120} height={120} className="rg-mark" decoding="async" />
      <span className="rg-label">Waking up NKT Nova</span>
    </div>
  );
}
