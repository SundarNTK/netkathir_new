import Link from "next/link";
import PageHero from "@/components/PageHero";
import { ServicesArt } from "@/components/PageArts";
import { PipelineStrip } from "@/components/PageStrips";
import { ServiceReveal } from "@/components/Showcase";
import { SERVICE_GROUPS } from "@/lib/data";
import { contactHref } from "@/lib/contactLink";

export const metadata = { title: "Services | Netkathir Technologies" };

const AREAS = [
  { tags: ["OpenAI", "n8n", "LangGraph", "Python", "Vector DB", "Soil analysis", "Crop analysis"], image: "/images/hero/ai%26genAI.webp", focus: "50% center", bg: "#d3f3f1", ink: "#052b2e", accent: "#0e8f9c" },
  { tags: [".NET", "Java", "React", "Angular", "Flutter"], image: "/images/hero/EnterpriseSoftware.webp", focus: "50% center", bg: "#d9eef9", ink: "#0a2a3d", accent: "#0284c7" },
  { tags: ["AWS", "AWS IoT", "Azure", "GCP", "Kubernetes", "OKD", "Docker", "Jenkins"], image: "/images/hero/Cloud%26DevOps.webp", focus: "50% center", bg: "#dde4fa", ink: "#12163d", accent: "#4f46e5" },
  { tags: ["Roadmaps", "Architecture", "Modernization"], image: "/images/hero/DigitalTransformation.webp", focus: "50% center", bg: "#dfe9ec", ink: "#12262e", accent: "#0f766e" },
  { tags: ["SEO", "Social media", "Google Ads", "Meta Ads", "Analytics"], image: "/images/hero/Futuristic%20Digital%20Marketing%20Teamwork.webp", focus: "50% center", bg: "#e6e3fb", ink: "#1e1b4b", accent: "#7c3aed" },
].map((a, i) => ({ ...a, name: SERVICE_GROUPS[i].name, blurb: SERVICE_GROUPS[i].blurb, items: SERVICE_GROUPS[i].items }));


export default function Services() {
  return (
    <div className="relative isolate">
      <PageHero
        kicker="Services"
        accent
        title="Our Services"
        sub="Twenty-seven capabilities across five disciplines, with one team to take you from idea to scale."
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
