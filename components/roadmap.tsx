"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { roadmap } from "@/lib/content";
import { SectionLabel } from "@/components/marks";

gsap.registerPlugin(ScrollTrigger);

export function Roadmap() {
  const root = useRef<HTMLElement>(null);
  const line = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = root.current;
    const bar = line.current;
    if (!section || !bar) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        bar,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 65%",
            end: "bottom 70%",
            scrub: true,
          },
        },
      );
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(bar, { scaleY: 1 });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="roadmap" ref={root} className="px-5 py-20 md:px-10 md:py-28">
      <SectionLabel index="06">Roadmap</SectionLabel>
      <h2 className="max-w-3xl font-display text-[clamp(2.6rem,6vw,5.2rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
        How the room opens.
      </h2>
      <ol className="relative mt-12 max-w-3xl">
        <div className="absolute top-0 bottom-0 left-0 w-px bg-ink/15" aria-hidden>
          <div ref={line} className="h-full origin-top bg-magma motion-safe:scale-y-0" />
        </div>
        {roadmap.map((step) => (
          <li key={step.index} className="relative py-6 pl-8">
            <span className="absolute top-8 left-[-5px] h-2.5 w-2.5 bg-yellow ring-2 ring-ink" aria-hidden />
            <p className="font-mono text-[0.72rem] tracking-[0.18em] text-magma">{step.index}</p>
            <h3 className="mt-1 font-display text-3xl font-bold tracking-tight md:text-4xl">{step.title}</h3>
            <p className="mt-2 max-w-xl text-ink-soft">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
