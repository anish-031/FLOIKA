import { KeyPoster } from "@/components/key-poster";

export function Community({ src, mobile }: { src: string | null; mobile: string | null }) {
  return (
    <section id="community" className="relative min-h-[78vh] overflow-hidden bg-obsidian text-yellow md:min-h-[70vh]">
      {src ? (
        <KeyPoster
          src={src}
          mobileSrc={mobile}
          alt="FLOIKA clan poster with Gold God centred"
          fill
        />
      ) : null}
      <div className="relative z-10 flex min-h-[78vh] flex-col justify-end px-5 pt-24 pb-8 md:min-h-[70vh] md:px-10 md:pb-10">
        <div className="max-w-md bg-obsidian/75 p-5">
          <p className="font-mono text-[0.72rem] tracking-[0.18em] uppercase text-yellow/80">The clan</p>
          <h2 className="mt-3 font-display text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
            Fourteen in the frame.
          </h2>
          <p className="mt-4 max-w-md text-yellow/85">
            Gold God holds the centre. The rest of the thousand is still in the count.
          </p>
        </div>
      </div>
    </section>
  );
}
