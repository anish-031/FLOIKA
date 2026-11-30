"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { tiers } from "@/lib/collection";
import { SectionLabel } from "@/components/marks";

gsap.registerPlugin(ScrollTrigger);

export function Supply() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const bars = node.querySelectorAll<HTMLElement>("[data-bar]");
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        bars,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.1,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: {
            trigger: node,
            start: "top 75%",
            once: true,
          },
        },
      );
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(bars, { scaleX: 1 });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="count" ref={root} className="bg-obsidian px-5 py-20 text-yellow md:px-10 md:py-28">
      <SectionLabel index="03">
        <span className="text-yellow/70">The count · 1,000</span>
      </SectionLabel>
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="font-display text-[clamp(2.6rem,6vw,5rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
            Heat, by number.
          </h2>
          <p className="mt-5 max-w-sm text-yellow/75">
            Ten unique. Twenty legendary. The other 970 hold the yellow in place.
            Bars are share of the thousand, not a price.
          </p>
        </div>
        <ol className="lg:col-span-8">
          {tiers.map((tier) => (
            <li key={tier.id} className="border-t border-yellow/20 py-5">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-2xl font-bold md:text-3xl">{tier.name}</h3>
                <p className="font-mono text-sm tracking-[0.14em]">{tier.count.toLocaleString("en-US")}</p>
              </div>
              <div className="mt-3 h-[3px] bg-yellow/15">
                <div
                  data-bar
                  className="h-full origin-left bg-magma motion-safe:scale-x-0"
                  style={{ width: `${(tier.count / 1000) * 100}%` }}
                />
              </div>
              <p className="mt-3 text-sm text-yellow/70">{tier.note}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
