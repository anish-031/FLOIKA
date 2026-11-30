import { SectionLabel } from "@/components/marks";

export function RaidsBand() {
  return (
    <section id="raids" className="px-5 py-16 md:px-10 md:py-24">
      <SectionLabel index="09">Raids</SectionLabel>
      <div className="grid items-end gap-8 lg:grid-cols-[1.3fr_0.7fr]">
        <div>
          <h2 className="max-w-3xl font-display text-[clamp(2.6rem,6vw,5rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
            Show up on the post. The room keeps the score.
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft">
            Like, reply, repost, quote, or follow. Verify runs on the server with your linked X account. Points land on a leaderboard. No wallet signature is required for a raid.
          </p>
        </div>
        <a href="/raids" className="inline-flex h-14 items-center justify-center bg-ink px-8 font-mono text-sm tracking-[0.16em] text-yellow uppercase hover:bg-ink/90">
          Open the board
        </a>
      </div>
    </section>
  );
}
