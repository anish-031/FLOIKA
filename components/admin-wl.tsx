"use client";

import { useState } from "react";
import type { WlSettings } from "@/lib/wl";

type Row = {
  userId: string;
  name: string;
  x: string;
  discord: string;
  wallet: string;
  status: string;
  referrals: number;
  supportText: string;
  whyText: string;
};

export function AdminWl({ initial, settings }: { initial: Row[]; settings: WlSettings }) {
  const [rows, setRows] = useState(initial);
  const [form, setForm] = useState(settings);
  const [error, setError] = useState<string | null>(null);

  async function send(body: Record<string, string | number | boolean>) {
    setError(null);
    const res = await fetch("/api/admin/wl", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not save.");
      return;
    }
    setRows(data.applications);
    setForm(data.settings);
  }

  return (
    <div className="flex flex-col gap-8">
      <form className="grid gap-3 border border-ink/15 bg-paper/80 p-5 md:grid-cols-3" onSubmit={(event) => { event.preventDefault(); void send(form); }}>
        <label className="text-sm">Target handle
          <input className="mt-1 h-11 w-full border border-ink/20 bg-yellow/30 px-3" value={form.targetHandle} onChange={(event) => setForm({ ...form, targetHandle: event.target.value })} />
        </label>
        <label className="text-sm">Post id
          <input className="mt-1 h-11 w-full border border-ink/20 bg-yellow/30 px-3 font-mono" value={form.tweetId} onChange={(event) => setForm({ ...form, tweetId: event.target.value })} />
        </label>
        <label className="text-sm">Post URL
          <input className="mt-1 h-11 w-full border border-ink/20 bg-yellow/30 px-3" value={form.tweetUrl} onChange={(event) => setForm({ ...form, tweetUrl: event.target.value })} />
        </label>
        <button type="submit" className="h-11 bg-ink font-mono text-xs tracking-[0.14em] text-yellow uppercase md:col-span-3">Save targets</button>
      </form>
      <a href="/api/admin/wl/export" className="font-mono text-xs tracking-[0.14em] uppercase underline">Download CSV</a>
      {error ? <p className="text-sm">{error}</p> : null}
      <ul className="flex flex-col gap-3">
        {rows.length === 0 ? <li className="text-ink-soft">No applications yet.</li> : null}
        {rows.map((row) => (
          <li key={row.userId} className="border border-ink/15 p-4">
            <p className="font-display text-2xl font-bold">{row.x || row.name || "Member"}</p>
            <p className="text-sm text-ink-soft">{row.discord} · {row.wallet ? `${row.wallet.slice(0, 6)}…${row.wallet.slice(-4)}` : "no wallet"} · {row.referrals} referrals · {row.status}</p>
            {row.whyText ? <p className="mt-2 text-sm">{row.whyText}</p> : null}
            <div className="mt-3 flex gap-3 font-mono text-[0.68rem] tracking-[0.14em] uppercase">
              <button type="button" onClick={() => send({ userId: row.userId, status: "pending" })}>Pending</button>
              <button type="button" onClick={() => send({ userId: row.userId, status: "approved_gtd" })}>Approved GTD</button>
              <button type="button" onClick={() => send({ userId: row.userId, status: "approved_fcfs" })}>Approved FCFS</button>
              <button type="button" onClick={() => send({ userId: row.userId, status: "rejected" })}>Rejected</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
