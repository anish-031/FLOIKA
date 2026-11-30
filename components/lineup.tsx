import Image from "next/image";
import { SectionLabel } from "@/components/marks";

export function Lineup({ banner }: { banner: string | null }) {
  return (
    <section id="lineup" className="bg-obsidian py-12 text-yellow md:py-16">
      <div className="px-5 md:px-10">
        <SectionLabel index="02">
          <span className="text-yellow/70">Ten across the tiers</span>
        </SectionLabel>
        <h2 className="max-w-xl font-display text-[clamp(2.4rem,5vw,4.4rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
          The lineup.
        </h2>
      </div>
      <div className="mt-6 overflow-x-auto" data-lenis-prevent-touch>
        {banner ? (
          <Image
            src={banner}
            alt="A wide lineup of ten FLOIKA characters across legendary, rare, and common"
            width={3200}
            height={702}
            sizes="180vw"
            className="h-[46vh] w-auto max-w-none md:h-[52vh]"
          />
        ) : (
          <p className="px-5 text-yellow/70">The lineup plate is not mounted.</p>
        )}
      </div>
    </section>
  );
}
