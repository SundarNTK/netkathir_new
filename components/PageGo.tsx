"use client";

import { useEffect, useRef } from "react";

/**
 * Starts the page-title reveal once the page is actually on screen. During a page change the new page sits at opacity 0 behind the
 * loader curtain and then fades in, so a CSS animation that starts at once finishes before anyone can see it. This waits for #main
 * to be visible, then flags the hero section so its words rise (see .pg-title in ui-extra.css). A timer starts it anyway as a safety net.
 */
export default function PageGo() {
  const me = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const host = me.current?.closest("section") ?? me.current?.parentElement;
    if (!host) return;
    const main = document.getElementById("main");
    let raf = 0;
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      host.classList.add("pg-go");
    };
    const t0 = performance.now();
    const tick = () => {
      if (main && Number(getComputedStyle(main).opacity) > 0.85) {
        // let the page's own start-up work (hydration, scroll setup) finish first, so the reveal never plays through a freeze
        const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
        if (ric) ric(go, { timeout: 600 });
        else setTimeout(go, 150);
        return;
      }
      if (performance.now() - t0 > 7000) return go();
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => {
      done = true;
      cancelAnimationFrame(raf);
    };
  }, []);
  return <span ref={me} hidden />;
}
