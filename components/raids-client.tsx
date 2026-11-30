"use client";

import { useState } from "react";
import { ACTION_LABEL, type LeaderRow, type PublicRaid } from "@/lib/account-types";

type View = {
  raids: PublicRaid[];
  leaderboard: LeaderRow[];
  me: { points: number; hasX: boolean; xHandle: string | null; demoX: boolean } | null;
  simulated: boolean;
};

export function RaidsClient({ initial, signedIn }: { initial: View; signedIn: boolean }) {
  const [view, setView] = useState(initial);
  const [pending, setPending] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  async function verify(raidId: string) {
    setPending(raidId);
    setNotes((current) => ({ ...current, [raidId]: "" }));
    const res = await fetch("/api/raids/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ raidId }),
    });
    const body = await res.json();
    if (!res.ok) {
      setNotes((current) => ({ ...current, [raidId]: body.error ?? "Could not verify." }));
      setPending(null);
      return;
    }
    if (!body.verified) {
      setNotes((current) => ({ ...current, [raidId]: body.detail ?? "Not found on X yet." }));
      setPending(null);
      return;
    }
    const fresh = await fetch("/api/raids").then((response) => response.json());
    setView(fresh);
    setNotes((current) => ({ ...current, [raidId]: body.detail }));
    setPending(null);
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.3fr_0.7fr]">
      <div>
        {view.simulated ? (
          <p className="mb-5 border border-ink/15 bg-paper/80 p-4 text-sm leading-relaxed text-ink-soft">
            Verification is simulated until an X API token is configured. Demo points stay on this server and are marked as simulated. Set <span className="font-mono">X_API_MODE=live</span> to refuse a check that cannot reach X.
          </p>
        ) : null}
        {!signedIn ? (
          <p className="mb-5 text-sm text-ink-soft">
            <a className="underline" href="/signin?next=/raids">Sign in</a> to verify. The board is public.
          </p>
        ) : null}
        {signedIn && view.me && !view.me.hasX ? (
          <p className="mb-5 text-sm text-ink-soft">
            Link X on your <a className="underline" href="/profile">profile</a> before verifying. Discord or Google alone cannot prove a like.
          </p>
        ) : null}
        {view.raids.length === 0 ? <p className="text-ink-soft">No raids are open. An admin posts them.</p> : null}
        <ul className="flex flex-col gap-4">
          {view.raids.map((raid) => (
            <li key={raid.id} className="border border-ink/15 bg-paper/80 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[0.68rem] tracking-[0.16em] text-teal uppercase">
                    {ACTION_LABEL[raid.action]} · {raid.points} pts
                    {raid.source === "mock" ? " · simulated" : raid.source === "x" ? " · checked on X" : ""}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">{raid.title}</h2>
                  <p className="mt-2 text-sm text-ink-soft">
                    {raid.tweetId ? <a className="underline" href={`https://x.com/i/status/${raid.tweetId}`} target="_blank" rel="noreferrer">Post {raid.tweetId}</a> : "No post"}
                    {raid.targetHandle ? ` · @${raid.targetHandle.replace(/^@/, "")}` : ""}
                  </p>
                </div>
                {raid.done ? (
                  <span className="font-mono text-[0.72rem] tracking-[0.16em] uppercase">Done</span>
                ) : (
                  <button
                    type="button"
                    className="inline-flex h-11 items-center bg-ink px-4 font-mono text-[0.72rem] tracking-[0.14em] text-yellow uppercase disabled:opacity-50"
                    disabled={!signedIn || !view.me?.hasX || pending === raid.id}
                    onClick={() => verify(raid.id)}
                  >
                    {pending === raid.id ? "Checking" : view.simulated ? "Simulate verify" : "Verify"}
                  </button>
                )}
              </div>
              {notes[raid.id] ? <p className="mt-3 text-sm leading-relaxed text-ink-soft">{notes[raid.id]}</p> : null}
            </li>
          ))}
        </ul>
      </div>
      <aside className="border border-ink/15 bg-ink p-6 text-yellow">
        <p className="font-mono text-[0.72rem] tracking-[0.18em] uppercase text-yellow/70">Leaderboard</p>
        {view.me ? <p className="mt-2 font-display text-4xl font-extrabold tracking-tight">{view.me.points}</p> : null}
        {view.me ? <p className="text-sm text-yellow/70">Your points{view.me.xHandle ? ` · ${view.me.xHandle}` : ""}</p> : null}
        <ol className="mt-6 flex flex-col gap-3">
          {view.leaderboard.length === 0 ? <li className="text-sm text-yellow/70">Nobody has points yet.</li> : null}
          {view.leaderboard.map((row) => (
            <li key={`${row.rank}-${row.name}`} className="flex items-baseline justify-between gap-3 border-b border-yellow/15 pb-2">
              <span>
                <span className="font-mono text-xs text-yellow/60">{String(row.rank).padStart(2, "0")}</span>{" "}
                <span className="font-display text-lg">{row.name}</span>
                {row.handle ? <span className="ml-2 text-sm text-yellow/60">{row.handle}</span> : null}
              </span>
              <span className="font-mono text-sm">{row.points}</span>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}
