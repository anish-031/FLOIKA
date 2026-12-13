"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { supply, tiers } from "@/lib/collection";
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
    <section id="count" ref={root} className="px-4 py-20 md:px-6 md:py-28">
      <div className="mx-auto max-w-6xl">
      <SectionLabel index="05">
        <span className="text-[#8a8a8a]">The count · {supply.toLocaleString("en-US")}</span>
      </SectionLabel>
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="text-4xl font-bold tracking-tight md:text-6xl">The edition, by number.</h2>
          <p className="mt-5 max-w-sm text-[#8a8a8a]">Ten unique. Twenty legendary. Eighty rare. Two hundred uncommon. 1,356 common. The bars are share of 1,666, not a price.</p>
        </div>
        <ol className="lg:col-span-8">
          {tiers.map((tier) => (
            <li key={tier.id} className="border-t border-black/10 py-5">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-2xl font-semibold md:text-3xl">{tier.name}</h3>
                <p className="font-mono text-sm tracking-[0.14em]">{tier.count.toLocaleString("en-US")}</p>
              </div>
              <div className="mt-3 h-1.5 rounded-full bg-[#ececec]">
                <div
                  data-bar
                  className="h-full origin-left rounded-full bg-lime motion-safe:scale-x-0"
                  style={{ width: `${(tier.count / supply) * 100}%` }}
                />
              </div>
              <p className="mt-3 text-sm text-[#8a8a8a]">{tier.note}</p>
            </li>
          ))}
        </ol>
      </div>
      </div>
    </section>
  );
}
