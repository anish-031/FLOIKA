"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import type { CastMember } from "@/lib/slots";
import { CropMarks, ProofStamp } from "@/components/marks";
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
    <section id="top" ref={stage} className="relative flex h-[100svh] flex-col overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        {scene ? (
          <div data-depth="12" className="absolute -inset-[4%]">
            <Image
              src={scene}
              alt="FLOIKA city at golden hour, an empty plaza under a bright sky"
              fill
              priority
              className="object-cover object-center"
              sizes="100vw"
            />
          </div>
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_18%,#fff4a8,transparent_55%),linear-gradient(#ffe500,#f3c400)]" />
        )}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-yellow/40 to-transparent" />
      </div>
      <CropMarks />
      <div className="relative z-20 flex min-h-0 flex-1 flex-col px-5 pt-20 md:px-10 md:pt-24">
        <div className="flex items-start justify-between gap-6 font-mono text-[0.72rem] tracking-[0.18em] uppercase">
          <p>Collection 001</p>
          <p className="hidden sm:block">1,000 portraits</p>
        </div>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl bg-paper/92 p-4 text-ink shadow-[0_12px_40px_rgba(15,44,51,0.18)] md:p-5">
            <h1 className="font-display text-[clamp(2.7rem,11vw,7.2rem)] leading-[0.8] font-extrabold tracking-[-0.065em]">
              FLOIKA
            </h1>
            <p className="mt-3 max-w-md text-sm leading-snug md:mt-4 md:text-lg">
              A yellow room with a shift already in it. Two legendaries, six rares,
              six commons — caught working, waiting, and moving.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <MintButton />
              <a href="#cast" className="inline-flex h-12 items-center border border-ink/25 bg-yellow/80 px-5 text-sm font-medium">
                See the cast
              </a>
            </div>
          </div>
          <div className="hidden md:block">
            <ProofStamp />
          </div>
        </div>
        <div className="mt-auto flex min-h-0 w-full flex-1 items-end justify-center gap-[2vw] pb-2">
          {figures.map((member, index) => (
            <div
              key={member.id}
              data-depth={index === 1 ? 18 : 34}
              className={`relative h-full min-h-0 ${index === 1 ? "z-10 w-[36%] max-w-[340px]" : "w-[28%] max-w-[240px]"}`}
            >
              <Figure member={member} priority={index === 1} className="h-full w-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
