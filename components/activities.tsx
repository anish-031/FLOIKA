import Image from "next/image";
import { SectionLabel } from "@/components/marks";

const panels = [
  {
    key: "rooftop" as const,
    index: "01",
    title: "Rooftop hangout",
    body: "After the shift, the crew takes the roof.",
  },
  {
    key: "market" as const,
    index: "02",
    title: "Night market studio",
    body: "Paint, steam, and the yellow still on.",
  },
];

export function Activities({
  scenes,
}: {
  scenes: { rooftop: string | null; market: string | null };
}) {
  return (
    <section id="shift" className="px-5 py-16 md:px-10 md:py-24">
      <SectionLabel index="03">Two rooms</SectionLabel>
      <h2 className="max-w-3xl font-display text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
        Where the shift goes.
      </h2>
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        {panels.map((panel) => {
          const src = scenes[panel.key];
          return (
            <article key={panel.key} className="relative min-h-[320px] overflow-hidden border border-ink/15 bg-obsidian md:min-h-[420px]">
              {src ? (
                <Image
                  src={src}
                  alt={panel.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center brightness-110 saturate-125"
                />
              ) : null}
              <div className="pointer-events-none absolute inset-0 bg-[color-mix(in_srgb,var(--amber)_20%,transparent)] mix-blend-soft-light" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-obsidian/80 to-transparent p-5 text-yellow">
                <p className="font-mono text-[0.68rem] tracking-[0.16em] uppercase">{panel.index}</p>
                <h3 className="mt-1 font-display text-3xl font-bold tracking-tight">{panel.title}</h3>
                <p className="mt-1 max-w-sm text-sm text-yellow/80">{panel.body}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
