"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { oneOfOnes } from "@/lib/collection";
import { SectionLabel } from "@/components/marks";
import { PieceDialog, type ViewPiece } from "@/components/piece-dialog";

gsap.registerPlugin(ScrollTrigger);

const slots: ViewPiece[] = Array.from({ length: 10 }, (_, index) => ({
  id: `one-${String(index + 1).padStart(2, "0")}`,
  name: index === 0 ? "Obsidian Magma" : `1/1 · ${String(index + 1).padStart(2, "0")}`,
  rarity: "1/1",
  number: index + 1,
  src: null,
  blurb:
    index === 0
      ? "The first named of the ten. Black glass with the heat still in it."
      : "A 1/1 portrait in the yellow room. No edition.",
}));

export function TheTen() {
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<ViewPiece | null>(null);
  const cards: ViewPiece[] = oneOfOnes.length
    ? oneOfOnes.map((piece) => ({
        id: piece.id,
        name: piece.name,
        rarity: piece.rarity,
        number: piece.number,
        src: piece.src,
        alt: piece.alt,
        blurb: piece.blurb,
        width: piece.width,
        height: piece.height,
      }))
    : slots;

  useEffect(() => {
    const pinNode = pin.current;
    const trackNode = track.current;
    if (!pinNode || !trackNode) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const tween = gsap.to(trackNode, {
        x: () => -(trackNode.scrollWidth - window.innerWidth),
        ease: "none",
        scrollTrigger: {
          trigger: pinNode,
          start: "top top",
          end: () => `+=${Math.max(trackNode.scrollWidth - window.innerWidth, 1)}`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
      return () => tween.scrollTrigger?.kill();
    });
    return () => mm.revert();
  }, [cards.length]);

  return (
    <section id="ten" className="py-16 md:py-24">
      <div className="px-5 md:px-10">
        <SectionLabel index="04">Sheet A · the ten</SectionLabel>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 className="max-w-xl font-display text-[clamp(2.6rem,6vw,5.2rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
            Ten, and no copies.
          </h2>
          <p className="max-w-sm text-ink-soft">
            Drag is the scroll. Each card is a single portrait. Obsidian Magma keeps
            the first name on the sheet.
          </p>
        </div>
      </div>
      <div
        ref={pin}
        className="mt-8 w-full min-w-0 max-w-full snap-x snap-mandatory overflow-x-auto min-[900px]:mt-0 min-[900px]:flex min-[900px]:h-[100svh] min-[900px]:snap-none min-[900px]:items-center min-[900px]:overflow-hidden"
        data-lenis-prevent-touch
      >
        <div ref={track} className="flex w-max gap-4 px-5 py-4 md:px-10">
          {cards.map((piece) => (
            <button
              key={piece.id}
              type="button"
              data-cursor="view"
              onClick={() => setActive(piece)}
              className="group relative h-[70vw] w-[78vw] max-h-[520px] shrink-0 snap-center overflow-hidden border border-ink/15 bg-paper text-left text-ink sm:h-[62vw] min-[900px]:h-[72vh] min-[900px]:w-[46vw] min-[900px]:max-h-none min-[900px]:snap-align-none"
            >
              {piece.src ? (
                <Image
                  src={piece.src}
                  alt=""
                  fill
                  sizes="(max-width: 900px) 78vw, 46vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              ) : (
                <span className="flex h-full flex-col justify-between p-5">
                  <span className="font-mono text-xs tracking-[0.16em]">
                    1/1 · {String(piece.number).padStart(2, "0")}
                  </span>
                  <span className="font-display text-6xl font-extrabold tracking-tight">
                    {String(piece.number).padStart(2, "0")}
                  </span>
                </span>
              )}
              <span className="absolute bottom-4 left-4 bg-yellow px-3 py-2 text-ink">
                <span className="block font-mono text-[0.65rem] tracking-[0.16em] uppercase">
                  1/1 · {String(piece.number).padStart(2, "0")}
                </span>
                <span className="block font-display text-2xl leading-none font-bold">{piece.name}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <PieceDialog piece={active} onClose={() => setActive(null)} />
    </section>
  );
}
