import { Figure } from "@/components/figure";
import { SectionLabel } from "@/components/marks";
import type { CastMember } from "@/lib/slots";

export function Crew({ figures }: { figures: CastMember[] }) {
  return (
    <section id="crew" className="px-4 py-16 md:px-6 md:py-20">
      <div className="mx-auto max-w-6xl">
        <SectionLabel index="04">The crew</SectionLabel>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 className="max-w-xl text-4xl font-bold tracking-tight md:text-6xl">A first look, not the roll call.</h2>
          <p className="max-w-sm text-[#8a8a8a]">The group plates stay private until the window opens. These three are the sneak peek.</p>
        </div>
        <div className="mt-8 grid grid-cols-3 gap-3 rounded-[28px] border border-[#ececec] bg-white p-4 sm:gap-6 sm:p-8">
          {figures.map((member) => (
            <div key={member.id} className="flex h-56 items-end justify-center sm:h-80">
              <Figure member={member} className="h-full w-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
