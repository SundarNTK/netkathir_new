"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { introInSeason } from "@/lib/consent";

const Intro = dynamic(() => import("./intro/CinemaIntro"), { ssr: false });

/** The button that replays the anniversary opening. */
export default function IntroLauncher({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [inSeason, setInSeason] = useState(false);
  const close = useCallback(() => setOpen(false), []); // stable: a new function would restart the film
  useEffect(() => setInSeason(introInSeason()), []);
  if (!inSeason) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`group inline-flex min-h-11 items-center gap-2.5 text-sm font-semibold text-[#15803d] motion-reduce:hidden ${className}`}
      >
        <span aria-hidden className="grid h-8 w-8 place-items-center rounded-full bg-[#14532d] text-white transition-transform duration-300 group-hover:scale-110">
          <svg viewBox="0 0 20 20" className="ml-0.5 h-3.5 w-3.5" fill="currentColor"><path d="M5 3.5v13l11-6.500z" /></svg>
        </span>
        <span className="underline-offset-4 group-hover:underline">Watch our 11-year journey</span>
      </button>
      {/* in <body>: <main> is its own stacking layer, so the film would otherwise sit under the navigation */}
      {open && createPortal(<Intro onClose={close} />, document.body)}
    </>
  );
}
