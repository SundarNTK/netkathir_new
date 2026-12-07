import PageHero from "@/components/PageHero";
import ProjectDeck from "@/components/ProjectDeck";
import { ProjectsArt } from "@/components/PageArts";
import { CommitStrip } from "@/components/PageStrips";
import { ClientReel, LetterWall } from "@/components/Showcase";
import { CLIENTS } from "@/lib/data";

export const metadata = { title: "Projects — Netkathir Technologies" };

export default function Projects() {
  const spotlight = CLIENTS.slice(0, 6);
  return (
    <div className="relative isolate">
      <PageHero
        kicker="Projects"
        accent={2}
        title="Transforming Ideas into Intelligent Solutions"
        art={<ProjectsArt />}
      />
      <CommitStrip from="Idea" to="Delivery" note="Selected client work, merged and delivered" />

      <section>
        <ProjectDeck items={spotlight} title="Selected work" />
      </section>

      <LetterWall rows={["PLAN", "DESIGN", "BUILD", "CONNECT", "AUTOMATE", "INTEGRATE", "DELIVER", "SUPPORT", "SCALE", "SECURE", "MAINTAIN"]} title="50+ projects. One team" sub="From hospitals to marine to e-commerce — software that keeps running." />
      <ClientReel clients={CLIENTS} />
    </div>
  );
}
