import ProHeroCopy from "./ProHeroCopy";
import EcosystemArt from "./EcosystemArt";

/** A line under the picture that says the parts of it can be opened: "Tap" on a touch screen, "Hover" where there is a mouse (chosen by CSS, see .eco-hint). */
function EcoHint({ className = "" }: { className?: string }) {
  return (
    <p className={`eco-hint ${className}`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0 0V8.5a1.5 1.5 0 0 1 3 0V11m0 0v-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.2a6 6 0 0 1-4.6-2.1L4 14.8a1.6 1.6 0 0 1 2.4-2L9 15" />
      </svg>
      <span className="eco-hint-tap">Tap any part to see what it does</span>
      <span className="eco-hint-hover">Hover over any part to see what it does</span>
    </p>
  );
}

/**
 * The Home hero for the preview page: the left column is the same component the current Home uses, so the text, badge and buttons are
 * identical; only the right-hand visual changes (the AI technology ecosystem instead of the 3D robot). To adopt it on `/`, render this
 * in place of the hero section in app/page.tsx.
 */
export default function ProHero() {
  return (
    <section className="relative">
      <div className="relative flex flex-col lg:min-h-[calc(100vh-5rem)] justify-start overflow-hidden pb-3 pt-20 lg:flex-row lg:items-center lg:justify-center lg:pb-4 lg:pt-28">
        {/* same width and side padding as the header, so the title lines up with the logo and the art stays inside the page */}
        <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-8">
          <div className="relative z-10 min-w-0">
            <ProHeroCopy
              mobileSlot={
                <>
                  <EcosystemArt className="mx-auto mt-5 w-[min(100%,34rem)] lg:hidden" />
                  <div className="mb-5 mt-2 lg:hidden">
                    <EcoHint />
                  </div>
                </>
              }
            />
          </div>
          <div className="relative hidden min-w-0 justify-self-stretch lg:block">
            <EcosystemArt className="eco-desk pointer-events-none relative w-full max-w-none xl:w-[108%] xl:-translate-x-[3%] 2xl:w-[116%] 2xl:-translate-x-[5%]" />
            <EcoHint className="relative z-10 mt-1" />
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
