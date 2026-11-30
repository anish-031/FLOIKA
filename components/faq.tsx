import { faqs } from "@/lib/content";
import { SectionLabel } from "@/components/marks";

export function Faq() {
  return (
    <section id="faq" className="px-5 py-16 md:px-10 md:py-24">
      <SectionLabel index="08">FAQ</SectionLabel>
      <h2 className="font-display text-[clamp(2.6rem,6vw,5rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
        Before you ask the room.
      </h2>
      <div className="mt-10 max-w-3xl border-t border-ink/20">
        {faqs.map((item) => (
          <details key={item.q} className="group border-b border-ink/20 py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-2xl font-semibold tracking-tight md:text-3xl [&::-webkit-details-marker]:hidden">
              {item.q}
              <span className="grid h-8 w-8 shrink-0 place-items-center border border-ink/20 font-mono text-lg transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none">
                +
              </span>
            </summary>
            <p className="max-w-2xl pt-4 pr-10 text-base leading-relaxed text-ink-soft">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
