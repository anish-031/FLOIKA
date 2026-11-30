import Image from "next/image";
import type { CastMember } from "@/lib/slots";
import { Figure } from "@/components/figure";
import { SectionLabel } from "@/components/marks";

export function Lineup({
  scene,
  figures,
}: {
  scene: string | null;
  figures: CastMember[];
}) {
  return (
    <section className={`relative overflow-hidden border-y border-ink/10 bg-paper py-16 md:py-24 ${scene ? "min-h-[72vh]" : ""}`}>
      {scene ? (
        <Image src={scene} alt="" fill className="object-cover" sizes="100vw" />
      ) : null}
      <div className={`relative px-5 md:px-10 ${scene ? "bg-yellow/75" : ""}`}>
        <SectionLabel index="02">The shift</SectionLabel>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 className="max-w-xl font-display text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
            Mid-shift in the room.
          </h2>
          <p className="max-w-sm text-ink-soft">
            A lineup, not a contact sheet. Full figures, standing on the same floor.
          </p>
        </div>
        {scene ? null : (
          <div className="mt-8 flex items-end gap-3 overflow-x-auto pb-2 md:gap-5">
            {figures.map((member) => (
              <div key={member.id} className="w-[42vw] shrink-0 md:w-[12vw] md:min-w-[120px]">
                <div className="relative h-[42vh]">
                  <Figure member={member} className="h-full w-full" />
                </div>
                <p className="mt-2 text-center font-mono text-[0.62rem] tracking-[0.14em] uppercase">
                  {member.label}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
