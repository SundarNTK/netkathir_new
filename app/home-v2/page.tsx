import type { Metadata } from "next";
import HomeBody from "@/components/HomeBody";
import HomeHeroCopy from "@/components/HomeHeroCopy";
import RobotGhost from "@/components/RobotGhost";

// The previous Home page, with the 3D robot hero. It is not linked from the site and is kept out of search results.
export const metadata: Metadata = {
  title: "Home (3D robot hero) — Netkathir Technologies",
  robots: { index: false, follow: false },
  alternates: { canonical: "/" },
};

export default function HomeRobot() {
  return (
    <>
      {/* ───────────── HERO ───────────── */}
      <section className="relative">
        <div className="relative flex min-h-screen flex-col justify-start overflow-hidden pt-28 pb-12 lg:h-screen lg:flex-row lg:items-center lg:justify-center lg:pt-24 lg:pb-10">

        <RobotGhost className="absolute right-[6%] top-[14%] hidden h-[68%] w-[40%] lg:grid" />
        <div className="relative mx-auto max-w-7xl px-6 w-full">
          <HomeHeroCopy mobileSlot={<div data-robot-slot className="relative h-[min(38vh,17.5rem)] lg:hidden" aria-hidden><RobotGhost className="absolute inset-0 grid" /></div>} />
        </div>

        <div className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-ink/40 lg:flex text-[0.65rem] tracking-[0.3em] font-mono">
          SCROLL
          <span className="block h-12 w-px bg-gradient-to-b from-cyan via-violet to-transparent float" />
        </div>
      </div>
      </section>

      <HomeBody />
    </>
  );
}
