"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { LogOut, Volume2, VolumeX } from "lucide-react";
import { navLinks } from "@/lib/content";
import { getLenis } from "@/lib/lenis-store";

function initials(name?: string | null) {
  const clean = (name || "F").replace(/^@/, "");
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return clean.slice(0, 2).toUpperCase();
}

export function Nav() {
  const pathname = usePathname();
  const { data, status } = useSession();
  const [open, setOpen] = useState(false);
  const [sound, setSound] = useState(false);
  const [admin, setAdmin] = useState(false);

  useEffect(() => {
    setSound(window.localStorage.getItem("floika-sound") === "1");
  }, []);

  useEffect(() => {
    document.documentElement.dataset.sound = sound ? "on" : "off";
    window.localStorage.setItem("floika-sound", sound ? "1" : "0");
  }, [sound]);

  useEffect(() => {
    if (status !== "authenticated") {
      setAdmin(false);
      return;
    }
    let stop = false;
    fetch("/api/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => {
        if (!stop) setAdmin(Boolean(body?.me?.admin));
      })
      .catch(() => undefined);
    return () => {
      stop = true;
    };
  }, [status]);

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

  const links = admin ? [...navLinks, { href: "/admin", label: "Admin" }] : navLinks;

  return (
    <>
      <header className="fixed top-0 right-0 left-0 z-[60] border-b border-black/[0.04] bg-[#f6f6f4]/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-lime text-sm font-bold">F</span>
            FLOIKA
          </Link>
          <nav className="hidden items-center gap-7 md:flex" aria-label="Sections">
            {links.map((link) => {
              const active = link.href === "/" ? pathname === "/" : pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link key={link.href} href={link.href} className={`relative py-1 text-sm ${active ? "font-medium" : "text-[#6d6d6d] hover:text-ink"}`}>
                  {link.label}
                  {active ? <span className="absolute right-1 -bottom-1.5 left-1 h-0.5 rounded-full bg-lime" /> : null}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" className="grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-white" aria-pressed={sound} aria-label={sound ? "Sound on" : "Sound off"} onClick={() => setSound((value) => !value)}>
              {sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            {status === "loading" ? (
              <span className="h-10 w-20 rounded-full border border-black/10 bg-white" aria-hidden />
            ) : status === "authenticated" ? (
              <>
                <Link href="/profile" aria-label="Profile" className="grid h-10 min-w-10 place-items-center rounded-full border border-black/10 bg-white px-2 text-xs font-semibold">
                  {initials(data?.user?.name)}
                </Link>
                <button type="button" aria-label="Log out" className="grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-white" onClick={() => signOut({ callbackUrl: "/" })}>
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <Link href="/signin" className="hidden h-10 items-center rounded-full border border-black/10 bg-white px-4 text-sm sm:inline-flex">
                Sign in
              </Link>
            )}
            <button type="button" className="grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-white md:hidden" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen((value) => !value)}>
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              <span aria-hidden className="flex w-4 flex-col gap-1">
                <i className={`block h-px bg-ink ${open ? "translate-y-[2.5px] rotate-45" : ""}`} />
                <i className={`block h-px bg-ink ${open ? "-translate-y-[2.5px] -rotate-45" : ""}`} />
              </span>
            </button>
          </div>
        </div>
      </header>
      <div id="site-menu" className={`fixed inset-0 z-[58] bg-[#f6f6f4] px-6 pt-24 md:hidden ${open ? "" : "pointer-events-none hidden"}`} aria-hidden={!open} inert={!open}>
        <nav className="flex flex-col" aria-label="Mobile">
          {links.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="border-b border-black/5 py-3 text-2xl font-semibold">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
