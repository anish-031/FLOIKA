"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { CastMember } from "@/lib/slots";
import { Figure } from "@/components/figure";
import { SectionLabel } from "@/components/marks";

gsap.registerPlugin(ScrollTrigger);

export function Lore({ scene, figure }: { scene: string | null; figure: CastMember }) {
  const plate = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = plate.current;
    if (!node || scene) return;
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
  }, [scene]);

  return (
    <section id="lore" className="relative overflow-hidden px-5 py-20 md:px-10 md:py-32">
      {scene ? <Image src={scene} alt="" fill className="object-cover" sizes="100vw" /> : null}
      <div className={`relative grid items-end gap-10 lg:grid-cols-12 ${scene ? "min-h-[70vh] bg-yellow/80 p-6 md:p-10" : ""}`}>
        <div className="lg:col-span-6">
          <SectionLabel index="04">Lore</SectionLabel>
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
              Two legendaries lead the floor. Six rares take the heavier tasks. Ten
              commons keep the room moving. Uncommons, the rest of each tier, and the
              ten 1/1s are in the count. They are not on this floor.
            </p>
          </div>
        </div>
        {scene ? null : (
          <div ref={plate} className="relative h-[62vh] lg:col-span-5 lg:col-start-8">
            <Figure member={figure} className="h-full w-full" />
            <p className="mt-3 font-mono text-[0.72rem] tracking-[0.16em] uppercase">
              {figure.label} · full figure
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
