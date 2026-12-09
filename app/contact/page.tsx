import { Suspense } from "react";
import PageHero from "@/components/PageHero";
import { FlightStrip } from "@/components/Flight";
import ContactForm from "@/components/ContactForm";
import ContactCards from "@/components/ContactCards";
import ContactArt from "@/components/ContactArt";
import { IMAGES } from "@/lib/data";

export const metadata = { title: "Contact Us | Netkathir Technologies" };

export default function Contact() {
  return (
    <>
      <PageHero
        kicker="Contact"
        accent={2}
        title="Let's Build Your Next Intelligent Solution"
        image={IMAGES.heroes.contact}
        art={<ContactArt />}
      />
      <FlightStrip note="We reply within one working day" />
      <section className="pb-10 md:pb-14">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-start gap-6 px-4 sm:px-6 md:gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-stretch lg:gap-10">
          <Suspense fallback={null}>
            <ContactForm />
          </Suspense>
          <ContactCards />
        </div>
      </section>
    </>
  );
}
