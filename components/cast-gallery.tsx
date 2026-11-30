"use client";

import { useMemo, useState } from "react";
import type { CastMember, ShownRarity } from "@/lib/slots";
import { Figure } from "@/components/figure";
import { SectionLabel } from "@/components/marks";
import { PieceDialog, type ViewPiece } from "@/components/piece-dialog";

const filters = ["All", "Legendary", "Rare", "Common"] as const;

export function CastGallery({ cast }: { cast: CastMember[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [active, setActive] = useState<ViewPiece | null>(null);
  const shown = useMemo(
    () => (filter === "All" ? cast : cast.filter((member) => member.rarity === filter)),
    [cast, filter],
  );

  return (
    <section id="cast" className="px-5 py-16 md:px-10 md:py-24">
      <SectionLabel index="05">The cast on the floor</SectionLabel>
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <h2 className="max-w-xl font-display text-[clamp(2.4rem,5vw,4.8rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
          Fourteen plates. Not the thousand.
        </h2>
        <p className="max-w-sm text-ink-soft">
          Two legendary, six rare, six common. The ten 1/1s are in the count and off this floor.
        </p>
      </div>
      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Rarity">
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={filter === item}
            onClick={() => setFilter(item)}
            className={`h-10 border px-4 font-mono text-[0.72rem] tracking-[0.14em] uppercase ${filter === item ? "border-ink bg-ink text-yellow" : "border-ink/20 bg-transparent"}`}
          >
            {item}
          </button>
        ))}
      </div>
      <ul key={filter} className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
        {shown.map((member, index) => (
          <li
            key={member.id}
            className="rise"
            style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
          >
            <button
              type="button"
              onClick={() =>
                setActive({
                  id: member.id,
                  name: member.label,
                  rarity: member.rarity,
                  number: member.number,
                  src: member.src,
                  alt: `${member.label}, full-body plate`,
                  blurb: `${member.label} — ${member.activity.toLowerCase()}. ${plateCopy(member.rarity)}`,
                })
              }
              className="group w-full text-left"
            >
              <span className="relative block h-72 transition-transform duration-300 ease-out group-hover:-translate-y-2 motion-reduce:transition-none sm:h-80">
                <Figure member={member} className="h-full w-full" />
              </span>
              <span className="mt-2 block font-mono text-[0.65rem] tracking-[0.14em] uppercase text-ink-soft">
                {member.rarity} · {member.activity}
              </span>
              <span className="font-display text-lg leading-tight font-semibold">{member.label}</span>
            </button>
          </li>
        ))}
      </ul>
      <PieceDialog piece={active} onClose={() => setActive(null)} />
    </section>
  );
}

function plateCopy(rarity: ShownRarity) {
  if (rarity === "Legendary") return "One of two legendary plates on the floor. Full figure, not a square crop.";
  if (rarity === "Rare") return "One of six rare plates in this shift. The wider rare count is eighty.";
  return "One of six commons in this clan frame. Six hundred and ninety keep the room standing.";
}
