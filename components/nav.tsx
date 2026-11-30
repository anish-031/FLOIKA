"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { navLinks } from "@/lib/content";
import { getLenis } from "@/lib/lenis-store";
import { AccountChip } from "@/components/account-chip";
import { MintButton } from "@/components/mint-dialog";
import { WalletButton } from "@/components/wallet-button";

export function Nav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    getLenis()?.stop();
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = previous;
      getLenis()?.start();
    };
  }, [open]);

  return (
    <>
      <header
        className="fixed top-0 right-0 left-0 z-[60] bg-yellow/85 pt-[env(safe-area-inset-top)] backdrop-blur-md"
      >
        <div className="flex h-16 items-center justify-between gap-4 px-5 md:h-[4.5rem] md:px-10">
          <Link href="/#top" className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight">
            <span className="inline-block h-2.5 w-2.5 bg-magma" aria-hidden />
            FLOIKA
          </Link>
          <nav className="hidden items-center gap-4 xl:flex" aria-label="Sections">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="font-mono text-[0.72rem] tracking-[0.16em] uppercase"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <div className="hidden md:block">
              <WalletButton />
            </div>
            <div className="hidden sm:block">
              <AccountChip />
            </div>
            <div className="hidden sm:block">
              <MintButton />
            </div>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center border border-ink/20 xl:hidden"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen((value) => !value)}
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              <span aria-hidden className="flex w-5 flex-col gap-1.5">
                <i className={`block h-px bg-ink transition ${open ? "translate-y-[3.5px] rotate-45" : ""}`} />
                <i className={`block h-px bg-ink transition ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
              </span>
            </button>
          </div>
        </div>
      </header>
      <div
        id="site-menu"
        className={`fixed inset-0 z-[58] overflow-y-auto overscroll-contain bg-yellow px-6 pt-24 pb-28 transition-transform duration-500 ease-[cubic-bezier(0.77,0,0.18,1)] motion-reduce:transition-none xl:hidden ${open ? "translate-y-0" : "pointer-events-none -translate-y-full"}`}
        aria-hidden={!open}
        inert={!open}
      >
        <nav className="flex flex-col" aria-label="Mobile">
          {navLinks.map((link, index) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="border-b border-ink/15 py-2.5 font-display text-3xl font-bold tracking-tight"
              style={{ transitionDelay: open ? `${index * 40}ms` : "0ms" }}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="mt-8 flex flex-col items-start gap-3">
          <AccountChip />
          <WalletButton />
          <div className="sm:hidden">
            <MintButton className="w-full" />
          </div>
        </div>
      </div>
    </>
  );
}
