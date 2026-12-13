import { Figure } from "@/components/figure";
import { SectionLabel } from "@/components/marks";
import type { CastMember } from "@/lib/slots";

export function Lineup({ figures }: { figures: CastMember[] }) {
  return (
    <section id="lineup" className="px-4 py-16 md:px-6 md:py-20">
      <div className="mx-auto max-w-6xl">
        <SectionLabel index="02">First look</SectionLabel>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 className="max-w-xl text-4xl font-bold tracking-tight md:text-6xl">Three plates. The rest stays vaulted.</h2>
          <p className="max-w-sm text-[#8a8a8a]">Gold God, Forest Warden, and Fox Ears are the public look. Every other plate is still unreleased.</p>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {figures.map((member) => (
            <li key={member.id} className="lift flex h-80 items-end justify-center rounded-[24px] border border-[#ececec] bg-[#f3f6ea] p-4">
              <Figure member={member} className="h-full w-full" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
