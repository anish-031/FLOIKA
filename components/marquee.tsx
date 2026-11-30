import { marqueeItems } from "@/lib/content";

export function Marquee() {
  const loop = [...marqueeItems, ...marqueeItems];
  return (
    <section className="relative overflow-hidden border-y border-yellow/20 bg-obsidian text-yellow" aria-hidden>
      <div className="marquee-track flex w-max items-center py-4">
        {loop.map((item, index) => (
          <span key={`${item}-${index}`} className="flex items-center">
            <span className="px-6 font-mono text-[0.72rem] tracking-[0.2em]">{item}</span>
            <span className="text-magma">●</span>
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-obsidian to-transparent md:w-24" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-obsidian to-transparent md:w-24" />
    </section>
  );
}
