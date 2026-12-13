import { supply } from "@/lib/collection";
import { SectionLabel } from "@/components/marks";

export function Supply() {
  return (
    <section id="count" className="px-4 py-20 md:px-6 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionLabel index="05">The count</SectionLabel>
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-5xl font-bold tracking-tight md:text-7xl">{supply.toLocaleString("en-US")} pieces.</h2>
            <p className="mt-5 max-w-md text-[#8a8a8a] md:text-lg">One collection. The mint window is closed. This page is not a price list.</p>
          </div>
          <div className="lg:col-span-5">
            <div className="h-2 rounded-full bg-lime" />
            <p className="mt-3 font-mono text-xs tracking-[0.16em] text-[#8a8a8a] uppercase">The full edition</p>
          </div>
        </div>
      </div>
    </section>
  );
}
