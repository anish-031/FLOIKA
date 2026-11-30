"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SectionLabel } from "@/components/marks";

gsap.registerPlugin(ScrollTrigger);

export function Lore({ scene }: { scene: string | null }) {
  const plate = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = plate.current;
    if (!node) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        node,
        { y: 36 },
        {
          y: -36,
          ease: "none",
          scrollTrigger: {
            trigger: node,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="lore" className="relative overflow-hidden px-5 py-20 md:px-10 md:py-32">
      <div className="relative grid items-end gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <SectionLabel index="06">Lore</SectionLabel>
          <h2 className="font-display text-[clamp(2.6rem,6vw,5.2rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
            The shift is the story.
          </h2>
          <div className="mt-6 max-w-md space-y-4 text-lg leading-relaxed text-ink-soft">
            <p>
              FLOIKA is one thousand portraits in a room that stays yellow. This page
              does not hang the squares. It follows a shift: figures at work, after
              the bell, and in motion.
            </p>
            <p>
              Gold God and Forest Warden meet in the open. Six rares and six commons
              keep the rest of the shift. The ten 1/1s stay in the count, off this floor.
            </p>
          </div>
        </div>
        <div ref={plate} className="relative aspect-[16/10] overflow-hidden border border-ink/15 bg-obsidian lg:col-span-6 lg:aspect-auto lg:min-h-[520px]">
          {scene ? (
            <Image
              src={scene}
              alt="Gold God and Forest Warden facing each other"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center"
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}
