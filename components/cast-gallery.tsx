"use client";

import { useState } from "react";
import type { Plate } from "@/lib/slots";
import { Figure } from "@/components/figure";
import { SectionLabel } from "@/components/marks";
import { PieceDialog, type ViewPiece } from "@/components/piece-dialog";

export function CastGallery({ cast }: { cast: Plate[] }) {
  const [active, setActive] = useState<ViewPiece | null>(null);

  return (
    <section id="cast" className="px-5 py-16 md:px-10 md:py-24">
      <SectionLabel index="05">The cast on the floor</SectionLabel>
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <h2 className="max-w-xl text-4xl font-bold tracking-tight md:text-6xl">Three plates. Not 1,666.</h2>
        <p className="max-w-sm text-[#8a8a8a]">Gold God, Forest Warden, and Fox Ears are on the floor. The other plates stay in the vault until the window opens.</p>
      </div>
      <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
        {cast.map((member, index) => (
          <li
            key={member.id}
            className="rise"
            style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
          >
            <button
              type="button"
              onClick={() => {
                if (!member.src) return;
                setActive({
                  id: member.id,
                  name: member.label,
                  rarity: "1,666 pieces",
                  number: 1666,
                  src: member.src,
                  alt: `${member.label}, full-body plate`,
                  blurb: `${member.label}. A public plate from the 1,666.`,
                });
              }}
              className="group w-full text-left"
            >
              <span className="relative block h-72 transition-transform duration-300 ease-out group-hover:-translate-y-2 motion-reduce:transition-none sm:h-80">
                <Figure member={member} className="h-full w-full" />
              </span>
              <span className="mt-2 block font-mono text-[0.65rem] tracking-[0.14em] uppercase text-ink-soft">
                {member.label === "Coming soon" ? "Vault" : "Public plate"}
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
