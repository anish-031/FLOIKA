import Image from "next/image";

export function Community({ src }: { src: string | null }) {
  return (
    <section id="community" className="relative min-h-[70vh] overflow-hidden bg-obsidian text-yellow">
      {src ? (
        <Image
          src={src}
          alt="All eighteen FLOIKA characters gathered in a night market"
          fill
          sizes="100vw"
          className="object-cover"
        />
      ) : null}
      <div className="relative z-10 flex min-h-[70vh] flex-col justify-end px-5 py-12 md:px-10 md:py-16">
        <div className="max-w-xl bg-obsidian/80 p-5 md:p-6">
          <p className="font-mono text-[0.72rem] tracking-[0.18em] uppercase text-yellow/80">The whole floor</p>
          <h2 className="mt-3 font-display text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
            Eighteen in the market.
          </h2>
          <p className="mt-4 max-w-md text-yellow/85">
            Every figure on this page, in one night. The rest of the thousand is still in the count.
          </p>
        </div>
      </div>
    </section>
  );
}
