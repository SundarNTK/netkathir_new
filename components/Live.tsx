"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * A wrapper that knows whether it is on screen: it sets data-live to "1" or "0", and `[data-live="0"] *` pauses every animation inside
 * it (see ui-extra.css). A scrolling band that nobody can see should not keep the compositor busy.
 */
export default function Live({ as: Tag = "div", className, style, children, ...rest }: { as?: "div" | "section"; className?: string; style?: CSSProperties; children: ReactNode; "aria-hidden"?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      el.dataset.live = e.isIntersecting ? "1" : "0";
    }, { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const T = Tag as "div";
  return (
    <T ref={ref} className={className} style={style} data-live="1" {...rest}>
      {children}
    </T>
  );
}
