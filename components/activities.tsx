import { SectionLabel } from "@/components/marks";

const panels = [
  { index: "01", title: "Rooftop hangout", body: "The after-shift plate is finished, and it stays in the vault until the window." },
  { index: "02", title: "Night market studio", body: "Paint and steam, still unseen. A silhouette is all this floor gives away." },
];

export function Activities() {
  return (
    <section id="shift" className="px-4 py-16 md:px-6 md:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionLabel index="03">Two rooms</SectionLabel>
        <h2 className="max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">Where the shift goes.</h2>
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {panels.map((panel) => (
            <article key={panel.index} className="lift flex min-h-[280px] flex-col justify-end rounded-[24px] border border-[#ececec] bg-[#f7f4ea] p-6">
              <div className="mb-8 h-28 w-24 rounded-full bg-[#e6e2d6]" aria-hidden />
              <p className="text-xs font-semibold tracking-[0.16em] text-[#8a8a8a] uppercase">{panel.index} · Coming soon</p>
              <h3 className="mt-2 text-3xl font-semibold tracking-tight">{panel.title}</h3>
              <p className="mt-2 max-w-sm text-sm text-[#8a8a8a]">{panel.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
