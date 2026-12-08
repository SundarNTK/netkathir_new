import ProHeroCopy from "./ProHeroCopy";
import EcosystemArt from "./EcosystemArt";

/**
 * The Home hero for the preview page: the left column is the same component the current Home uses, so the text, badge and buttons are
 * identical; only the right-hand visual changes (the AI technology ecosystem instead of the 3D robot). To adopt it on `/`, render this
 * in place of the hero section in app/page.tsx.
 */
export default function ProHero() {
  return (
    <section className="relative">
      <div className="relative flex min-h-screen flex-col lg:min-h-[calc(100vh-5rem)] justify-start overflow-hidden pb-6 pt-20 lg:flex-row lg:items-center lg:justify-center lg:pb-4 lg:pt-28">
        {/* one symmetric container: the same margin on the left of the text and the right of the artwork */}
        <div className="relative mx-auto w-full max-w-[103rem] px-6 lg:grid lg:grid-cols-[minmax(0,35rem)_minmax(0,1fr)] lg:items-center lg:gap-10 lg:px-[clamp(2rem,6vw,6rem)]">
          <div className="relative z-10">
            {/* phones: the artwork stands under the title, where the robot used to */}
            <ProHeroCopy mobileSlot={<EcosystemArt className="mx-auto my-5 w-[min(100%,34rem)] lg:hidden" />} />
          </div>
          {/* desktop: the artwork fills the right column and leans a little into the gap, so it is as big as the room allows */}
          <EcosystemArt className="eco-desk pointer-events-none relative hidden w-full max-w-none lg:block xl:w-[min(113%,100%)] xl:-ml-[5%] xl:-top-2 2xl:-top-4" />
        </div>

        <div className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[0.65rem] tracking-[0.3em] text-ink/40 lg:flex">
          SCROLL
          <span className="float block h-12 w-px bg-gradient-to-b from-cyan via-violet to-transparent" />
        </div>
      </div>
    </section>
  );
}
