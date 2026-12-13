"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import type { CastMember } from "@/lib/slots";
import { MintButton } from "@/components/mint-dialog";
import { Figure } from "@/components/figure";

export function Hero({
  scene,
  figures,
}: {
  scene: string | null;
  figures: CastMember[];
}) {
  const stage = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (reduce || !fine) return;
    const layers = Array.from(node.querySelectorAll<HTMLElement>("[data-depth]"));
    const onMove = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      layers.forEach((layer) => {
        const depth = Number(layer.dataset.depth || 0);
        layer.style.transform = `translate3d(${x * depth}px, ${y * depth * 0.45}px, 0)`;
      });
    };
    node.addEventListener("pointermove", onMove);
    return () => node.removeEventListener("pointermove", onMove);
  }, [scene]);

  return (
    <section id="top" ref={stage} className="px-4 pt-28 pb-6 md:px-6">
      <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="rise">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-[#8a8a8a] uppercase">The collection</p>
          <h1 className="mt-3 max-w-xl text-5xl font-bold tracking-tight md:text-7xl">A thousand portraits. One club.</h1>
          <p className="mt-4 max-w-md text-[#8a8a8a] md:text-lg">Characters on a clean field. Two legendaries, six rares, six commons — caught working, waiting, and moving.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="/wl" className="inline-flex h-11 items-center rounded-full bg-lime px-5 text-sm font-medium">Quests</a>
            <a href="#cast" className="inline-flex h-11 items-center rounded-full border border-black/10 bg-white px-5 text-sm font-medium">See the cast</a>
            <MintButton />
          </div>
        </div>
        <div className="relative flex h-[420px] items-end justify-center overflow-hidden rounded-[28px] bg-[#f3f6ea] md:h-[520px]">
          {scene ? <Image src={scene} alt="" fill priority className="object-cover opacity-25" sizes="50vw" /> : null}
          <div className="relative z-10 flex h-full w-full items-end justify-center gap-1 px-3">
            {figures.map((member, index) => (
              <div key={member.id} data-depth={index === 1 ? 12 : 22} className={`relative h-[92%] ${index === 1 ? "z-10 w-[38%]" : "w-[28%]"}`}>
                <Figure member={member} priority={index === 1} className="h-full w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
