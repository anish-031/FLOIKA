import type { CastMember } from "@/lib/slots";
import { Figure } from "@/components/figure";

export function Filmstrip({ cast }: { cast: CastMember[] }) {
  const loop = [...cast, ...cast];
  return (
    <section className="overflow-hidden border-y border-black/[0.06] bg-[#f3f6ea] py-6" aria-hidden>
      <div className="marquee-track flex w-max items-end gap-6 px-4">
        {loop.map((member, index) => (
          <div key={`${member.id}-${index}`} className="relative h-40 w-24 shrink-0">
            <Figure member={member} className="h-full w-full" />
          </div>
        ))}
      </div>
    </section>
  );
}
