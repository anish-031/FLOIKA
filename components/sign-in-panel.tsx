"use client";

import { useState } from "react";
import type { AuthModes, Social } from "@/lib/account-types";
import { startDemoAdmin, startProvider } from "@/app/signin/actions";
import { CropMarks } from "@/components/marks";

const ROWS: { id: Social; title: string; body: string }[] = [
  { id: "x", title: "X", body: "A full sign-in. It lands on your profile, and it is the account the whitelist quests check." },
  { id: "discord", title: "Discord", body: "A full sign-in. It lands on the same profile, or opens the account you already linked." },
  { id: "google", title: "Google", body: "A full sign-in. It lands on your profile. The email can also match an admin allow-list." },
];

export function SignInPanel({ modes, error, next }: { modes: AuthModes; error?: string; next?: string }) {
  const [pending, setPending] = useState<Social | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  return (
    <div className="max-w-xl">
      {modes.demo ? (
        <p className="border border-ink/15 bg-paper/70 p-4 text-sm leading-relaxed text-ink-soft">
          Demo sign-in is on because the OAuth keys are not set. Each browser gets its own demo account. It is a stand-in, not a real X, Discord, or Google login. Turn it off with <span className="font-mono">AUTH_DEMO=0</span> once the keys exist.
        </p>
      ) : null}
      {error || actionError ? <p className="mt-4 border border-magma/50 bg-paper p-4 text-sm text-ink">{actionError || error}</p> : null}
      <div className="mt-6 flex flex-col gap-3">
        {ROWS.map((row) => {
          const mode = modes[row.id];
          return (
            <button
              key={row.id}
              type="button"
              disabled={mode === "off" || pending !== null}
              onClick={() => {
                setPending(row.id);
                setActionError(null);
                void startProvider(row.id, "login", next).then((result) => {
                  if ("url" in result) window.location.assign(result.url);
                  else {
                    setActionError(result.error);
                    setPending(null);
                  }
                });
              }}
              className="sheet flex items-start justify-between gap-4 border border-ink/20 p-5 text-left hover:border-ink disabled:translate-y-0 disabled:opacity-50"
            >
              <CropMarks />
              <span>
                <span className="block font-display text-3xl font-bold tracking-tight">{row.title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-ink-soft">{row.body}</span>
              </span>
              <span className="shrink-0 font-mono text-[0.68rem] tracking-[0.16em] uppercase text-teal">
                {pending === row.id ? "Opening" : mode === "demo" ? "Demo" : mode === "live" ? "Continue" : "Off"}
              </span>
            </button>
          );
        })}
      </div>
      {modes.demoAdmin ? (
        <button
          type="button"
          className="mt-4 inline-flex h-11 items-center rounded-full bg-[#d6f25c] px-5 text-sm font-medium"
          onClick={() => {
            setActionError(null);
            void startDemoAdmin().then((result) => {
              if ("url" in result) window.location.assign(result.url);
              else setActionError(result.error);
            });
          }}
        >
          Preview as admin
        </button>
      ) : null}
    </div>
  );
}
