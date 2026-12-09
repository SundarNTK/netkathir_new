/**
 * Draws a route with the scroll: --route goes 0 → 1 from "its top reaches 70% of the screen" to its bottom. The element
 * is measured only when the page's size changes, the listener runs only while it is near the screen, and the style is
 * written only when the value moves, so scrolling the rest of the page costs nothing.
 */
export function scrollRoute(trip: HTMLElement, still: boolean) {
  if (still) {
    trip.style.setProperty("--route", "1");
    return () => {};
  }
  let top = 0;
  let height = 1;
  let shown = "";
  let near = false;
  let raf = 0;
  const draw = () => {
    raf = 0;
    const v = Math.min(1, Math.max(0, (window.innerHeight * 0.7 - (top - window.scrollY)) / height)).toFixed(3);
    if (v !== shown) trip.style.setProperty("--route", (shown = v));
  };
  const kick = () => {
    if (near && !raf) raf = requestAnimationFrame(draw);
  };
  const measure = () => {
    const r = trip.getBoundingClientRect();
    top = r.top + window.scrollY;
    height = Math.max(1, r.height);
    if (!raf) raf = requestAnimationFrame(draw);
  };
  const seen = new IntersectionObserver(
    ([e]) => {
      near = e.isIntersecting;
      if (near) measure();
    },
    { rootMargin: "25% 0px" },
  );
  const sizer = new ResizeObserver(measure);
  seen.observe(trip);
  sizer.observe(document.body);
  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", measure);
  return () => {
    seen.disconnect();
    sizer.disconnect();
    window.removeEventListener("scroll", kick);
    window.removeEventListener("resize", measure);
    cancelAnimationFrame(raf);
  };
}
