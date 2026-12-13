import { Activities } from "@/components/activities";
import { CastGallery } from "@/components/cast-gallery";
import { Community } from "@/components/community";
import { Crew } from "@/components/crew";
import { Cursor } from "@/components/cursor";
import { Faq } from "@/components/faq";
import { Filmstrip } from "@/components/filmstrip";
import { Finale } from "@/components/finale";
import { Footer } from "@/components/footer";
import { Hero } from "@/components/hero";
import { Lineup } from "@/components/lineup";
import { Loader } from "@/components/loader";
import { Lore } from "@/components/lore";
import { Marquee } from "@/components/marquee";
import { Nav } from "@/components/nav";
import { Providers } from "@/components/providers";
import { RaidsBand } from "@/components/raids-band";
import { Roadmap } from "@/components/roadmap";
import { Supply } from "@/components/supply";
import { Team } from "@/components/team";
import { comingSoon, findCast, loadPublicCast, loadScenes, toPlate } from "@/lib/slots";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CreativeWork",
  name: "FLOIKA",
  description:
    "A 1,666-piece portrait collection. This page shows three plates. The rest stays in the vault.",
  genre: "Portrait collection",
};

export default function Page() {
  const cast = loadPublicCast();
  const scenes = loadScenes();
  const heroFigures = [
    findCast(cast, "forest-warden"),
    findCast(cast, "gold-god"),
    findCast(cast, "fox-ears"),
  ].map(toPlate);
  const floor = [...heroFigures, ...comingSoon(5).map(toPlate)];

  return (
    <Providers>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a href="#lore" className="skip-link">
        Skip to lore
      </a>
      <Loader />
      <Cursor />
      <Nav />
      <main>
        <Hero scene={scenes.hero} figures={heroFigures} />
        <Marquee />
        <Lineup figures={heroFigures} />
        <Filmstrip cast={floor} />
        <Crew figures={heroFigures} />
        <Activities />
        <Lore />
        <Supply />
        <CastGallery cast={floor} />
        <Roadmap />
        <Team />
        <Faq />
        <RaidsBand />
        <Community />
        <Finale sky={scenes.sky} />
      </main>
      <Footer />
    </Providers>
  );
}
