import Link from "next/link";
import PageHero from "@/components/PageHero";
import { ServicesArt } from "@/components/PageArts";
import { PipelineStrip } from "@/components/PageStrips";
import { ServiceReveal } from "@/components/Showcase";
import { IMAGES, SERVICE_GROUPS } from "@/lib/data";
import { contactHref } from "@/lib/contactLink";

export const metadata = { title: "Services — Netkathir Technologies" };

const AREAS = [
  { tags: ["OpenAI", "n8n", "LangGraph", "Python", "Vector DB", "Soil analysis", "Crop analysis"], image: IMAGES.heroes.services, focus: "72% center", bg: "#dcfce7", ink: "#052e16", accent: "#15803d" },
  { tags: [".NET", "Java", "React", "Angular", "Flutter"], image: IMAGES.heroes.products, focus: "72% center", bg: "#fef3c7", ink: "#422006", accent: "#b45309" },
  { tags: ["AWS", "AWS IoT", "Azure", "GCP", "Kubernetes", "OKD", "Docker", "Jenkins"], image: IMAGES.heroes.projects, focus: "58% center", bg: "#d9f2f4", ink: "#083344", accent: "#0e7490" },
  { tags: ["Roadmaps", "Architecture", "Modernization"], image: IMAGES.heroes.about, focus: "66% center", bg: "#ede9fe", ink: "#2e1065", accent: "#7c3aed" },
  { tags: ["SEO", "Social media", "Google Ads", "Meta Ads", "Analytics"], image: IMAGES.heroes.contact, focus: "62% center", bg: "#ffe4e6", ink: "#4c0519", accent: "#e11d48" },
].map((a, i) => ({ ...a, name: SERVICE_GROUPS[i].name, blurb: SERVICE_GROUPS[i].blurb, items: SERVICE_GROUPS[i].items }));


export default function Services() {
  return (
    <div className="relative isolate">
      <PageHero
        kicker="Services"
        accent
        title="Our Services"
        sub="Twenty-seven capabilities across five disciplines — one team to take you from idea to scale."
        art={<ServicesArt />}
      />
      <PipelineStrip from="Your idea" to="Live" note="Brief in. Working software out" />

      <ServiceReveal areas={AREAS} />

      <section className="py-10 text-center">
        <h2 data-split className="font-display text-[clamp(1.8rem,4vw,3rem)] leading-none">Not sure which service you need?</h2>
        <Link href={contactHref({ message: "I'm not sure which service I need and would like some guidance." })} className="btn btn-solid mt-6">Talk to us →</Link>
      </section>
    </div>
  );
}
