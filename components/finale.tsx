import { CropMarks } from "@/components/marks";
import { MintButton } from "@/components/mint-dialog";

export function Finale() {
  return (
    <section className="relative bg-obsidian px-5 py-24 text-yellow md:px-10 md:py-32">
      <CropMarks className="text-yellow" />
      <p className="font-mono text-[0.72rem] tracking-[0.18em] uppercase text-yellow/70">09 · The window</p>
      <h2 className="mt-6 max-w-5xl font-display text-[clamp(3rem,9vw,8rem)] leading-[0.86] font-extrabold tracking-[-0.05em]">
        The window is shut.
      </h2>
      <p className="mt-6 max-w-md text-lg text-yellow/75">
        One thousand portraits. The yellow stays on. Minting starts when this line
        changes, not before.
      </p>
      <div className="mt-8">
        <MintButton className="bg-yellow text-ink hover:bg-yellow/90" />
      </div>
    </section>
  );
}
