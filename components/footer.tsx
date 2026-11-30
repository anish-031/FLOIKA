export function Footer() {
  return (
    <footer className="overflow-hidden bg-obsidian px-5 pt-10 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-yellow md:px-10">
      <div className="flex flex-col gap-8 border-t border-yellow/20 pt-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[0.72rem] tracking-[0.18em] uppercase text-yellow/60">
            FLOIKA · Collection 001
          </p>
          <p className="mt-3 max-w-sm text-sm text-yellow/75">
            A 1,000-piece portrait collection. This floor shows a shift of two
            legendaries, six rares, and six commons.
          </p>
        </div>
        <nav className="flex flex-wrap gap-6 font-mono text-xs tracking-[0.16em] uppercase" aria-label="Social">
          <a href="/raids" className="hover:text-magma">Raids</a>
          <a href="/signin" className="hover:text-magma">Sign in</a>
          <a href="https://x.com" target="_blank" rel="noreferrer" className="hover:text-magma">
            X
            <span className="sr-only"> (placeholder)</span>
          </a>
          <a href="https://discord.com" target="_blank" rel="noreferrer" className="hover:text-magma">
            Discord
            <span className="sr-only"> (placeholder)</span>
          </a>
        </nav>
      </div>
      <p className="mt-10 max-w-full font-display text-[clamp(3rem,14vw,11rem)] leading-none font-extrabold tracking-[-0.05em] text-yellow">
        FLOIKA
      </p>
    </footer>
  );
}
