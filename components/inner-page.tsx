import { Nav } from "@/components/nav";

export function InnerPage({
  kicker,
  title,
  lede,
  children,
}: {
  kicker: string;
  title: string;
  lede?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <Nav />
      <main className="px-5 pt-28 pb-24 md:px-10">
        <p className="font-mono text-[0.72rem] tracking-[0.18em] text-ink-soft uppercase">{kicker}</p>
        <h1 className="mt-3 max-w-4xl font-display text-[clamp(2.8rem,7vw,5.5rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">{title}</h1>
        {lede ? <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">{lede}</p> : null}
        <div className="mt-10">{children}</div>
      </main>
    </>
  );
}
