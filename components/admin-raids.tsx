"use client";

import { useState } from "react";
import { ACTION_LABEL, RAID_ACTIONS, type AdminRaid, type RaidAction } from "@/lib/account-types";

export function AdminRaids({ initial }: { initial: AdminRaid[] }) {
  const [raids, setRaids] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [title, setTitle] = useState("");
  const [action, setAction] = useState<RaidAction>("like");
  const [tweetId, setTweetId] = useState("");
  const [points, setPoints] = useState(25);
  const [targetHandle, setTargetHandle] = useState("");
  const [targetUserId, setTargetUserId] = useState("");

  async function reload() {
    const res = await fetch("/api/admin/raids");
    const body = await res.json();
    if (res.ok) setRaids(body.raids);
  }

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const res = await fetch("/api/admin/raids", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title, action, tweetId, points, targetHandle, targetUserId }),
    });
    const body = await res.json();
    setPending(false);
    if (!res.ok) {
      setError(body.error ?? "Could not create the raid.");
      return;
    }
    setTitle("");
    setTweetId("");
    setTargetHandle("");
    setTargetUserId("");
    await reload();
  }

  async function toggle(id: string, active: boolean) {
    const res = await fetch("/api/admin/raids", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, active }),
    });
    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? "Could not update the raid.");
      return;
    }
    await reload();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form onSubmit={create} className="flex flex-col gap-4 border border-ink/15 bg-paper/80 p-6">
        <label className="flex flex-col gap-1 text-sm">
          Title
          <input className="h-11 border border-ink/20 bg-yellow/40 px-3" value={title} onChange={(event) => setTitle(event.target.value)} required minLength={3} maxLength={80} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Action
          <select className="h-11 border border-ink/20 bg-yellow/40 px-3" value={action} onChange={(event) => setAction(event.target.value as RaidAction)}>
            {RAID_ACTIONS.map((item) => (
              <option key={item} value={item}>{ACTION_LABEL[item]}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Post id
          <input className="h-11 border border-ink/20 bg-yellow/40 px-3 font-mono" value={tweetId} onChange={(event) => setTweetId(event.target.value)} placeholder="The number in the X URL" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Points
          <input className="h-11 border border-ink/20 bg-yellow/40 px-3" type="number" min={1} max={10000} value={points} onChange={(event) => setPoints(Number(event.target.value))} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Target handle
          <input className="h-11 border border-ink/20 bg-yellow/40 px-3" value={targetHandle} onChange={(event) => setTargetHandle(event.target.value)} placeholder="For follow tasks" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Target user id
          <input className="h-11 border border-ink/20 bg-yellow/40 px-3 font-mono" value={targetUserId} onChange={(event) => setTargetUserId(event.target.value)} placeholder="Optional numeric X id" />
        </label>
        {error ? <p className="text-sm text-ink">{error}</p> : null}
        <button type="submit" disabled={pending} className="h-12 bg-ink font-mono text-sm tracking-[0.14em] text-yellow uppercase disabled:opacity-50">
          {pending ? "Saving" : "Post raid"}
        </button>
      </form>
      <ul className="flex flex-col gap-3">
        {raids.map((raid) => (
          <li key={raid.id} className="border border-ink/15 p-4">
            <p className="font-mono text-[0.68rem] tracking-[0.14em] uppercase text-ink-soft">{ACTION_LABEL[raid.action]} · {raid.points} pts · {raid.active ? "open" : "closed"}</p>
            <p className="mt-1 font-display text-xl font-semibold">{raid.title}</p>
            <button type="button" className="mt-3 font-mono text-[0.68rem] tracking-[0.14em] uppercase" onClick={() => toggle(raid.id, !raid.active)}>
              {raid.active ? "Close" : "Reopen"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
