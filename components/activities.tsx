import Image from "next/image";
import type { CastMember } from "@/lib/slots";
import { Figure } from "@/components/figure";
import { SectionLabel } from "@/components/marks";

const panels = [
  {
    id: "work" as const,
    index: "01",
    title: "On the floor",
    body: "Hauling, stacking, keeping the yellow even.",
  },
  {
    id: "hangout" as const,
    index: "02",
    title: "After the bell",
    body: "The shift thins out. Someone sits. Someone talks.",
  },
  {
    id: "action" as const,
    index: "03",
    title: "In motion",
    body: "A reach, a stride, the room not quite still.",
  },
];

export function Activities({
  scenes,
  groups,
}: {
  scenes: { work: string | null; hangout: string | null; action: string | null };
  groups: Record<"work" | "hangout" | "action", CastMember[]>;
}) {
  return (
    <section id="shift" className="px-5 py-16 md:px-10 md:py-24">
      <SectionLabel index="03">Three plates</SectionLabel>
      <h2 className="max-w-3xl font-display text-[clamp(2.4rem,5vw,4.8rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
        What the room is doing.
      </h2>
      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        {panels.map((panel) => {
          const scene = scenes[panel.id];
          const figures = groups[panel.id];
          return (
            <article key={panel.id} className="relative min-h-[420px] overflow-hidden border border-ink/15 bg-[#fff1a3]">
              {scene ? (
                <Image src={scene} alt="" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 33vw" />
              ) : (
                <>
                  <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/10 to-transparent" />
                  <div className="absolute inset-x-6 bottom-[18%] h-px bg-ink/20" />
                  <div className="absolute inset-x-0 bottom-6 flex items-end justify-center gap-2 px-4">
                    {figures.map((member, index) => (
                      <div key={member.id} className={`relative ${index === 0 ? "h-64 w-[42%]" : "h-52 w-[34%]"}`}>
                        <Figure member={member} className="h-full w-full" />
                      </div>
                    ))}
                  </div>
                </>
              )}
              <div className={`relative z-10 max-w-[16rem] p-5 ${scene ? "bg-yellow/85" : ""}`}>
                <p className="font-mono text-[0.68rem] tracking-[0.16em] uppercase">{panel.index}</p>
                <h3 className="mt-2 font-display text-3xl font-bold tracking-tight">{panel.title}</h3>
                <p className="mt-2 text-sm text-ink-soft">{panel.body}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
