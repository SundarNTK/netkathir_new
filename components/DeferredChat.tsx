"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const ChatWidget = dynamic(() => import("./ChatWidget"), { ssr: false });

/** The chat assistant joins once the page has loaded and the browser is idle (or at the first touch / key), so it never competes with the first screen. */
export default function DeferredChat() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let timer = 0;
    const events = ["pointerdown", "keydown", "scroll"] as const;
    const go = () => setOn(true);
    const later = () => {
      timer = window.setTimeout(go, 3000);
    };
    events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", later);
      events.forEach((e) => window.removeEventListener(e, go));
    };
  }, []);
  return on ? <ChatWidget /> : null;
}
