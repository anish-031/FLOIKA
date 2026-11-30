import Image from "next/image";
import { SectionLabel } from "@/components/marks";

export function Crew({ src }: { src: string | null }) {
  return (
    <section id="crew" className="px-5 py-16 md:px-10 md:py-20">
      <SectionLabel index="04">The crew</SectionLabel>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <h2 className="max-w-xl font-display text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
          Nine on the roof.
        </h2>
        <p className="max-w-sm text-ink-soft">
          A group plate. Legendary, rare, and common in the same light.
        </p>
      </div>
      <div className="relative mt-8 aspect-[16/9] overflow-hidden border border-ink/15 bg-obsidian">
        {src ? (
          <Image
            src={src}
            alt="The clan in front of a moonlit temple, Gold God at the centre"
            fill
            sizes="100vw"
            className="object-cover object-center brightness-110 saturate-125"
          />
        ) : null}
        <div className="pointer-events-none absolute inset-0 bg-[color-mix(in_srgb,var(--amber)_24%,transparent)] mix-blend-soft-light" />
      </div>
    </section>
  );
}
