"use client";

import { useEffect, useState } from "react";
import { navLinks } from "@/lib/content";
import { getLenis } from "@/lib/lenis-store";
import { MintButton } from "@/components/mint-dialog";

export function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
        className={`fixed top-0 right-0 left-0 z-[60] pt-[env(safe-area-inset-top)] transition-colors duration-300 ${scrolled || open ? "bg-yellow/90 backdrop-blur-md" : "bg-transparent"}`}
      >
        <div className="flex h-16 items-center justify-between gap-4 px-5 md:h-[4.5rem] md:px-10">
          <a href="#top" className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight">
            <span className="inline-block h-2.5 w-2.5 bg-magma" aria-hidden />
            FLOIKA
          </a>
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Sections">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="font-mono text-[0.72rem] tracking-[0.16em] uppercase"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <MintButton />
            </div>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center border border-ink/20 lg:hidden"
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
        className={`fixed inset-0 z-[58] bg-yellow px-6 pt-24 transition-transform duration-500 ease-[cubic-bezier(0.77,0,0.18,1)] motion-reduce:transition-none lg:hidden ${open ? "translate-y-0" : "pointer-events-none -translate-y-full"}`}
        aria-hidden={!open}
        inert={!open}
      >
        <nav className="flex flex-col" aria-label="Mobile">
          {navLinks.map((link, index) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="border-b border-ink/15 py-4 font-display text-4xl font-bold tracking-tight"
              style={{ transitionDelay: open ? `${index * 40}ms` : "0ms" }}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="mt-8 sm:hidden">
          <MintButton className="w-full" />
        </div>
      </div>
    </>
  );
}
