import { KeyPoster } from "@/components/key-poster";
import { SectionLabel } from "@/components/marks";

export function Lineup({ banner, mobile }: { banner: string | null; mobile: string | null }) {
  return (
    <section id="lineup" className="bg-obsidian py-12 text-yellow md:py-16">
      <div className="px-5 md:px-10">
        <SectionLabel index="02">
          <span className="text-yellow/70">Clan key visual</span>
        </SectionLabel>
        <h2 className="max-w-xl font-display text-[clamp(2.4rem,5vw,4.4rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
          The lineup.
        </h2>
      </div>
      <div className="mt-6">
        {banner ? (
          <KeyPoster
            src={banner}
            mobileSrc={mobile}
            alt="FLOIKA clan poster with Gold God centred"
          />
        ) : (
          <p className="px-5 text-yellow/70">The lineup plate is not mounted.</p>
        )}
      </div>
    </section>
  );
}
