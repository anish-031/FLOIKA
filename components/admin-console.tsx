"use client";

import { useEffect, useState } from "react";
import type { QuestDef } from "@/lib/admin-data";
import type { CampaignStats, WlSettings } from "@/lib/wl";

type AppRow = {
  userId: string;
  name: string;
  x: string;
  discord: string;
  wallet: string;
  status: string;
  referrals: number;
  supportText: string;
  whyText: string;
  followState: string;
  likeState: string;
  repostState: string;
  replyState: string;
  replyUrl: string;
  reviewNote?: string;
};
type Person = { id: string; name: string | null; email: string | null; points: number; banned?: boolean };
type Audit = { id: string; action: string; target: string; detail: string; createdAt: string };
type Payload = { quests: QuestDef[]; applications: AppRow[]; settings: WlSettings; people: Person[]; audit: Audit[]; campaign: CampaignStats };

export function AdminConsole() {
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [picked, setPicked] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [draft, setDraft] = useState<Partial<QuestDef>>({ title: "", type: "follow", xp: 100, required: true, enabled: true, requires: "x" });

  async function refresh() {
    const res = await fetch("/api/admin/console", { cache: "no-store" });
    const body = await res.json();
    if (!res.ok) {
      setError(body.error || "Could not load admin.");
      return;
    }
    setData(body);
    window.dispatchEvent(new Event("floika-campaign"));
  }

  useEffect(() => {
    refresh().catch(() => setError("Could not load admin."));
  }, []);

  async function act(body: Record<string, unknown>) {
    setError(null);
    const res = await fetch("/api/admin/console", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const next = await res.json();
    if (!res.ok) {
      setError(next.error || "Could not save.");
      return;
    }
    setData(next);
    window.dispatchEvent(new Event("floika-campaign"));
  }

  if (!data) return <p className="text-sm text-[#8a8a8a]">{error || "Loading admin"}</p>;
  const rows = data.applications.filter((row) => {
    const hay = `${row.name} ${row.x} ${row.discord} ${row.wallet}`.toLowerCase();
    if (query && !hay.includes(query.toLowerCase())) return false;
    if (status !== "all" && row.status !== status) return false;
    return true;
  });

  return (
    <div className="flex flex-col gap-8">
      {error ? <p className="text-sm" role="alert">{error}</p> : null}
      <section className="rounded-2xl border border-[#ececec] bg-white p-5">
        <h2 className="text-xl font-semibold">Campaign</h2>
        <form className="mt-3 grid gap-3 md:grid-cols-3" onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); void act({ action: "campaign", settings: { name: form.get("name"), totalSpots: Number(form.get("totalSpots")), gtdSpots: Number(form.get("gtdSpots")), fcfsSpots: Number(form.get("fcfsSpots")), open: form.get("open") === "on", targetHandle: form.get("targetHandle"), tweetId: form.get("tweetId"), tweetUrl: form.get("tweetUrl") } }); }}>
          <Field name="name" label="Name" defaultValue={data.settings.name} />
          <Field name="totalSpots" label="Total spots" defaultValue={String(data.settings.totalSpots)} />
          <Field name="gtdSpots" label="GTD spots" defaultValue={String(data.settings.gtdSpots)} />
          <Field name="fcfsSpots" label="FCFS spots" defaultValue={String(data.settings.fcfsSpots)} />
          <Field name="targetHandle" label="Target account" defaultValue={data.settings.targetHandle} />
          <Field name="tweetId" label="Post id" defaultValue={data.settings.tweetId} />
          <label className="text-sm md:col-span-2">Post URL
            <input name="tweetUrl" defaultValue={data.settings.tweetUrl} className="mt-1 h-10 w-full rounded-lg border border-black/10 px-3" />
          </label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="open" defaultChecked={data.settings.open} /> Open</label>
          <button className="h-10 rounded-full bg-lime px-4 text-sm font-medium" type="submit">Save campaign</button>
        </form>
        <p className="mt-3 text-sm text-[#8a8a8a]">{data.campaign.applications} applications · {data.campaign.pending} pending · {data.campaign.gtd} GTD · {data.campaign.fcfs} FCFS</p>
      </section>
      <section className="rounded-2xl border border-[#ececec] bg-white p-5">
        <h2 className="text-xl font-semibold">Quests</h2>
        <form className="mt-3 grid gap-2 md:grid-cols-4" onSubmit={(event) => { event.preventDefault(); void act({ action: "save-quest", quest: draft }); }}>
          <input className="h-10 rounded-lg border border-black/10 px-3" placeholder="Title" value={draft.title || ""} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
          <select className="h-10 rounded-lg border border-black/10 px-3" value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value as QuestDef["type"] })}>
            {["follow", "like", "repost", "reply", "notifications", "link", "text"].map((type) => <option key={type}>{type}</option>)}
          </select>
          <input className="h-10 rounded-lg border border-black/10 px-3" placeholder="XP" value={draft.xp ?? 100} onChange={(event) => setDraft({ ...draft, xp: Number(event.target.value) })} />
          <input className="h-10 rounded-lg border border-black/10 px-3" placeholder="Requires (x, discord, wallet)" value={draft.requires || ""} onChange={(event) => setDraft({ ...draft, requires: event.target.value })} />
          <input className="h-10 rounded-lg border border-black/10 px-3 md:col-span-2" placeholder="Target handle or URL" value={draft.targetUrl || draft.targetHandle || ""} onChange={(event) => setDraft({ ...draft, targetUrl: event.target.value, targetHandle: event.target.value })} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.required !== false} onChange={(event) => setDraft({ ...draft, required: event.target.checked })} /> Required</label>
          <button className="h-10 rounded-full bg-lime text-sm font-medium" type="submit">Save quest</button>
        </form>
        <ul className="mt-4 flex flex-col gap-2">
          {data.quests.map((quest, index) => (
            <li key={quest.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-black/5 py-2 text-sm">
              <span>{quest.position}. {quest.title} · {quest.type} · +{quest.xp} XP · {quest.required ? "required" : "optional"} · {quest.enabled ? "on" : "off"}</span>
              <span className="flex gap-2">
                <button type="button" onClick={() => act({ action: "save-quest", quest: { ...quest, enabled: !quest.enabled } })}>{quest.enabled ? "Disable" : "Enable"}</button>
                <button type="button" onClick={() => { const ids = data.quests.map((item) => item.id); if (index === 0) return; [ids[index - 1], ids[index]] = [ids[index], ids[index - 1]]; void act({ action: "reorder-quests", ids }); }}>Up</button>
                <button type="button" onClick={() => act({ action: "delete-quest", id: quest.id })}>Remove</button>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl border border-[#ececec] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Applications</h2>
          <a className="text-sm underline" href="/api/admin/wl/export">CSV export</a>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <input className="h-10 rounded-lg border border-black/10 px-3" placeholder="Search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search applications" />
          <select className="h-10 rounded-lg border border-black/10 px-3" value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter status">
            {["all", "pending", "submitted", "approved_gtd", "approved_fcfs", "rejected", "draft"].map((item) => <option key={item}>{item}</option>)}
          </select>
          <input className="h-10 flex-1 rounded-lg border border-black/10 px-3" placeholder="Note for the selected applications" value={note} onChange={(event) => setNote(event.target.value)} />
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          {["pending", "approved_gtd", "approved_fcfs", "rejected"].map((item) => (
            <button key={item} type="button" className="h-9 rounded-full border border-black/10 px-3" onClick={() => act({ action: "review", userIds: picked, status: item, note })}>{item}</button>
          ))}
        </div>
        <ul className="mt-4 flex flex-col gap-3">
          {rows.map((row) => (
            <li key={row.userId} className="rounded-xl border border-black/5 p-3 text-sm">
              <label className="flex items-start gap-2">
                <input type="checkbox" checked={picked.includes(row.userId)} onChange={(event) => setPicked((current) => event.target.checked ? [...current, row.userId] : current.filter((id) => id !== row.userId))} />
                <span>
                  <strong>{row.x || row.name || "Member"}</strong> · {row.status} · {row.wallet || "no wallet"} · {row.referrals} referrals
                  <span className="mt-1 block text-[#8a8a8a]">Discord {row.discord || "none"} · follow {row.followState} · like {row.likeState} · repost {row.repostState} · reply {row.replyState}</span>
                  {row.whyText ? <span className="mt-1 block">{row.whyText}</span> : null}
                  {row.supportText ? <span className="mt-1 block">{row.supportText}</span> : null}
                </span>
              </label>
              <span className="mt-2 flex flex-wrap gap-2">
                {["follow", "like", "repost", "reply"].map((quest) => (
                  <button key={quest} type="button" className="text-xs underline" onClick={() => act({ action: "verify-quest", userId: row.userId, quest, state: "verified" })}>Verify {quest}</button>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl border border-[#ececec] bg-white p-5">
        <h2 className="text-xl font-semibold">Users</h2>
        <ul className="mt-3 flex flex-col gap-2 text-sm">
          {data.people.map((person) => (
            <li key={person.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-black/5 py-2">
              <span>{person.name || person.email || person.id} · {person.points} XP {person.banned ? "· banned" : ""}</span>
              <span className="flex gap-2">
                <button type="button" onClick={() => act({ action: "ban", userId: person.id, banned: !person.banned })}>{person.banned ? "Unban" : "Ban"}</button>
                <button type="button" onClick={() => { const points = window.prompt("XP", String(person.points)); if (points != null) void act({ action: "points", userId: person.id, points: Number(points) }); }}>Adjust XP</button>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl border border-[#ececec] bg-white p-5">
        <h2 className="text-xl font-semibold">Audit log</h2>
        <ul className="mt-3 text-sm text-[#444]">
          {data.audit.length === 0 ? <li>No admin actions yet.</li> : null}
          {data.audit.map((row) => (
            <li key={row.id} className="border-t border-black/5 py-2">{row.createdAt.slice(0, 16)} · {row.action} · {row.target} · {row.detail}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Field({ name, label, defaultValue }: { name: string; label: string; defaultValue: string }) {
  return (
    <label className="text-sm">{label}
      <input name={name} defaultValue={defaultValue} className="mt-1 h-10 w-full rounded-lg border border-black/10 px-3" />
    </label>
  );
}
