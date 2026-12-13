import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-black/[0.06] px-5 py-8 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-lime text-sm font-bold">F</span>
          FLOIKA
        </Link>
        <p className="text-sm text-[#8a8a8a]">FLOIKA — The collection. © 2026 FLOIKA</p>
        <nav className="flex gap-4 text-sm text-[#6d6d6d]" aria-label="Social">
          <a href="https://x.com" target="_blank" rel="noreferrer" className="hover:text-ink">X</a>
          <a href="https://discord.com" target="_blank" rel="noreferrer" className="hover:text-ink">Discord</a>
        </nav>
      </div>
    </footer>
  );
}
