/**
 * Current scroll position without touching the DOM when Lenis is running.
 * Reading window.scrollY after other code has written styles forces a style recalc, so per-frame readers use this.
 */
export function scrollY(): number {
  const l = (window as unknown as { __nkLenis?: { scroll: number } }).__nkLenis;
  return l ? l.scroll : window.scrollY;
}
