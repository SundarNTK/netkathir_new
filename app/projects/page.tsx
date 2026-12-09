import PageHero from "@/components/PageHero";
import ProjectDeck from "@/components/ProjectDeck";
import { ProjectsArt } from "@/components/PageArts";
import IndustryWheel from "@/components/IndustryWheel";
import { ClientReel } from "@/components/Showcase";
import { CLIENTS } from "@/lib/data";

export const metadata = { title: "Projects | Netkathir Technologies" };

export default function Projects() {
  // Aafiya PDOMS stays on the Home page logos and carousel, but is not shown on this page
  const shown = CLIENTS.filter((c) => c.name !== "Aafiya PDOMS");
  const spotlight = shown.slice(0, 5);
  return (
    <div className="relative isolate">
      <PageHero
        kicker="Projects"
        accent={2}
        title="Transforming Ideas into Intelligent Solutions"
        art={<ProjectsArt />}
      />
      <IndustryWheel />

      <ProjectDeck items={spotlight} title="Selected work" />

      <ClientReel clients={shown} />
    </div>
  );
}
