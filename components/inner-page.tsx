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
      <main className="mx-auto max-w-6xl px-4 pt-28 pb-24 md:px-6">
        <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-[#8a8a8a] uppercase">
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden><path fill="currentColor" d="M8 0 9.2 5.4 14.6 6.6 9.2 7.8 8 13.2 6.8 7.8 1.4 6.6 6.8 5.4Z" /></svg>
          {kicker}
        </p>
        <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight text-balance md:text-6xl">{title}</h1>
        {lede ? <p className="mt-4 max-w-xl text-base text-[#8a8a8a]">{lede}</p> : null}
        <div className="rise mt-8">{children}</div>
      </main>
    </>
  );
}
