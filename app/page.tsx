import { Activities } from "@/components/activities";
import { CastGallery } from "@/components/cast-gallery";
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
import { Roadmap } from "@/components/roadmap";
import { Supply } from "@/components/supply";
import { Team } from "@/components/team";
import { loadCast, loadScenes } from "@/lib/slots";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CreativeWork",
  name: "FLOIKA",
  description:
    "A 1,000-piece portrait collection. The floor on this page is a shift of two legendaries, six rares, and ten commons.",
  genre: "Portrait collection",
};

export default function Page() {
  const cast = loadCast();
  const scenes = loadScenes();
  const legendary = cast.filter((member) => member.rarity === "Legendary");
  const rare = cast.filter((member) => member.rarity === "Rare");
  const common = cast.filter((member) => member.rarity === "Common");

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
        <Hero scene={scenes.hero} figures={[rare[1], legendary[0], common[0]]} />
        <Marquee />
        <Lineup
          scene={scenes.lineup}
          figures={[legendary[0], rare[0], rare[3], common[1], common[5], rare[4], common[8]]}
        />
        <Filmstrip cast={cast} />
        <Activities
          scenes={{ work: scenes.work, hangout: scenes.hangout, action: scenes.action }}
          groups={{
            work: [rare[0], common[1]],
            hangout: [legendary[1], common[3]],
            action: [rare[2], common[6]],
          }}
        />
        <Lore scene={scenes.lore} figure={legendary[1]} />
        <Supply />
        <CastGallery cast={cast} />
        <Roadmap />
        <Team />
        <Faq />
        <Finale />
      </main>
      <Footer />
    </Providers>
  );
}
