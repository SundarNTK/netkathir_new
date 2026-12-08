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
        {/* same width and side padding as the header, so the title lines up with the logo and the art stays inside the page */}
        <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-8">
          <div className="relative z-10 min-w-0">
            <ProHeroCopy mobileSlot={<EcosystemArt className="mx-auto my-5 w-[min(100%,34rem)] lg:hidden" />} />
          </div>
          <div className="relative hidden min-w-0 justify-self-stretch lg:block">
            <EcosystemArt className="eco-desk pointer-events-none relative w-full max-w-none xl:w-[108%] xl:-translate-x-[3%] 2xl:w-[116%] 2xl:-translate-x-[5%]" />
          </div>
        </div>

        <div className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[0.65rem] tracking-[0.3em] text-ink/40 lg:[@media(min-height:900px)]:flex">
          SCROLL
          <span className="float block h-12 w-px bg-gradient-to-b from-cyan via-violet to-transparent" />
        </div>
      </div>
    </section>
  );
}
