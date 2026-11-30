"use client";

import { useState } from "react";
import Image from "next/image";
import { legendaries } from "@/lib/collection";
import { SectionLabel } from "@/components/marks";
import { PieceDialog, type ViewPiece } from "@/components/piece-dialog";

const slots: ViewPiece[] = Array.from({ length: 20 }, (_, index) => ({
  id: `legendary-${String(index + 1).padStart(2, "0")}`,
  name: `Legendary · ${String(index + 1).padStart(2, "0")}`,
  rarity: "Legendary",
  number: index + 1,
  src: null,
  blurb: "One of twenty. Closer to the ten than to the crowd.",
}));

export function Legendaries() {
  const [active, setActive] = useState<ViewPiece | null>(null);
  const cards: ViewPiece[] = legendaries.length
    ? legendaries.map((piece) => ({
        id: piece.id,
        name: piece.name,
        rarity: piece.rarity,
        number: piece.number,
        src: piece.src,
        alt: piece.alt,
        blurb: piece.blurb,
      }))
    : slots;

  return (
    <section id="ring" className="px-5 py-16 md:px-10 md:py-24">
      <SectionLabel index="05">Sheet B · legendary × 20</SectionLabel>
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <h2 className="max-w-xl font-display text-[clamp(2.6rem,6vw,5.2rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
          The hot ring.
        </h2>
        <p className="max-w-sm text-ink-soft">
          Twenty portraits. Not unique, not many. Open any frame for the plate.
        </p>
      </div>
      <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
        {cards.map((piece) => (
          <li key={piece.id}>
            <button
              type="button"
              data-cursor="view"
              onClick={() => setActive(piece)}
              className="group w-full text-left"
            >
              <span className="relative block aspect-square overflow-hidden border border-ink/15 bg-paper">
                {piece.src ? (
                  <Image
                    src={piece.src}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 18vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                  />
                ) : (
                  <span className="flex h-full items-end p-3 font-display text-3xl font-bold">
                    {String(piece.number).padStart(2, "0")}
                  </span>
                )}
              </span>
              <span className="mt-2 block font-mono text-[0.65rem] tracking-[0.14em] uppercase text-ink-soft">
                Legendary · {String(piece.number).padStart(2, "0")}
              </span>
              <span className="block font-display text-base leading-tight font-semibold">{piece.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <PieceDialog piece={active} onClose={() => setActive(null)} />
    </section>
  );
}
