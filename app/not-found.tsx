import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-[100svh] place-items-center bg-yellow px-6 text-ink">
      <div className="max-w-lg">
        <p className="font-mono text-xs tracking-[0.18em] uppercase">404 · Off the sheet</p>
        <h1 className="mt-4 font-display text-6xl leading-[0.9] font-extrabold tracking-[-0.05em] md:text-8xl">
          Not in the room.
        </h1>
        <p className="mt-5 max-w-sm text-lg text-ink-soft">
          That page is not one of the thousand.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-12 items-center bg-ink px-6 font-medium text-yellow"
        >
          Back to FLOIKA
        </Link>
      </div>
    </main>
  );
}
