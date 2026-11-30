import { seats } from "@/lib/content";
import { SectionLabel } from "@/components/marks";

export function Team() {
  return (
    <section id="team" className="px-5 py-16 md:px-10 md:py-24">
      <SectionLabel index="07">Team · seats open</SectionLabel>
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <h2 className="max-w-xl font-display text-[clamp(2.6rem,6vw,5rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
          Names with the window.
        </h2>
        <p className="max-w-sm text-ink-soft">
          Four seats. No stand-in portraits and no borrowed faces. The roles are real;
          the people are published when the mint date is.
        </p>
      </div>
      <ul className="mt-10 grid border-t border-ink/20 sm:grid-cols-2">
        {seats.map((seat) => (
          <li key={seat.index} className="border-b border-ink/20 py-8 sm:px-8 sm:odd:border-r sm:odd:pl-0">
            <p className="font-mono text-[0.72rem] tracking-[0.18em] text-magma">{seat.index}</p>
            <h3 className="mt-3 font-display text-4xl font-bold tracking-tight">{seat.role}</h3>
            <p className="mt-2 text-ink-soft">{seat.note}</p>
            <p className="mt-6 font-mono text-[0.68rem] tracking-[0.16em] uppercase">Seat open</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
