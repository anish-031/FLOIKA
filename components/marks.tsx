export function CropMarks({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-3 text-current ${className}`}>
      <i className="absolute top-0 left-0 block h-3 w-3 border-t border-l border-current" />
      <i className="absolute top-0 right-0 block h-3 w-3 border-t border-r border-current" />
      <i className="absolute bottom-0 left-0 block h-3 w-3 border-b border-l border-current" />
      <i className="absolute right-0 bottom-0 block h-3 w-3 border-r border-b border-current" />
    </div>
  );
}

export function SectionLabel({
  index,
  children,
}: {
  index: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4 font-mono text-[0.72rem] tracking-[0.18em] uppercase">
      <span>{index}</span>
      <span className="text-right">{children}</span>
    </div>
  );
}

export function ProofStamp() {
  return (
    <svg viewBox="0 0 120 120" className="spin-slow h-24 w-24 text-ink" aria-hidden>
      <defs>
        <path id="floika-stamp" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
      </defs>
      <text fill="currentColor" style={{ fontSize: 11, letterSpacing: 2.4, fontFamily: "var(--font-plex), monospace" }}>
        <textPath href="#floika-stamp">FLOIKA · PROOF · MINT COMING SOON · </textPath>
      </text>
      <circle cx="60" cy="60" r="4" fill="#ff3b1f" />
    </svg>
  );
}
