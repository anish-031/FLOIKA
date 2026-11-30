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
    if (reduce || !fine || scene) return;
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
      <div className="absolute inset-0">
        {scene ? (
          <Image src={scene} alt="" fill priority className="object-cover" sizes="100vw" />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_18%,#fff4a8,transparent_55%),linear-gradient(#ffe500,#f3c400)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-yellow/55 via-transparent to-yellow/80" />
      </div>
      <CropMarks />
      <div className="relative z-20 flex min-h-0 flex-1 flex-col px-5 pt-20 md:px-10 md:pt-24">
        <div className="flex items-start justify-between gap-6 font-mono text-[0.72rem] tracking-[0.18em] uppercase">
          <p>Collection 001</p>
          <p className="hidden sm:block">1,000 portraits</p>
        </div>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="font-display text-[clamp(3.4rem,8vw,7.2rem)] leading-[0.8] font-extrabold tracking-[-0.065em]">
              FLOIKA
            </h1>
            <p className="mt-4 max-w-md text-base leading-snug md:text-lg">
              A yellow room with a shift already in it. Two legendaries, six rares,
              ten commons — caught working, waiting, and moving.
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
        {scene ? <div className="min-h-0 flex-1" /> : (
          <div className="mt-2 flex min-h-0 flex-1 items-end justify-center gap-[3vw] pb-3">
            {figures.map((member, index) => (
              <div
                key={member.id}
                data-depth={index === 1 ? 14 : 26}
                className={`relative h-full max-h-[52vh] ${index === 1 ? "z-10 w-[30%] max-w-[280px]" : "w-[24%] max-w-[210px]"}`}
              >
                <Figure member={member} priority={index === 1} className="h-full w-full" />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
