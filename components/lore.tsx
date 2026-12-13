"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SectionLabel } from "@/components/marks";

gsap.registerPlugin(ScrollTrigger);

export function Lore() {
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
    <section id="lore" className="px-4 py-20 md:px-6 md:py-28">
      <div className="mx-auto grid max-w-6xl items-end gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <SectionLabel index="06">Lore</SectionLabel>
          <h2 className="text-4xl font-bold tracking-tight md:text-6xl">The shift is the story.</h2>
          <div className="mt-6 max-w-md space-y-4 text-lg leading-relaxed text-[#8a8a8a]">
            <p>FLOIKA is one thousand portraits. This page does not hang them all. It shows three, and keeps the rest of the shift in the vault.</p>
            <p>Gold God, Forest Warden, and Fox Ears are the public look. The ten 1/1s stay off this floor.</p>
          </div>
        </div>
        <div ref={plate} className="flex aspect-[16/10] items-end justify-center gap-4 rounded-[28px] border border-[#ececec] bg-[#f3f6ea] p-6 lg:col-span-6 lg:min-h-[420px]">
          <span className="h-40 w-16 rounded-full bg-[#ddd8c8] sm:h-64" aria-hidden />
          <span className="h-52 w-20 rounded-full bg-[#e7e2d4] sm:h-80" aria-hidden />
          <span className="h-40 w-16 rounded-full bg-[#ddd8c8] sm:h-64" aria-hidden />
        </div>
      </div>
    </section>
  );
}
