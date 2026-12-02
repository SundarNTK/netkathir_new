import type { Metadata } from "next";
import ProHero from "@/components/pro/ProHero";
import HomeBody from "@/components/HomeBody";

// A review copy of the Home page with the professional hero. It is not linked from the site and is kept out of search results.
export const metadata: Metadata = {
  title: "Home (professional hero preview) — Netkathir Technologies",
  robots: { index: false, follow: false },
  alternates: { canonical: "/" },
};

export default function HomeV2() {
  return (
    <>
      <ProHero />
      <HomeBody />
    </>
  );
}
