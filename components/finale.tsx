import { CropMarks } from "@/components/marks";
import { MintButton } from "@/components/mint-dialog";

export function Finale({ sky }: { sky: string | null }) {
  return (
    <section className="relative min-h-[72vh] overflow-hidden bg-obsidian text-yellow">
      {sky ? (
        <img
          src={sky}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-[center_35%]"
        />
      ) : null}
      <div className="relative z-10 flex min-h-[72vh] flex-col justify-end px-5 py-12 md:px-10 md:py-16">
        <div className="max-w-xl bg-paper/92 p-6 text-ink md:p-8">
          <CropMarks />
          <p className="font-mono text-[0.72rem] tracking-[0.18em] uppercase text-teal">09 · The window</p>
          <h2 className="mt-4 max-w-xl font-display text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.86] font-extrabold tracking-[-0.05em]">
            The window is shut.
          </h2>
          <p className="mt-4 max-w-md text-lg text-ink-soft">
            One thousand portraits. The sun is up. Minting starts when this line changes, not before.
          </p>
          <div className="mt-6">
            <MintButton />
          </div>
        </div>
      </div>
    </section>
  );
}
