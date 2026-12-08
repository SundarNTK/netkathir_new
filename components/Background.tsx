"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Component, useEffect, useState, type ReactNode } from "react";

import ScrollBackdrop from "./ScrollBackdrop";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

// The shared canvas only draws on these routes. Everywhere else (including the home page) it stays unloaded so the first screen can paint.
const SCENE_ROUTES = new Set(["/home-v2", "/contact"]);

/** Tells everything that waits on the 3D scene (loader, robot entrance) that there is nothing to wait for. */
function releaseWithout3D() {
  const w = window as unknown as { __nkWarm?: boolean; __nkWarmFirst?: boolean; __nkSceneReady?: boolean };
  w.__nkWarm = w.__nkWarmFirst = w.__nkSceneReady = true;
  ["nk:scene-first", "nk:scene-warm", "nk:scene-ready"].forEach((n) => window.dispatchEvent(new Event(n)));
}

/** A 3D failure (blocked WebGL, a lost GPU, low memory in Safari) must never take the page down with it: the site just runs without the 3D background. */
class SceneGuard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    releaseWithout3D();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** a real context, not just the presence of the constructor: some browsers expose WebGL but refuse to create a context */
function canCreateContext() {
  try {
    const c = document.createElement("canvas");
    const g = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    g?.getExtension("WEBGL_lose_context")?.loseContext(); // hand the context straight back
    return !!g;
  } catch {
    return false;
  }
}

export default function Background() {
  const path = usePathname() || "/";
  const wantsScene = SCENE_ROUTES.has(path);
  const [gl, setGl] = useState(false);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let t = 0;
    const f = (e: Event) => {
      window.clearTimeout(t);
      const on = (e as CustomEvent<boolean>).detail;
      if (on) t = window.setTimeout(() => setBusy(true), 250); // only show if loading actually takes a moment
      else setBusy(false);
    };
    window.addEventListener("nk:obj-loading", f);
    return () => {
      window.removeEventListener("nk:obj-loading", f);
      window.clearTimeout(t);
    };
  }, []);
  useEffect(() => {
    // Nothing on this page draws the shared scene, so the loader and the curtain are not waiting on it.
    if (!wantsScene) return releaseWithout3D();
    const ok = (typeof WebGL2RenderingContext !== "undefined" || typeof WebGLRenderingContext !== "undefined") && canCreateContext();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- WebGL support is only knowable on the client
    setGl(ok);
    if (!ok) releaseWithout3D();
  }, [wantsScene]);
  useEffect(() => {
    if (!gl || !wantsScene) {
      setShow(false);
      return;
    }
    // First paint, then the full-quality scene. dpr, antialias and the models are unchanged.
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setShow(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [gl, wantsScene]);
  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-white" aria-hidden>
      <ScrollBackdrop />
      {gl && show && (
        <SceneGuard>
          <Scene />
        </SceneGuard>
      )}
      <div className={`pointer-events-none absolute right-[14%] top-[38%] flex items-center gap-3 rounded-full border border-[#14532d]/10 bg-white/90 px-4 py-2 shadow-lg transition-opacity duration-300 ${busy ? "opacity-100" : "opacity-0"}`}>
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#14532d]/20 border-t-[#16a34a]" />
        <span className="font-mono text-[0.68rem] uppercase tracking-[0.28em] text-[#14532d]/70">Loading</span>
      </div>
    </div>
  );
}
