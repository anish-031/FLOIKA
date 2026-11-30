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
import { findCast, loadCast, loadScenes } from "@/lib/slots";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CreativeWork",
  name: "FLOIKA",
  description:
    "A 1,000-piece portrait collection. This floor shows two legendaries, six rares, and six commons in the city.",
  genre: "Portrait collection",
};

export default function Page() {
  const cast = loadCast();
  const scenes = loadScenes();
  const heroFigures = [
    findCast(cast, "forest-warden"),
    findCast(cast, "gold-god"),
    findCast(cast, "locs"),
  ];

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
        <Lineup banner={scenes.lineup} mobile={scenes.posterMobile} />
        <Filmstrip cast={cast} />
        <Crew src={scenes.crew} />
        <Activities scenes={{ rooftop: scenes.rooftop, market: scenes.market }} />
        <Lore scene={scenes.showdown} />
        <Supply />
        <CastGallery cast={cast} />
        <Roadmap />
        <Team />
        <Faq />
        <RaidsBand />
        <Community src={scenes.crowd} mobile={scenes.posterMobile} />
        <Finale sky={scenes.sky} />
      </main>
      <Footer />
    </Providers>
  );
}
