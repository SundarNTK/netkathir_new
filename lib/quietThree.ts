/**
 * @react-three/fiber (the current release) still builds its frame clock with `THREE.Clock`, which three now reports as deprecated
 * every time a canvas starts. The site never uses the clock itself, so the library's own notice is dropped here; every other
 * warning passes through untouched. Remove this file once fiber moves to `THREE.Timer`.
 */
if (typeof window !== "undefined") {
  const w = window as unknown as { __nkQuietThree?: boolean };
  if (!w.__nkQuietThree) {
    w.__nkQuietThree = true;
    const warn = console.warn;
    console.warn = (...args: unknown[]) => {
      if (typeof args[0] === "string" && args[0].startsWith("THREE.Clock: This module has been deprecated")) return;
      warn.apply(console, args as []);
    };
  }
}
export {};
